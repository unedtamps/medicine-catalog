import type { Request, Response, NextFunction } from 'express';
import { Op, fn, col, literal, WhereOptions, Transaction } from 'sequelize';
import { sequelize, Obat, RiwayatStok, BatchObat } from '../models';
import type { ObatAttributes } from '../models/Obat';
import {
  createObatSchema,
  updateObatSchema,
  adjustStokSchema,
  updateBatchSchema,
  formatZodErrors,
  getTodayWIB,
} from '../validators/obatValidator';
import { AppError } from '../middleware/errorHandler';

async function syncObatFromBatches(
  obat: Obat,
  transaction: Transaction
): Promise<void> {
  const activeBatches = await BatchObat.findAll({
    where: {
      obat_id: obat.id,
      stok: { [Op.gt]: 0 },
    },
    order: [
      literal('tanggal_kedaluwarsa ASC NULLS LAST'),
      ['id', 'ASC'],
    ],
    transaction,
  });

  const totalStok = activeBatches.reduce((sum, b) => sum + b.stok, 0);
  const nearest = activeBatches[0] || null;

  await obat.update(
    {
      stok: totalStok,
      no_batch: nearest ? nearest.no_batch : null,
      tanggal_kedaluwarsa: nearest ? nearest.tanggal_kedaluwarsa : null,
    },
    { transaction }
  );
}

function generateBatchCode(): string {
  const now = new Date();
  const ym = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const rand = Math.floor(100 + Math.random() * 900);
  return `BCH-${ym}-${rand}`;
}

const ALLOWED_SORT_FIELDS = new Set([
  'id',
  'nama_obat',
  'nama_generik',
  'bentuk_sediaan',
  'rute',
  'stok',
  'harga',
  'tanggal_kedaluwarsa',
  'created_at',
  'updated_at',
]);

function parsePositiveId(rawId: string | string[] | undefined): number {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('ID obat tidak valid.', 400);
  }
  return id;
}

