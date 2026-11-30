import type {
  AdjustStokPayload,
  FilterOptions,
  Obat,
  ObatFormPayload,
  ObatListParams,
  ObatSummary,
  PaginatedResponse,
  RiwayatStok,
} from '../types/obat';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errors?: Record<string, string>;

  constructor(message: string, status: number, errors?: Record<string, string>) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
      ...init,
    });
  } catch {
    throw new ApiClientError(
      'Tidak dapat terhubung ke server API. Pastikan layanan backend berjalan.',
      0
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await response.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON response fallback
  }

  if (!response.ok) {
    throw new ApiClientError(
      (typeof body.message === 'string' && body.message) ||
        `Permintaan gagal dengan status ${response.status}.`,
      response.status,
      body.errors as Record<string, string> | undefined
    );
  }

  return body as T;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      sp.set(key, String(value));
    }
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export const obatApi = {
  list(params: ObatListParams): Promise<PaginatedResponse<Obat>> {
    const qs = buildQuery({
      search: params.search,
      page: params.page,
      limit: params.limit,
      bentuk_sediaan: params.bentuk_sediaan,
      rute: params.rute,
      kategori_terapi: params.kategori_terapi,
      status_stok: params.status_stok,
      sort_by: params.sort_by,
      sort_dir: params.sort_dir,
    });
    return request<PaginatedResponse<Obat>>(`/obat${qs}`);
  },

  async summary(): Promise<ObatSummary> {
    const res = await request<{ status: 'success'; data: ObatSummary }>('/obat/summary');
    return res.data;
  },

  async options(): Promise<FilterOptions> {
    const res = await request<{ status: 'success'; data: FilterOptions }>('/obat/options');
    return res.data;
  },

  async detail(id: number): Promise<Obat> {
    const res = await request<{ status: 'success'; data: Obat }>(`/obat/${id}`);
    return res.data;
  },

  async create(payload: ObatFormPayload): Promise<Obat> {
    const res = await request<{ status: 'success'; data: Obat }>('/obat', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async update(id: number, payload: Partial<ObatFormPayload>): Promise<Obat> {
    const res = await request<{ status: 'success'; data: Obat }>(`/obat/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async remove(id: number): Promise<{ message: string }> {
    return request<{ status: 'success'; message: string }>(`/obat/${id}`, {
      method: 'DELETE',
    });
  },

  async adjustStok(
    id: number,
    payload: AdjustStokPayload
  ): Promise<{ obat: Obat; riwayat: RiwayatStok }> {
    const res = await request<{
      status: 'success';
      data: { obat: Obat; riwayat: RiwayatStok };
    }>(`/obat/${id}/stok`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateBatch(
    obatId: number,
    batchId: number,
    payload: { stok?: number; tanggal_kedaluwarsa?: string | null }
  ): Promise<{ obat: Obat }> {
    const res = await request<{ status: 'success'; data: { obat: Obat } }>(
      `/obat/${obatId}/batches/${batchId}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },

  async deleteBatch(obatId: number, batchId: number): Promise<{ message: string }> {
    return request<{ status: 'success'; message: string }>(
      `/obat/${obatId}/batches/${batchId}`,
      {
        method: 'DELETE',
      }
    );
  },

  listRiwayat(params: {
    page?: number;
    limit?: number;
    tipe?: string;
    obat_id?: number;
  }): Promise<PaginatedResponse<RiwayatStok>> {
    const qs = buildQuery({
      page: params.page,
      limit: params.limit,
      tipe: params.tipe,
      obat_id: params.obat_id,
    });
    return request<PaginatedResponse<RiwayatStok>>(`/obat/riwayat${qs}`);
  },
};
