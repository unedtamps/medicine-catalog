import { Obat, RiwayatStok, BatchObat } from '../models';
import type { ObatCreationAttributes } from '../models/Obat';

function offsetDays(days: number): string {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function daysAgo(days: number, hoursOffset = 0): Date {
  return new Date(
    Date.now() - days * 24 * 60 * 60 * 1000 + hoursOffset * 60 * 60 * 1000
  );
}

function getSeedDrugs(): ObatCreationAttributes[] {
  return [
    {
      nama_obat: 'Panadol',
      nama_generik: 'Paracetamol',
      bentuk_sediaan: 'Tablet',
      rute: 'Oral',
      kekuatan: '500 mg',
      kemasan: 'Strip isi 10 tablet',
      stok: 145,
      stok_minimum: 30,
      kategori_terapi: 'Analgesik & Antipiretik',
      harga: 13500,
      supplier: 'PT Kimia Farma Trading',
      no_batch: 'BCH-2601-A01',
      tanggal_kedaluwarsa: offsetDays(420),
      lokasi_rak: 'Rak A-01',
      keterangan: 'Pereda nyeri ringan hingga sedang dan penurun demam lini pertama.',
    },
    {
      nama_obat: 'Sanmol Sirup',
      nama_generik: 'Paracetamol',
      bentuk_sediaan: 'Sirup',
      rute: 'Oral',
      kekuatan: '120 mg/5 mL',
      kemasan: 'Botol 60 mL',
      stok: 68,
      stok_minimum: 20,
      kategori_terapi: 'Analgesik & Antipiretik',
      harga: 21000,
      supplier: 'PT Sanbe Farma',
      no_batch: 'BCH-2602-B12',
      tanggal_kedaluwarsa: offsetDays(310),
      lokasi_rak: 'Rak B-04',
      keterangan: 'Sediaan cair pediatrik untuk penurun demam anak.',
    },
    {
      nama_obat: 'Amoxsan',
      nama_generik: 'Amoxicillin',
      bentuk_sediaan: 'Kapsul',
      rute: 'Oral',
      kekuatan: '500 mg',
      kemasan: 'Strip isi 10 kapsul',
      stok: 94,
      stok_minimum: 25,
      kategori_terapi: 'Antibiotik',
      harga: 38000,
      supplier: 'PT Sanbe Farma',
      no_batch: 'BCH-2603-C08',
      tanggal_kedaluwarsa: offsetDays(295),
      lokasi_rak: 'Rak C-02',
      keterangan: 'Antibiotik spektrum luas golongan penisilin. Wajib resep dokter.',
    },
    {
      nama_obat: 'Ceftriaxone Inj',
      nama_generik: 'Ceftriaxone Sodium',
      bentuk_sediaan: 'Injeksi',
      rute: 'Intravena',
      kekuatan: '1 g',
      kemasan: 'Vial serbuk injeksi 1 g',
      stok: 7,
      stok_minimum: 20,
      kategori_terapi: 'Antibiotik',
      harga: 42500,
      supplier: 'PT Dexa Medica',
      no_batch: 'BCH-2601-D04',
      tanggal_kedaluwarsa: offsetDays(52),
      lokasi_rak: 'Rak IGD-01',
      keterangan: 'Sefalosporin generasi ketiga untuk infeksi bakteri berat rawat inap.',
    },
    {
      nama_obat: 'Omeprazole OGB',
      nama_generik: 'Omeprazole',
      bentuk_sediaan: 'Kapsul',
      rute: 'Oral',
      kekuatan: '20 mg',
      kemasan: 'Strip isi 10 kapsul lepas tunda',
      stok: 112,
      stok_minimum: 25,
      kategori_terapi: 'Saluran Cerna',
      harga: 16000,
      supplier: 'PT Dexa Medica',
      no_batch: 'BCH-2604-E11',
      tanggal_kedaluwarsa: offsetDays(380),
      lokasi_rak: 'Rak A-08',
      keterangan: 'Penghambat pompa proton untuk GERD dan tukak lambung.',
    },
    {
      nama_obat: 'Amlodipine OGB',
      nama_generik: 'Amlodipine Besylate',
      bentuk_sediaan: 'Tablet',
      rute: 'Oral',
      kekuatan: '10 mg',
      kemasan: 'Strip isi 10 tablet',
      stok: 185,
      stok_minimum: 40,
      kategori_terapi: 'Kardiovaskular',
      harga: 11500,
      supplier: 'PT Kimia Farma Trading',
      no_batch: 'BCH-2602-F03',
      tanggal_kedaluwarsa: offsetDays(510),
      lokasi_rak: 'Rak A-12',
      keterangan: 'Antihipertensi golongan calcium channel blocker.',
    },
    {
      nama_obat: 'Glucophage',
      nama_generik: 'Metformin HCl',
      bentuk_sediaan: 'Tablet',
      rute: 'Oral',
      kekuatan: '500 mg',
      kemasan: 'Strip isi 10 tablet salut selaput',
      stok: 132,
      stok_minimum: 35,
      kategori_terapi: 'Antidiabetik',
      harga: 18500,
      supplier: 'PT Merck Indonesia',
      no_batch: 'BCH-2603-G07',
      tanggal_kedaluwarsa: offsetDays(460),
      lokasi_rak: 'Rak A-15',
      keterangan: 'Terapi lini pertama Diabetes Melitus Tipe 2.',
    },
    {
      nama_obat: 'Ventolin Inhaler',
      nama_generik: 'Salbutamol Sulfate',
      bentuk_sediaan: 'Inhaler',
      rute: 'Inhalasi',
      kekuatan: '100 mcg/dosis',
      kemasan: 'Canister 200 dosis',
      stok: 6,
      stok_minimum: 12,
      kategori_terapi: 'Pernapasan',
      harga: 138000,
      supplier: 'PT Anugerah Pharmindo Lestari',
      no_batch: 'BCH-2511-H09',
      tanggal_kedaluwarsa: offsetDays(68),
      lokasi_rak: 'Rak D-02',
      keterangan: 'Bronkodilator kerja cepat untuk eksaserbasi asma akut.',
    },
    {
      nama_obat: 'Cendo Xitrol',
      nama_generik: 'Dexamethasone + Neomycin + Polymyxin B',
      bentuk_sediaan: 'Tetes Mata',
      rute: 'Oftalmik',
      kekuatan: '5 mL',
      kemasan: 'Botol tetes steril 5 mL',
      stok: 28,
      stok_minimum: 10,
      kategori_terapi: 'Oftalmologi',
      harga: 36500,
      supplier: 'PT Cendo Pharmaceutical',
      no_batch: 'BCH-2601-J05',
      tanggal_kedaluwarsa: offsetDays(240),
      lokasi_rak: 'Rak E-01',
      keterangan: 'Kombinasi kortikosteroid dan antibiotik untuk inflamasi okular.',
    },
    {
      nama_obat: 'Ringer Laktat Otsu',
      nama_generik: 'Natrium Laktat + Elektrolit',
      bentuk_sediaan: 'Infus',
      rute: 'Intravena',
      kekuatan: '500 mL',
      kemasan: 'Botol infus 500 mL',
      stok: 210,
      stok_minimum: 60,
      kategori_terapi: 'Cairan & Elektrolit',
      harga: 14500,
      supplier: 'PT Otsuka Indonesia',
      no_batch: 'BCH-2605-K21',
      tanggal_kedaluwarsa: offsetDays(540),
      lokasi_rak: 'Gudang Cairan-01',
      keterangan: 'Cairan kristaloid isotonik untuk resusitasi cairan dan dehidrasi.',
    },
    {
      nama_obat: 'NaCl 0.9% Widatra',
      nama_generik: 'Natrium Klorida',
      bentuk_sediaan: 'Infus',
      rute: 'Intravena',
      kekuatan: '0.9% 500 mL',
      kemasan: 'Botol infus 500 mL',
      stok: 196,
      stok_minimum: 50,
      kategori_terapi: 'Cairan & Elektrolit',
      harga: 12000,
      supplier: 'PT Widatra Bhakti',
      no_batch: 'BCH-2605-K22',
      tanggal_kedaluwarsa: offsetDays(580),
      lokasi_rak: 'Gudang Cairan-02',
      keterangan: 'Larutan salin fisiologis untuk infus intravena dan irigasi.',
    },
    {
      nama_obat: 'Ketorolac Inj',
      nama_generik: 'Ketorolac Tromethamine',
      bentuk_sediaan: 'Injeksi',
      rute: 'Intramuskular',
      kekuatan: '30 mg/mL',
      kemasan: 'Ampul 1 mL',
      stok: 4,
      stok_minimum: 15,
      kategori_terapi: 'Analgesik & Antipiretik',
      harga: 9500,
      supplier: 'PT Kalbe Farma',
      no_batch: 'BCH-2512-L03',
      tanggal_kedaluwarsa: offsetDays(38),
      lokasi_rak: 'Rak IGD-03',
      keterangan: 'Analgesik NSAID parenteral untuk nyeri pascaoperasi jangka pendek.',
    },
    {
      nama_obat: 'Cefspan',
      nama_generik: 'Cefixime',
      bentuk_sediaan: 'Kapsul',
      rute: 'Oral',
      kekuatan: '100 mg',
      kemasan: 'Strip isi 10 kapsul',
      stok: 54,
      stok_minimum: 15,
      kategori_terapi: 'Antibiotik',
      harga: 47000,
      supplier: 'PT Kalbe Farma',
      no_batch: 'BCH-2603-M06',
      tanggal_kedaluwarsa: offsetDays(330),
      lokasi_rak: 'Rak C-05',
      keterangan: 'Antibiotik sefalosporin oral untuk infeksi saluran kemih dan napas.',
    },
    {
      nama_obat: 'Gentamicin Salep',
      nama_generik: 'Gentamicin Sulfate',
      bentuk_sediaan: 'Salep',
      rute: 'Topikal',
      kekuatan: '0.1%',
      kemasan: 'Tube 5 gram',
      stok: 41,
      stok_minimum: 15,
      kategori_terapi: 'Dermatologi',
      harga: 8500,
      supplier: 'PT Kimia Farma Trading',
      no_batch: 'BCH-2602-N02',
      tanggal_kedaluwarsa: offsetDays(280),
      lokasi_rak: 'Rak E-05',
      keterangan: 'Salep antibiotik topikal untuk infeksi kulit bakteri primer/sekunder.',
    },
    {
      nama_obat: 'Captopril OGB',
      nama_generik: 'Captopril',
      bentuk_sediaan: 'Tablet',
      rute: 'Oral',
      kekuatan: '25 mg',
      kemasan: 'Strip isi 10 tablet',
      stok: 88,
      stok_minimum: 25,
      kategori_terapi: 'Kardiovaskular',
      harga: 6500,
      supplier: 'PT Indofarma Global Medika',
      no_batch: 'BCH-2601-P01',
      tanggal_kedaluwarsa: offsetDays(395),
      lokasi_rak: 'Rak A-14',
      keterangan: 'ACE Inhibitor untuk manajemen hipertensi dan gagal jantung.',
    },
    {
      nama_obat: 'Ondansetron Inj',
      nama_generik: 'Ondansetron HCl',
      bentuk_sediaan: 'Injeksi',
      rute: 'Intravena',
      kekuatan: '4 mg/2 mL',
      kemasan: 'Ampul 2 mL',
      stok: 0,
      stok_minimum: 15,
      kategori_terapi: 'Saluran Cerna',
      harga: 17500,
      supplier: 'PT Dexa Medica',
      no_batch: null,
      tanggal_kedaluwarsa: null,
      lokasi_rak: 'Rak IGD-04',
      keterangan: 'Antiemetik antagonis 5-HT3 untuk mual muntah akut & pascaoperasi. Segera lakukan pengadaan!',
    },
    {
      nama_obat: 'Lasix Inj',
      nama_generik: 'Furosemide',
      bentuk_sediaan: 'Injeksi',
      rute: 'Intravena',
      kekuatan: '20 mg/2 mL',
      kemasan: 'Ampul 2 mL',
      stok: 9,
      stok_minimum: 15,
      kategori_terapi: 'Kardiovaskular',
      harga: 24000,
      supplier: 'PT Sanofi Aventis',
      no_batch: 'BCH-2601-R02',
      tanggal_kedaluwarsa: offsetDays(78),
      lokasi_rak: 'Rak IGD-02',
      keterangan: 'Diuretik loop untuk edema paru akut dan retensi cairan berat.',
    },
    {
      nama_obat: 'Kalmethasone Inj',
      nama_generik: 'Dexamethasone Sodium Phosphate',
      bentuk_sediaan: 'Injeksi',
      rute: 'Intramuskular',
      kekuatan: '5 mg/mL',
      kemasan: 'Ampul 1 mL',
      stok: 37,
      stok_minimum: 15,
      kategori_terapi: 'Antiinflamasi',
      harga: 11000,
      supplier: 'PT Kalbe Farma',
      no_batch: 'BCH-2603-S11',
      tanggal_kedaluwarsa: offsetDays(350),
      lokasi_rak: 'Rak IGD-05',
      keterangan: 'Kortikosteroid sistemik untuk reaksi alergi berat dan inflamasi akut.',
    },
    {
      nama_obat: 'Azithromycin OGB',
      nama_generik: 'Azithromycin Dihydrate',
      bentuk_sediaan: 'Tablet',
      rute: 'Oral',
      kekuatan: '500 mg',
      kemasan: 'Strip isi 6 tablet salut selaput',
      stok: 46,
      stok_minimum: 15,
      kategori_terapi: 'Antibiotik',
      harga: 31000,
      supplier: 'PT Kimia Farma Trading',
      no_batch: 'BCH-2604-T04',
      tanggal_kedaluwarsa: offsetDays(410),
      lokasi_rak: 'Rak C-08',
      keterangan: 'Antibiotik makrolida untuk infeksi saluran pernapasan bawah.',
    },
    {
      nama_obat: 'Mucopect Sirup',
      nama_generik: 'Ambroxol HCl',
      bentuk_sediaan: 'Sirup',
      rute: 'Oral',
      kekuatan: '15 mg/5 mL',
      kemasan: 'Botol 60 mL',
      stok: 32,
      stok_minimum: 12,
      kategori_terapi: 'Pernapasan',
      harga: 44000,
      supplier: 'PT Boehringer Ingelheim',
      no_batch: 'BCH-2509-U07',
      tanggal_kedaluwarsa: offsetDays(-12),
      lokasi_rak: 'Rak Karantina-01',
      keterangan: 'Mukolitik pengencer dahak. Batch melewati tanggal kedaluwarsa, wajib karantina.',
    },
    {
      nama_obat: 'Betadine Solution',
      nama_generik: 'Povidone Iodine',
      bentuk_sediaan: 'Larutan',
      rute: 'Topikal',
      kekuatan: '10%',
      kemasan: 'Botol 60 mL',
      stok: 74,
      stok_minimum: 20,
      kategori_terapi: 'Dermatologi',
      harga: 28000,
      supplier: 'PT Mahakam Beta Farma',
      no_batch: 'BCH-2602-V09',
      tanggal_kedaluwarsa: offsetDays(470),
      lokasi_rak: 'Rak E-02',
      keterangan: 'Antiseptik topikal untuk perawatan luka dan persiapan tindakan bedah.',
    },
    {
      nama_obat: 'Lantus SoloStar',
      nama_generik: 'Insulin Glargine',
      bentuk_sediaan: 'Injeksi',
      rute: 'Subkutan',
      kekuatan: '100 IU/mL',
      kemasan: 'Pen pre-filled 3 mL',
      stok: 8,
      stok_minimum: 12,
      kategori_terapi: 'Antidiabetik',
      harga: 165000,
      supplier: 'PT Sanofi Aventis',
      no_batch: 'BCH-2601-W03',
      tanggal_kedaluwarsa: offsetDays(210),
      lokasi_rak: 'Cold Chain 2-8°C',
      keterangan: 'Insulin basal kerja panjang. Wajib simpan di lemari pendingin 2–8°C.',
    },
    {
      nama_obat: 'Sucralfate Sirup',
      nama_generik: 'Sucralfate',
      bentuk_sediaan: 'Sirup',
      rute: 'Oral',
      kekuatan: '500 mg/5 mL',
      kemasan: 'Botol suspensi 100 mL',
      stok: 51,
      stok_minimum: 15,
      kategori_terapi: 'Saluran Cerna',
      harga: 27500,
      supplier: 'PT Dexa Medica',
      no_batch: 'BCH-2604-X02',
      tanggal_kedaluwarsa: offsetDays(340),
      lokasi_rak: 'Rak B-09',
      keterangan: 'Sitoprotektor mukosa lambung untuk gastritis erosif dan ulkus peptikum.',
    },
    {
      nama_obat: 'Hydrocortisone Cream',
      nama_generik: 'Hydrocortisone Acetate',
      bentuk_sediaan: 'Salep',
      rute: 'Topikal',
      kekuatan: '2.5%',
      kemasan: 'Tube 5 gram',
      stok: 5,
      stok_minimum: 15,
      kategori_terapi: 'Dermatologi',
      harga: 9000,
      supplier: 'PT Kimia Farma Trading',
      no_batch: 'BCH-2512-Y04',
      tanggal_kedaluwarsa: offsetDays(26),
      lokasi_rak: 'Rak E-06',
      keterangan: 'Kortikosteroid topikal potensi ringan untuk dermatitis alergi.',
    },
  ];
}

export async function seedDatabaseIfEmpty(): Promise<void> {
  const existingCount = await Obat.count();
  if (existingCount > 0) {
    // Backfill batch_obat if upgrading from a pre-FEFO schema
    const batchCount = await BatchObat.count();
    if (batchCount === 0) {
      const existingDrugs = await Obat.findAll();
      const backfill = existingDrugs
        .filter((d) => d.stok > 0)
        .map((d) => ({
          obat_id: d.id,
          no_batch: d.no_batch || `BCH-INIT-${d.id}`,
          tanggal_kedaluwarsa: d.tanggal_kedaluwarsa,
          stok: d.stok,
        }));
      if (backfill.length > 0) {
        await BatchObat.bulkCreate(backfill);
      }
      // Clear expiry on out-of-stock drugs
      await Obat.update(
        { no_batch: null, tanggal_kedaluwarsa: null },
        { where: { stok: 0 } }
      );
      console.log(`[SEED] Backfill ${backfill.length} batch aktif selesai.`);
    } else {
      console.log(
        `[SEED] Database sudah berisi ${existingCount} data obat & ${batchCount} batch. Lewati seeding otomatis.`
      );
    }
    return;
  }

  console.log('[SEED] Mengisi data awal katalog obat RSUD Syamrabu...');
  const drugs = await Obat.bulkCreate(getSeedDrugs(), { returning: true });

  // Create BatchObat rows (multi-batch for top high-turnover drugs to showcase FEFO!)
  const multiBatchConfig: Record<
    string,
    Array<{ no_batch: string; daysOffset: number; stok: number }>
  > = {
    Panadol: [
      { no_batch: 'BCH-2601-A01', daysOffset: 180, stok: 55 },
      { no_batch: 'BCH-2605-A09', daysOffset: 420, stok: 90 },
    ],
    Amoxsan: [
      { no_batch: 'BCH-2601-C02', daysOffset: 82, stok: 24 },
      { no_batch: 'BCH-2603-C08', daysOffset: 295, stok: 70 },
    ],
    'Amlodipine OGB': [
      { no_batch: 'BCH-2602-F03', daysOffset: 220, stok: 75 },
      { no_batch: 'BCH-2606-F14', daysOffset: 510, stok: 110 },
    ],
    'Ringer Laktat Otsu': [
      { no_batch: 'BCH-2602-K11', daysOffset: 160, stok: 80 },
      { no_batch: 'BCH-2605-K21', daysOffset: 540, stok: 130 },
    ],
  };

  const batchRows: Array<{
    obat_id: number;
    no_batch: string;
    tanggal_kedaluwarsa: string | null;
    stok: number;
  }> = [];

  for (const drug of drugs) {
    if (drug.stok <= 0) continue;

    const multi = multiBatchConfig[drug.nama_obat];
    if (multi) {
      for (const b of multi) {
        batchRows.push({
          obat_id: drug.id,
          no_batch: b.no_batch,
          tanggal_kedaluwarsa: offsetDays(b.daysOffset),
          stok: b.stok,
        });
      }
      // Keep parent obat pointing to earliest FEFO batch
      await drug.update({
        no_batch: multi[0].no_batch,
        tanggal_kedaluwarsa: offsetDays(multi[0].daysOffset),
      });
    } else {
      batchRows.push({
        obat_id: drug.id,
        no_batch: drug.no_batch || `BCH-2601-${drug.id}`,
        tanggal_kedaluwarsa: drug.tanggal_kedaluwarsa,
        stok: drug.stok,
      });
    }
  }

  await BatchObat.bulkCreate(batchRows);

  const sampleMovements = [
    { idx: 0, tipe: 'MASUK' as const, jumlah: 60, catatan: 'Penerimaan PBF Kimia Farma Batch Q4', petugas: 'apt. Siti Rahmawati', daysBack: 6 },
    { idx: 0, tipe: 'KELUAR' as const, jumlah: 15, catatan: 'Distribusi Depo Rawat Jalan', petugas: 'apt. Budi Santoso', daysBack: 5 },
    { idx: 9, tipe: 'MASUK' as const, jumlah: 100, catatan: 'Pengadaan rutin cairan infus', petugas: 'apt. Siti Rahmawati', daysBack: 5 },
    { idx: 3, tipe: 'KELUAR' as const, jumlah: 18, catatan: 'Permintaan ruang IGD & ICU', petugas: 'apt. Nur Hidayah', daysBack: 4 },
    { idx: 5, tipe: 'MASUK' as const, jumlah: 80, catatan: 'Restock obat kronis BPJS', petugas: 'apt. Siti Rahmawati', daysBack: 4 },
    { idx: 2, tipe: 'KELUAR' as const, jumlah: 22, catatan: 'Distribusi Depo Rawat Inap', petugas: 'apt. Budi Santoso', daysBack: 3 },
    { idx: 10, tipe: 'KELUAR' as const, jumlah: 35, catatan: 'Distribusi Instalasi Bedah Sentral', petugas: 'apt. Nur Hidayah', daysBack: 3 },
    { idx: 1, tipe: 'MASUK' as const, jumlah: 40, catatan: 'Penerimaan PBF Sanbe Farma', petugas: 'apt. Siti Rahmawati', daysBack: 2 },
    { idx: 7, tipe: 'KELUAR' as const, jumlah: 8, catatan: 'Distribusi Poli Paru & IGD', petugas: 'apt. Budi Santoso', daysBack: 2 },
    { idx: 15, tipe: 'KELUAR' as const, jumlah: 12, catatan: 'Pemakaian ruang OK & IGD (stok habis)', petugas: 'apt. Nur Hidayah', daysBack: 1 },
    { idx: 6, tipe: 'MASUK' as const, jumlah: 50, catatan: 'Penerimaan rutin antidiabetik', petugas: 'apt. Siti Rahmawati', daysBack: 1 },
    { idx: 11, tipe: 'KELUAR' as const, jumlah: 10, catatan: 'Distribusi ruang rawat bedah', petugas: 'apt. Budi Santoso', daysBack: 0 },
    { idx: 21, tipe: 'MASUK' as const, jumlah: 12, catatan: 'Penerimaan rantai dingin insulin', petugas: 'apt. Siti Rahmawati', daysBack: 0 },
  ];

  const movementPayload = sampleMovements
    .filter((m) => drugs[m.idx])
    .map((m) => {
      const drug = drugs[m.idx];
      const stokSesudah = drug.stok;
      const stokSebelum =
        m.tipe === 'MASUK'
          ? Math.max(0, stokSesudah - m.jumlah)
          : stokSesudah + m.jumlah;
      return {
        obat_id: drug.id,
        tipe: m.tipe,
        jumlah: m.jumlah,
        stok_sebelum: stokSebelum,
        stok_sesudah: stokSesudah,
        catatan: m.catatan,
        petugas: m.petugas,
        created_at: daysAgo(m.daysBack, -2),
      };
    });

  await RiwayatStok.bulkCreate(movementPayload);
  console.log(
    `[SEED] Berhasil mengisi ${drugs.length} obat dan ${movementPayload.length} riwayat mutasi stok.`
  );
}
