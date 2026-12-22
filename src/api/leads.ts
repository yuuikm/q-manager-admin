import { ADMIN_ENDPOINTS } from '@/constants/endpoints';

export type LeadType = 'request' | 'question';

export interface Lead {
  id: number;
  name: string | null;
  phone: string;
  email: string | null;
  question: string | null;
  type: LeadType;
  context: string | null;
  consent_at: string | null;
  source: string;
  status: 'new' | 'in_progress' | 'contacted' | 'closed';
  is_faq_added: boolean;
  faq_id: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  faq?: {
    id: number;
    question: string;
  } | null;
}

export interface LeadsFilterParams {
  type?: LeadType;
  status?: string;
  source?: string;
  search?: string;
  is_faq_added?: boolean | string;
  page?: number;
  per_page?: number;
}

export type LeadStatusCounts = Partial<Record<'all' | Lead['status'], number>>;

export interface LeadsPage {
  data: Lead[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  counts: Partial<Record<LeadType, LeadStatusCounts>>;
}

const getHeaders = () => {
  const token = localStorage.getItem('auth_token');
  return {
    'Authorization': token ? `Bearer ${token}` : '',
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
};

export const leadsAPI = {
  async getLeads(params: LeadsFilterParams = {}): Promise<LeadsPage> {
    const url = new URL(ADMIN_ENDPOINTS.LEADS);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') url.searchParams.append(key, String(value));
    });

    const response = await fetch(url.toString(), {
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Не удалось загрузить список лидов');
    }

    return response.json();
  },

  async getLead(id: number): Promise<Lead> {
    const response = await fetch(`${ADMIN_ENDPOINTS.LEADS}/${id}`, {
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Не удалось загрузить данные лида');
    }

    return response.json();
  },

  async updateStatus(id: number, status: string, notes?: string): Promise<Lead> {
    const response = await fetch(`${ADMIN_ENDPOINTS.LEADS}/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status, notes }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || 'Ошибка обновления статуса');
    }

    return response.json();
  },

  async convertFaq(
    id: number,
    data?: { faq_id?: number; answer?: string; parent_id?: number | null; sort_order?: number }
  ): Promise<{ lead: Lead; faq?: any }> {
    const response = await fetch(`${ADMIN_ENDPOINTS.LEADS}/${id}/convert-faq`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data || {}),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || 'Ошибка добавления в FAQ');
    }

    return response.json();
  },

  async deleteLead(id: number): Promise<void> {
    const response = await fetch(`${ADMIN_ENDPOINTS.LEADS}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || 'Ошибка удаления лида');
    }
  },
};
