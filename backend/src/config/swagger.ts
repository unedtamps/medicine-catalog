const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'RSUD Syamrabu — Drug Catalog API',
    version: '1.0.0',
    description:
      'REST API Katalog Obat & Manajemen Inventaris Instalasi Farmasi UOBK RSUD Syarifah Ambami Rato Ebu Bangkalan.',
  },
  servers: [
    {
      url: '/',
      description: 'Current Origin (Direct API or Nginx Proxy)',
    },
    {
      url: 'http://localhost:4000',
      description: 'Local / Docker Backend',
    },
  ],
  tags: [
    { name: 'Obat', description: 'Manajemen katalog obat (CRUD)' },
    { name: 'Dashboard', description: 'Ringkasan analitik & opsi filter' },
    { name: 'Mutasi Stok', description: 'Pencatatan stok masuk dan keluar' },
  ],
  components: {
    schemas: {
      Obat: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nama_obat: { type: 'string', example: 'Panadol' },
          nama_generik: { type: 'string', example: 'Paracetamol' },
          bentuk_sediaan: { type: 'string', example: 'Tablet' },
          rute: { type: 'string', example: 'Oral' },
          kekuatan: { type: 'string', example: '500 mg' },
          kemasan: { type: 'string', example: 'Strip isi 10 tablet' },
          stok: { type: 'integer', example: 120 },
          stok_minimum: { type: 'integer', example: 25 },
          kategori_terapi: { type: 'string', example: 'Analgesik & Antipiretik' },
          harga: { type: 'integer', example: 12500 },
          supplier: { type: 'string', nullable: true, example: 'PT Kimia Farma Trading' },
          no_batch: { type: 'string', nullable: true, example: 'BCH-2026-0101' },
          tanggal_kedaluwarsa: {
            type: 'string',
            format: 'date',
            nullable: true,
            example: '2027-08-31',
          },
          lokasi_rak: { type: 'string', nullable: true, example: 'Rak A-01' },
          keterangan: {
            type: 'string',
            nullable: true,
            example: 'Obat penurun demam dan pereda nyeri ringan',
          },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      ObatInput: {
        type: 'object',
        required: [
          'nama_obat',
          'nama_generik',
          'bentuk_sediaan',
          'rute',
          'kekuatan',
          'kemasan',
          'stok',
        ],
        properties: {
          nama_obat: { type: 'string', example: 'Panadol' },
          nama_generik: { type: 'string', example: 'Paracetamol' },
          bentuk_sediaan: { type: 'string', example: 'Tablet' },
          rute: { type: 'string', example: 'Oral' },
          kekuatan: { type: 'string', example: '500 mg' },
          kemasan: { type: 'string', example: 'Strip isi 10 tablet' },
          stok: { type: 'integer', minimum: 0, example: 120 },
          stok_minimum: { type: 'integer', minimum: 0, example: 20 },
          kategori_terapi: { type: 'string', example: 'Analgesik & Antipiretik' },
          harga: { type: 'integer', minimum: 0, example: 12500 },
          supplier: { type: 'string', example: 'PT Kimia Farma Trading' },
          no_batch: { type: 'string', example: 'BCH-2026-0101' },
          tanggal_kedaluwarsa: { type: 'string', format: 'date', example: '2027-08-31' },
          lokasi_rak: { type: 'string', example: 'Rak A-01' },
          keterangan: { type: 'string', example: 'Simpan pada suhu ruang di bawah 30°C' },
        },
      },
      MutasiStokInput: {
        type: 'object',
        required: ['tipe', 'jumlah'],
        properties: {
          tipe: { type: 'string', enum: ['MASUK', 'KELUAR'], example: 'MASUK' },
          jumlah: { type: 'integer', minimum: 1, example: 25 },
          no_batch: { type: 'string', example: 'BCH-2612-N01', description: 'Opsional saat MASUK untuk membuat/menambah batch spesifik' },
          tanggal_kedaluwarsa: { type: 'string', format: 'date', example: '2028-06-30', description: 'Tanggal ED batch baru saat MASUK' },
          catatan: { type: 'string', example: 'Restock dari PBF Kimia Farma' },
          petugas: { type: 'string', example: 'apt. Siti Rahmawati' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'error' },
          message: { type: 'string', example: 'Validasi gagal.' },
          errors: { type: 'object', additionalProperties: { type: 'string' } },
        },
      },
    },
  },
  paths: {
    '/api/obat': {
      get: {
        tags: ['Obat'],
        summary: 'Daftar obat dengan pencarian, filter, sorting, dan pagination',
        parameters: [
          {
            name: 'search',
            in: 'query',
            schema: { type: 'string' },
            description: 'Cari nama obat, nama generik, kategori, atau no batch',
          },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'bentuk_sediaan', in: 'query', schema: { type: 'string' } },
          { name: 'rute', in: 'query', schema: { type: 'string' } },
          { name: 'kategori_terapi', in: 'query', schema: { type: 'string' } },
          {
            name: 'status_stok',
            in: 'query',
            schema: { type: 'string', enum: ['aman', 'menipis', 'habis', 'kritis'] },
          },
          { name: 'sort_by', in: 'query', schema: { type: 'string', default: 'updated_at' } },
          {
            name: 'sort_dir',
            in: 'query',
            schema: { type: 'string', enum: ['ASC', 'DESC'], default: 'DESC' },
          },
        ],
        responses: {
          200: { description: 'Daftar obat berhasil diambil' },
        },
      },
      post: {
        tags: ['Obat'],
        summary: 'Menambah data obat baru',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ObatInput' } },
          },
        },
        responses: {
          201: { description: 'Obat berhasil ditambahkan' },
          400: {
            description: 'Validasi input gagal',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
    '/api/obat/summary': {
      get: {
        tags: ['Dashboard'],
        summary: 'Ringkasan analitik dashboard farmasi',
        responses: {
          200: {
            description:
              'Ringkasan KPI, distribusi bentuk sediaan/rute/kategori, top 5 stok, alert kedaluwarsa, tren mutasi 7 hari',
          },
        },
      },
    },
    '/api/obat/options': {
      get: {
        tags: ['Dashboard'],
        summary: 'Daftar nilai unik untuk filter (bentuk sediaan, rute, kategori, supplier)',
        responses: {
          200: { description: 'Opsi filter berhasil diambil' },
        },
      },
    },
    '/api/obat/riwayat': {
      get: {
        tags: ['Mutasi Stok'],
        summary: 'Riwayat mutasi stok masuk dan keluar',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 15 } },
          { name: 'tipe', in: 'query', schema: { type: 'string', enum: ['MASUK', 'KELUAR'] } },
          { name: 'obat_id', in: 'query', schema: { type: 'integer' } },
        ],
        responses: {
          200: { description: 'Daftar riwayat mutasi stok' },
        },
      },
    },
    '/api/obat/{id}': {
      get: {
        tags: ['Obat'],
        summary: 'Detail satu obat beserta riwayat mutasi stok terakhir',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Detail obat ditemukan' },
          404: { description: 'Obat tidak ditemukan' },
        },
      },
      put: {
        tags: ['Obat'],
        summary: 'Memperbarui data obat',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ObatInput' } } },
        },
        responses: {
          200: { description: 'Obat berhasil diperbarui' },
          400: { description: 'Validasi gagal' },
          404: { description: 'Obat tidak ditemukan' },
        },
      },
      delete: {
        tags: ['Obat'],
        summary: 'Menghapus data obat',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Obat berhasil dihapus' },
          404: { description: 'Obat tidak ditemukan' },
        },
      },
    },
    '/api/obat/{id}/stok': {
      post: {
        tags: ['Mutasi Stok'],
        summary: 'Mencatat mutasi stok masuk atau keluar',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/MutasiStokInput' } },
          },
        },
        responses: {
          201: { description: 'Mutasi stok berhasil dicatat' },
          400: { description: 'Validasi gagal atau stok tidak mencukupi' },
          404: { description: 'Obat tidak ditemukan' },
        },
      },
    },
  },
};

export default swaggerSpec;
