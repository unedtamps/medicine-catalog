import { z } from 'zod';

const MAX_STOCK = 1_000_000;
const MAX_PRICE = 1_000_000_000;

export function getTodayWIB(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

function strictInt(opts: {
  fieldLabel: string;
  min: number;
  max: number;
  minMessage?: string;
  maxMessage?: string;
}) {
  return z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const trimmed = val.trim();
        if (trimmed === '') return undefined;
        return Number(trimmed);
      }
      return val;
    },
    z
      .number({
        required_error: `${opts.fieldLabel} wajib diisi`,
        invalid_type_error: `${opts.fieldLabel} harus berupa angka`,
      })
      .finite(`${opts.fieldLabel} harus berupa angka valid`)
      .int(`${opts.fieldLabel} harus berupa bilangan bulat`)
      .min(opts.min, opts.minMessage ?? `${opts.fieldLabel} minimal ${opts.min}`)
      .max(
        opts.max,
        opts.maxMessage ??
          `${opts.fieldLabel} terlalu besar (maksimal ${opts.max.toLocaleString('id-ID')})`
      )
  );
}

const optionalString = (max = 150) =>
  z
    .string()
    .trim()
    .max(max, `Maksimal ${max} karakter`)
    .optional()
    .nullable()
    .transform((v) => (v === '' || v === undefined ? null : v));

const dateString = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v === '' || v === undefined ? null : v))
  .refine(
    (v) => v === null || isValidCalendarDate(v),
    'Tanggal kedaluwarsa tidak valid (gunakan format YYYY-MM-DD yang benar)'
  );

const obatBaseFields = z.object({
  nama_obat: z
    .string({ required_error: 'Nama obat wajib diisi' })
    .trim()
    .min(2, 'Nama obat minimal 2 karakter')
    .max(150, 'Nama obat maksimal 150 karakter'),
  nama_generik: z
    .string({ required_error: 'Nama generik wajib diisi' })
    .trim()
    .min(2, 'Nama generik minimal 2 karakter')
    .max(150, 'Nama generik maksimal 150 karakter'),
  bentuk_sediaan: z
    .string({ required_error: 'Bentuk sediaan wajib diisi' })
    .trim()
    .min(2, 'Bentuk sediaan minimal 2 karakter')
    .max(80, 'Bentuk sediaan maksimal 80 karakter'),
  rute: z
    .string({ required_error: 'Rute penggunaan wajib diisi' })
    .trim()
    .min(2, 'Rute penggunaan minimal 2 karakter')
    .max(80, 'Rute penggunaan maksimal 80 karakter'),
  kekuatan: z
    .string({ required_error: 'Kekuatan/dosis wajib diisi' })
    .trim()
    .min(1, 'Kekuatan/dosis wajib diisi')
    .max(80, 'Kekuatan/dosis maksimal 80 karakter'),
  kemasan: z
    .string({ required_error: 'Informasi kemasan wajib diisi' })
    .trim()
    .min(2, 'Informasi kemasan minimal 2 karakter')
    .max(150, 'Informasi kemasan maksimal 150 karakter'),
  stok: strictInt({
    fieldLabel: 'Stok',
    min: 0,
    max: MAX_STOCK,
    minMessage: 'Stok tidak boleh negatif',
  }),
  stok_minimum: strictInt({
    fieldLabel: 'Stok minimum',
    min: 0,
    max: MAX_STOCK,
    minMessage: 'Stok minimum tidak boleh negatif',
  })
    .optional()
    .default(15),
  kategori_terapi: z
    .string()
    .trim()
    .min(2, 'Kategori terapi minimal 2 karakter')
    .max(100, 'Kategori terapi maksimal 100 karakter')
    .optional()
    .default('Umum'),
  harga: strictInt({
    fieldLabel: 'Harga',
    min: 0,
    max: MAX_PRICE,
    minMessage: 'Harga tidak boleh negatif',
  })
    .optional()
    .default(0),
  supplier: optionalString(150),
  no_batch: optionalString(60),
  tanggal_kedaluwarsa: dateString,
  lokasi_rak: optionalString(50),
  keterangan: optionalString(1000),
});

export const createObatSchema = obatBaseFields.superRefine((data, ctx) => {
  if (data.stok > 0 && data.tanggal_kedaluwarsa) {
    const todayStr = getTodayWIB();
    if (data.tanggal_kedaluwarsa <= todayStr) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tanggal_kedaluwarsa'],
        message: 'Tanggal kedaluwarsa harus lebih dari hari ini',
      });
    }
  }
});

export const updateObatSchema = obatBaseFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Minimal satu field harus diisi untuk pembaruan',
  });

export const adjustStokSchema = z
  .object({
    tipe: z.enum(['MASUK', 'KELUAR'], {
      errorMap: () => ({ message: 'Tipe mutasi harus MASUK atau KELUAR' }),
    }),
    jumlah: strictInt({
      fieldLabel: 'Jumlah unit',
      min: 1,
      max: MAX_STOCK,
      minMessage: 'Jumlah unit minimal 1',
    }),
    no_batch: optionalString(60),
    tanggal_kedaluwarsa: dateString,
    catatan: optionalString(255),
    petugas: z
      .string({ required_error: 'Nama petugas wajib diisi' })
      .trim()
      .min(2, 'Nama petugas minimal 2 karakter')
      .max(100, 'Nama petugas maksimal 100 karakter'),
  })
  .superRefine((data, ctx) => {
    if (data.tipe === 'MASUK') {
      if (!data.tanggal_kedaluwarsa) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tanggal_kedaluwarsa'],
          message: 'Tanggal kedaluwarsa wajib diisi untuk batch baru',
        });
      } else {
        const todayStr = getTodayWIB();
        if (data.tanggal_kedaluwarsa <= todayStr) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['tanggal_kedaluwarsa'],
            message: 'Tanggal kedaluwarsa harus lebih dari hari ini',
          });
        }
      }
    }
  });

export const updateBatchSchema = z
  .object({
    stok: strictInt({
      fieldLabel: 'Stok batch',
      min: 0,
      max: MAX_STOCK,
      minMessage: 'Stok batch tidak boleh negatif',
    }).optional(),
    tanggal_kedaluwarsa: dateString,
  })
  .refine(
    (data) =>
      data.stok !== undefined || data.tanggal_kedaluwarsa !== undefined,
    { message: 'Minimal stok atau tanggal kedaluwarsa harus diisi' }
  );

export function formatZodErrors(zodError: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of zodError.issues) {
    const field = issue.path.join('.') || '_general';
    if (!fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}