function queryString(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

export async function listObat(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const search = queryString(req.query.search);
    const bentukSediaan = queryString(req.query.bentuk_sediaan);
    const rute = queryString(req.query.rute);
    const kategoriTerapi = queryString(req.query.kategori_terapi);
    const statusStok = queryString(req.query.status_stok).toLowerCase();

    const page = Math.max(1, parseInt(queryString(req.query.page), 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(queryString(req.query.limit), 10) || 10)
    );
    const offset = (page - 1) * limit;

    const rawSortBy = queryString(req.query.sort_by);
    const sortBy = ALLOWED_SORT_FIELDS.has(rawSortBy) ? rawSortBy : 'updated_at';
    const sortDir =
      queryString(req.query.sort_dir).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const where: WhereOptions<ObatAttributes> = {};

    if (search) {
      Object.assign(where, {
        [Op.or]: [
          { nama_obat: { [Op.iLike]: `%${search}%` } },
          { nama_generik: { [Op.iLike]: `%${search}%` } },
          { kategori_terapi: { [Op.iLike]: `%${search}%` } },
          { no_batch: { [Op.iLike]: `%${search}%` } },
        ],
      });
    }

    if (bentukSediaan) {
      where.bentuk_sediaan = { [Op.iLike]: bentukSediaan };
    }

    if (rute) {
      where.rute = { [Op.iLike]: rute };
    }

    if (kategoriTerapi) {
      where.kategori_terapi = { [Op.iLike]: kategoriTerapi };
    }

    if (statusStok === 'habis') {
      where.stok = 0;
    } else if (statusStok === 'menipis') {
      where.stok = { [Op.gt]: 0, [Op.lt]: 10 };
    } else if (statusStok === 'kritis') {
      where.stok = { [Op.lt]: 10 };
    } else if (statusStok === 'aman') {
      where.stok = { [Op.gte]: 10 };
    }

    const { count, rows } = await Obat.findAndCountAll({
      where,
      limit,
      offset,
      order: [
        [sortBy, sortDir],
        ['id', 'ASC'],
      ],
    });

    const totalPages = Math.max(1, Math.ceil(count / limit));

    res.json({
      status: 'success',
      data: rows,
      total: count,
      pagination: {
        total: count,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

interface BentukRow {
  bentuk_sediaan: string;
  jumlah_obat: string;
  total_stok: string;
}

interface RuteRow {
  rute: string;
  jumlah_obat: string;
  total_stok: string;
}

interface KategoriRow {
  kategori_terapi: string;
  jumlah_obat: string;
  total_stok: string;
  nilai_inventaris: string;
}

export async function getObatSummary(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const in90Days = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
    const in90DaysStr = in90Days.toISOString().slice(0, 10);

    const [
      allObat,
      activeBatches,
      perBentukSediaan,
      perRute,
      perKategori,
      recentMovements,
    ] = await Promise.all([
      Obat.findAll({
        order: [['stok', 'ASC']],
        raw: true,
      }) as unknown as Promise<ObatAttributes[]>,
      BatchObat.findAll({
        where: {
          stok: { [Op.gt]: 0 },
          tanggal_kedaluwarsa: { [Op.ne]: null },
        },
        include: [
          {
            model: Obat,
            as: 'obat',
            required: true,
          },
        ],
        order: [['tanggal_kedaluwarsa', 'ASC']],
      }),
      Obat.findAll({
        attributes: [
          'bentuk_sediaan',
          [fn('COUNT', col('id')), 'jumlah_obat'],
          [fn('COALESCE', fn('SUM', col('stok')), 0), 'total_stok'],
        ],
        group: ['bentuk_sediaan'],
        order: [[literal('COUNT(id)'), 'DESC']],
        raw: true,
      }) as unknown as Promise<BentukRow[]>,
      Obat.findAll({
        attributes: [
          'rute',
          [fn('COUNT', col('id')), 'jumlah_obat'],
          [fn('COALESCE', fn('SUM', col('stok')), 0), 'total_stok'],
        ],
        group: ['rute'],
        order: [[literal('COUNT(id)'), 'DESC']],
        raw: true,
      }) as unknown as Promise<RuteRow[]>,
      Obat.findAll({
        attributes: [
          'kategori_terapi',
          [fn('COUNT', col('id')), 'jumlah_obat'],
          [fn('COALESCE', fn('SUM', col('stok')), 0), 'total_stok'],
          [fn('COALESCE', fn('SUM', literal('stok * harga')), 0), 'nilai_inventaris'],
        ],
        group: ['kategori_terapi'],
        order: [[literal('COUNT(id)'), 'DESC']],
        raw: true,
      }) as unknown as Promise<KategoriRow[]>,
      RiwayatStok.findAll({
        where: {
          created_at: {
            [Op.gte]: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
          },
        },
        order: [['created_at', 'ASC']],
        raw: true,
      }),
    ]);

    const totalObat = allObat.length;
    const totalUnitStok = allObat.reduce(
      (sum, item) => sum + Number(item.stok || 0),
      0
    );
    const nilaiInventaris = allObat.reduce(
      (sum, item) => sum + Number(item.stok || 0) * Number(item.harga || 0),
      0
    );

    const stokHabisList = allObat.filter((o) => o.stok === 0);
    const stokMenipisList = allObat.filter((o) => o.stok < 10);
    const stokDiBawahMinList = allObat.filter(
      (o) => o.stok < (o.stok_minimum ?? 15)
    );

    // Compute expiry alerts strictly from active batches (stok > 0)
    const batchExpiryItems = activeBatches
      .map((b) => {
        const plain = b.get({ plain: true }) as unknown as {
          id: number;
          no_batch: string;
          tanggal_kedaluwarsa: string | null;
          stok: number;
          obat: ObatAttributes;
        };
        return {
          ...plain.obat,
          batch_id: plain.id,
          no_batch: plain.no_batch,
          tanggal_kedaluwarsa: plain.tanggal_kedaluwarsa,
          stok: plain.stok,
        };
      })
      .filter((item) => Boolean(item.tanggal_kedaluwarsa));

    const sudahKedaluwarsaList = batchExpiryItems.filter(
      (b) => (b.tanggal_kedaluwarsa as string) < todayStr
    );
    const hampirKedaluwarsaList = batchExpiryItems.filter(
      (b) =>
        (b.tanggal_kedaluwarsa as string) >= todayStr &&
        (b.tanggal_kedaluwarsa as string) <= in90DaysStr
    );

    const daftarKedaluwarsa = [
      ...sudahKedaluwarsaList,
      ...hampirKedaluwarsaList,
    ].sort((a, b) =>
      (a.tanggal_kedaluwarsa || '').localeCompare(b.tanggal_kedaluwarsa || '')
    );

    const topStokTersedikit = [...allObat]
      .sort((a, b) => a.stok - b.stok)
      .slice(0, 5);
    const topStokTerbanyak = [...allObat]
      .sort((a, b) => b.stok - a.stok)
      .slice(0, 5);

    const trendMap = new Map<
      string,
      { tanggal: string; masuk: number; keluar: number }
    >();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      trendMap.set(key, { tanggal: key, masuk: 0, keluar: 0 });
    }
    for (const m of recentMovements) {
      if (!m.created_at) continue;
      const key = new Date(m.created_at).toISOString().slice(0, 10);
      const entry = trendMap.get(key);
      if (entry) {
        if (m.tipe === 'MASUK') entry.masuk += Number(m.jumlah);
        else entry.keluar += Number(m.jumlah);
      }
    }

    res.json({
      status: 'success',
      data: {
        total_obat: totalObat,
        total_unit_stok: totalUnitStok,
        nilai_inventaris: nilaiInventaris,
        jumlah_bentuk_sediaan: perBentukSediaan.length,
        jumlah_rute: perRute.length,
        stok_menipis: stokMenipisList.length,
        stok_habis: stokHabisList.length,
        stok_di_bawah_minimum: stokDiBawahMinList.length,
        hampir_kedaluwarsa: hampirKedaluwarsaList.length,
        sudah_kedaluwarsa: sudahKedaluwarsaList.length,
        per_bentuk_sediaan: perBentukSediaan.map((r) => ({
          bentuk_sediaan: r.bentuk_sediaan,
          jumlah_obat: Number(r.jumlah_obat),
          total_stok: Number(r.total_stok),
        })),
        per_rute: perRute.map((r) => ({
          rute: r.rute,
          jumlah_obat: Number(r.jumlah_obat),
          total_stok: Number(r.total_stok),
        })),
        per_kategori: perKategori.map((r) => ({
          kategori_terapi: r.kategori_terapi,
          jumlah_obat: Number(r.jumlah_obat),
          total_stok: Number(r.total_stok),
          nilai_inventaris: Number(r.nilai_inventaris),
        })),
        top_stok_terbanyak: topStokTerbanyak,
        top_stok_tersedikit: topStokTersedikit,
        daftar_stok_kritis: stokDiBawahMinList,
        daftar_kedaluwarsa: daftarKedaluwarsa,
        tren_mutasi_7_hari: Array.from(trendMap.values()),
      },
    });
  } catch (err) {
    next(err);
  }
}

interface DistinctValueRow {
  value: string | null;
}

export async function getFilterOptions(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [bentukRows, ruteRows, kategoriRows, supplierRows] =
      (await Promise.all([
        Obat.findAll({
          attributes: [[fn('DISTINCT', col('bentuk_sediaan')), 'value']],
          order: [['bentuk_sediaan', 'ASC']],
          raw: true,
        }),
        Obat.findAll({
          attributes: [[fn('DISTINCT', col('rute')), 'value']],
          order: [['rute', 'ASC']],
          raw: true,
        }),
        Obat.findAll({
          attributes: [[fn('DISTINCT', col('kategori_terapi')), 'value']],
          order: [['kategori_terapi', 'ASC']],
          raw: true,
        }),
        Obat.findAll({
          attributes: [[fn('DISTINCT', col('supplier')), 'value']],
          where: { supplier: { [Op.ne]: null } },
          order: [['supplier', 'ASC']],
          raw: true,
        }),
      ])) as unknown as [
        DistinctValueRow[],
        DistinctValueRow[],
        DistinctValueRow[],
        DistinctValueRow[],
      ];

    res.json({
      status: 'success',
      data: {
        bentuk_sediaan: bentukRows
          .map((r) => r.value)
          .filter((v): v is string => Boolean(v)),
        rute: ruteRows
          .map((r) => r.value)
          .filter((v): v is string => Boolean(v)),
        kategori_terapi: kategoriRows
          .map((r) => r.value)
          .filter((v): v is string => Boolean(v)),
        supplier: supplierRows
          .map((r) => r.value)
          .filter((v): v is string => Boolean(v)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getObatById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parsePositiveId(req.params.id);
    const obat = await Obat.findByPk(id, {
      include: [
        {
          model: BatchObat,
          as: 'batches',
          separate: true,
          where: { stok: { [Op.gt]: 0 } },
          required: false,
          order: [
            literal('tanggal_kedaluwarsa ASC NULLS LAST'),
            ['id', 'ASC'],
          ],
        },
        {
          model: RiwayatStok,
          as: 'riwayat_stok',
          separate: true,
          limit: 20,
          order: [['created_at', 'DESC']],
        },
      ],
    });

    if (!obat) {
      throw new AppError(`Obat dengan ID ${id} tidak ditemukan.`, 404);
    }

    res.json({
      status: 'success',
      data: obat,
    });
  } catch (err) {
    next(err);
  }
}

export async function createObat(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const t = await sequelize.transaction();
  try {
    const parsed = createObatSchema.safeParse(req.body);
    if (!parsed.success) {
      await t.rollback();
      throw new AppError(
        'Validasi gagal. Periksa kembali data obat yang dimasukkan.',
        400,
        formatZodErrors(parsed.error)
      );
    }

    const payload = { ...parsed.data };
    if (payload.stok === 0) {
      payload.no_batch = null;
      payload.tanggal_kedaluwarsa = null;
    } else if (!payload.no_batch) {
      payload.no_batch = generateBatchCode();
    }

    const created = await Obat.create(payload, { transaction: t });

    if (created.stok > 0) {
      await BatchObat.create(
        {
          obat_id: created.id,
          no_batch: created.no_batch || generateBatchCode(),
          tanggal_kedaluwarsa: created.tanggal_kedaluwarsa,
          stok: created.stok,
        },
        { transaction: t }
      );

      await RiwayatStok.create(
        {
          obat_id: created.id,
          tipe: 'MASUK',
          jumlah: created.stok,
          stok_sebelum: 0,
          stok_sesudah: created.stok,
          no_batch: created.no_batch,
          tanggal_kedaluwarsa: created.tanggal_kedaluwarsa,
          catatan: 'Stok awal pendaftaran obat baru',
          petugas: 'Petugas Farmasi',
        },
        { transaction: t }
      );
    }

    await t.commit();

    res.status(201).json({
      status: 'success',
      message: 'Data obat berhasil ditambahkan.',
      data: created,
    });
  } catch (err) {
    try {
      await t.rollback();
    } catch {
      // transaction already completed
    }
    next(err);
  }
}

export async function updateObat(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const t = await sequelize.transaction();
  try {
    const id = parsePositiveId(req.params.id);
    const parsed = updateObatSchema.safeParse(req.body);
    if (!parsed.success) {
      await t.rollback();
      throw new AppError(
        'Validasi gagal. Periksa kembali data obat yang diperbarui.',
        400,
        formatZodErrors(parsed.error)
      );
    }

    const obat = await Obat.findByPk(id, { transaction: t });
    if (!obat) {
      await t.rollback();
      throw new AppError(`Obat dengan ID ${id} tidak ditemukan.`, 404);
    }

    const previousStok = obat.stok;
    await obat.update(parsed.data, { transaction: t });

    if (parsed.data.stok !== undefined && parsed.data.stok !== previousStok) {
      const diff = parsed.data.stok - previousStok;
      if (diff > 0) {
        const batchCode = parsed.data.no_batch || obat.no_batch || generateBatchCode();
        const expDate =
          parsed.data.tanggal_kedaluwarsa !== undefined
            ? parsed.data.tanggal_kedaluwarsa
            : obat.tanggal_kedaluwarsa;
        await BatchObat.create(
          {
            obat_id: obat.id,
            no_batch: batchCode,
            tanggal_kedaluwarsa: expDate,
            stok: diff,
          },
          { transaction: t }
        );
      } else {
        let remaining = Math.abs(diff);
        const activeBatches = await BatchObat.findAll({
          where: { obat_id: obat.id, stok: { [Op.gt]: 0 } },
          order: [
            literal('tanggal_kedaluwarsa ASC NULLS LAST'),
            ['id', 'ASC'],
          ],
          transaction: t,
        });
        for (const b of activeBatches) {
          if (remaining <= 0) break;
          const take = Math.min(b.stok, remaining);
          await b.update({ stok: b.stok - take }, { transaction: t });
          remaining -= take;
        }
      }

      await syncObatFromBatches(obat, t);

      await RiwayatStok.create(
        {
          obat_id: obat.id,
          tipe: diff > 0 ? 'MASUK' : 'KELUAR',
          jumlah: Math.abs(diff),
          stok_sebelum: previousStok,
          stok_sesudah: obat.stok,
          no_batch: obat.no_batch,
          tanggal_kedaluwarsa: obat.tanggal_kedaluwarsa,
          catatan: 'Penyesuaian stok melalui edit data obat',
          petugas: 'Petugas Farmasi',
        },
        { transaction: t }
      );
    }

    await t.commit();

    res.json({
      status: 'success',
      message: 'Data obat berhasil diperbarui.',
      data: obat,
    });
  } catch (err) {
    try {
      await t.rollback();
    } catch {
      // transaction already completed
    }
    next(err);
  }
}

export async function deleteObat(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parsePositiveId(req.params.id);
    const obat = await Obat.findByPk(id);

    if (!obat) {
      throw new AppError(`Obat dengan ID ${id} tidak ditemukan.`, 404);
    }

    const nama = obat.nama_obat;
    await obat.destroy();

    res.json({
      status: 'success',
      message: `Obat "${nama}" berhasil dihapus.`,
    });
  } catch (err) {
    next(err);
  }
}

export async function adjustObatStok(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const t = await sequelize.transaction();
  try {
    const id = parsePositiveId(req.params.id);
    const parsed = adjustStokSchema.safeParse(req.body);
    if (!parsed.success) {
      await t.rollback();
      throw new AppError(
        'Validasi mutasi stok gagal.',
        400,
        formatZodErrors(parsed.error)
      );
    }

    const obat = await Obat.findByPk(id, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!obat) {
      await t.rollback();
      throw new AppError(`Obat dengan ID ${id} tidak ditemukan.`, 404);
    }

    const { tipe, jumlah, no_batch, tanggal_kedaluwarsa, catatan, petugas } =
      parsed.data;
    const stokSebelum = obat.stok;
    const stokSesudah =
      tipe === 'MASUK' ? stokSebelum + jumlah : stokSebelum - jumlah;

    if (stokSesudah < 0) {
      await t.rollback();
      throw new AppError(
        `Stok tidak mencukupi. Stok tersedia saat ini hanya ${stokSebelum}.`,
        400,
        { jumlah: `Melebihi stok tersedia (${stokSebelum})` }
      );
    }

    let recordedBatch: string | null = null;
    let recordedExp: string | null = null;

    if (tipe === 'MASUK') {
      const batchCode = no_batch || generateBatchCode();
      const expDate = tanggal_kedaluwarsa ?? null;

      // Merge into existing batch if exact same no_batch & expiry date, otherwise create new batch
      const existingBatch = await BatchObat.findOne({
        where: {
          obat_id: obat.id,
          no_batch: batchCode,
          tanggal_kedaluwarsa: expDate,
        },
        transaction: t,
      });

      if (existingBatch) {
        await existingBatch.update(
          { stok: existingBatch.stok + jumlah },
          { transaction: t }
        );
      } else {
        await BatchObat.create(
          {
            obat_id: obat.id,
            no_batch: batchCode,
            tanggal_kedaluwarsa: expDate,
            stok: jumlah,
          },
          { transaction: t }
        );
      }

      recordedBatch = batchCode;
      recordedExp = expDate;
    } else {
      // Patient safety: block ANY distribution if this drug still has an expired active batch on the shelf
      const todayStr = getTodayWIB();
      const expiredCount = await BatchObat.count({
        where: {
          obat_id: obat.id,
          stok: { [Op.gt]: 0 },
          tanggal_kedaluwarsa: { [Op.lte]: todayStr },
        },
        transaction: t,
      });

      if (expiredCount > 0) {
        await t.rollback();
        throw new AppError(
          'Tidak dapat melakukan distribusi karena masih terdapat batch kedaluwarsa. Hapus batch kedaluwarsa terlebih dahulu pada Daftar Batch Aktif.',
          400,
          { jumlah: 'Hapus batch kedaluwarsa terlebih dahulu sebelum distribusi' }
        );
      }

      const validBatches = await BatchObat.findAll({
        where: {
          obat_id: obat.id,
          stok: { [Op.gt]: 0 },
        },
        order: [
          literal('tanggal_kedaluwarsa ASC NULLS LAST'),
          ['id', 'ASC'],
        ],
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      let remaining = jumlah;
      const usedBatches: string[] = [];
      for (const b of validBatches) {
        if (remaining <= 0) break;
        const take = Math.min(b.stok, remaining);
        await b.update({ stok: b.stok - take }, { transaction: t });
        usedBatches.push(`${b.no_batch} (${take})`);
        if (!recordedExp) recordedExp = b.tanggal_kedaluwarsa;
        remaining -= take;
      }

      recordedBatch = usedBatches.length > 0 ? usedBatches.join(', ') : null;
    }

    await syncObatFromBatches(obat, t);

    const riwayat = await RiwayatStok.create(
      {
        obat_id: obat.id,
        tipe,
        jumlah,
        stok_sebelum: stokSebelum,
        stok_sesudah: obat.stok,
        no_batch: recordedBatch,
        tanggal_kedaluwarsa: recordedExp,
        catatan:
          catatan ||
          (tipe === 'MASUK'
            ? 'Penerimaan stok gudang farmasi'
            : 'Distribusi ke unit pelayanan'),
        petugas,
      },
      { transaction: t }
    );

    await t.commit();

    res.status(201).json({
      status: 'success',
      message: `Mutasi stok ${tipe} sebanyak ${jumlah} berhasil dicatat.`,
      data: {
        obat,
        riwayat,
      },
    });
  } catch (err) {
    try {
      await t.rollback();
    } catch {
      // transaction already completed
    }
    next(err);
  }
}

export async function updateObatBatch(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const t = await sequelize.transaction();
  try {
    const obatId = parsePositiveId(req.params.id);
    const batchId = parsePositiveId(req.params.batchId);

    const parsed = updateBatchSchema.safeParse(req.body);
    if (!parsed.success) {
      await t.rollback();
      throw new AppError(
        'Validasi koreksi batch gagal.',
        400,
        formatZodErrors(parsed.error)
      );
    }

    const obat = await Obat.findByPk(obatId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!obat) {
      await t.rollback();
      throw new AppError(`Obat dengan ID ${obatId} tidak ditemukan.`, 404);
    }

    const batch = await BatchObat.findOne({
      where: { id: batchId, obat_id: obatId },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!batch) {
      await t.rollback();
      throw new AppError(`Batch dengan ID ${batchId} tidak ditemukan.`, 404);
    }

    const prevTotalStok = obat.stok;
    const prevBatchStok = batch.stok;

    const updateFields: { stok?: number; tanggal_kedaluwarsa?: string | null } =
      {};
    if (parsed.data.stok !== undefined) {
      updateFields.stok = parsed.data.stok;
    }
    if (req.body.tanggal_kedaluwarsa !== undefined) {
      updateFields.tanggal_kedaluwarsa = parsed.data.tanggal_kedaluwarsa;
    }

    await batch.update(updateFields, { transaction: t });
    await syncObatFromBatches(obat, t);

    if (
      parsed.data.stok !== undefined &&
      parsed.data.stok !== prevBatchStok
    ) {
      const diff = parsed.data.stok - prevBatchStok;
      await RiwayatStok.create(
        {
          obat_id: obat.id,
          tipe: diff > 0 ? 'MASUK' : 'KELUAR',
          jumlah: Math.abs(diff),
          stok_sebelum: prevTotalStok,
          stok_sesudah: obat.stok,
          no_batch: batch.no_batch,
          tanggal_kedaluwarsa: batch.tanggal_kedaluwarsa,
          catatan: `Koreksi jumlah batch ${batch.no_batch}`,
          petugas: 'Petugas Farmasi',
        },
        { transaction: t }
      );
    }

    await t.commit();

    res.json({
      status: 'success',
      message: `Data batch ${batch.no_batch} berhasil diperbarui.`,
      data: { obat, batch },
    });
  } catch (err) {
    try {
      await t.rollback();
    } catch {
      // transaction already completed
    }
    next(err);
  }
}

export async function deleteObatBatch(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const t = await sequelize.transaction();
  try {
    const obatId = parsePositiveId(req.params.id);
    const batchId = parsePositiveId(req.params.batchId);

    const obat = await Obat.findByPk(obatId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!obat) {
      await t.rollback();
      throw new AppError(`Obat dengan ID ${obatId} tidak ditemukan.`, 404);
    }

    const batch = await BatchObat.findOne({
      where: { id: batchId, obat_id: obatId },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!batch) {
      await t.rollback();
      throw new AppError(`Batch dengan ID ${batchId} tidak ditemukan.`, 404);
    }

    const prevTotalStok = obat.stok;
    const removedStok = batch.stok;
    const removedCode = batch.no_batch;
    const removedED = batch.tanggal_kedaluwarsa;

    await batch.destroy({ transaction: t });
    await syncObatFromBatches(obat, t);

    if (removedStok > 0) {
      await RiwayatStok.create(
        {
          obat_id: obat.id,
          tipe: 'KELUAR',
          jumlah: removedStok,
          stok_sebelum: prevTotalStok,
          stok_sesudah: obat.stok,
          no_batch: removedCode,
          tanggal_kedaluwarsa: removedED,
          catatan: `Penghapusan / karantina batch ${removedCode}`,
          petugas: 'Petugas Farmasi',
        },
        { transaction: t }
      );
    }

    await t.commit();

    res.json({
      status: 'success',
      message: `Batch ${removedCode} berhasil dihapus.`,
      data: { obat },
    });
  } catch (err) {
    try {
      await t.rollback();
    } catch {
      // transaction already completed
    }
    next(err);
  }
}

export async function listRiwayatStok(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = Math.max(1, parseInt(queryString(req.query.page), 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(queryString(req.query.limit), 10) || 15)
    );
    const offset = (page - 1) * limit;

    const tipe = queryString(req.query.tipe).toUpperCase();
    const rawObatId = queryString(req.query.obat_id);
    const obatId = rawObatId ? parsePositiveId(rawObatId) : null;

    const where: Record<string, unknown> = {};
    if (tipe === 'MASUK' || tipe === 'KELUAR') {
      where.tipe = tipe;
    }
    if (obatId) {
      where.obat_id = obatId;
    }

    const { count, rows } = await RiwayatStok.findAndCountAll({
      where,
      include: [
        {
          model: Obat,
          as: 'obat',
          attributes: [
            'id',
            'nama_obat',
            'nama_generik',
            'bentuk_sediaan',
            'kekuatan',
            'kemasan',
          ],
        },
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    const totalPages = Math.max(1, Math.ceil(count / limit));

    res.json({
      status: 'success',
      data: rows,
      total: count,
      pagination: {
        total: count,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
}
