const configuredApiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim();

const normalizeBaseUrl = (url: string) => url.replace(/\/$/, '');

const getCandidateApiBaseUrls = () => {
  const urls: string[] = [];

  if (configuredApiBaseUrl) {
    urls.push(configuredApiBaseUrl);
  }

  if (typeof window !== 'undefined') {
    urls.push(`${window.location.origin}/api`);

    if (window.location.hostname.startsWith('www.')) {
      const apexHost = window.location.hostname.replace(/^www\./, '');
      urls.push(`${window.location.protocol}//${apexHost}/api`);
    }
  } else {
    urls.push('http://127.0.0.1:3000/api');
  }

  if (!configuredApiBaseUrl) {
    urls.push('http://127.0.0.1:3000/api', 'http://localhost:3000/api');
  }

  return [...new Set(urls.map(normalizeBaseUrl))];
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('adminAuthToken');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

const parseResponseBody = async (res: Response) => {
  const text = await res.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const requestJson = async (path: string, options?: RequestInit) => {
  const apiBases = getCandidateApiBaseUrls();
  let lastError: Error | null = null;

  for (const baseUrl of apiBases) {
    const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

    try {
      const res = await fetch(url, options);
      const data = await parseResponseBody(res);

      if (!res.ok) {
        if (apiBases.length > 1 && res.status === 404 && baseUrl !== apiBases[apiBases.length - 1]) {
          lastError = new Error(`API route not found at ${url}`);
          continue;
        }

        const message =
          (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string' && data.message) ||
          `Request failed with status ${res.status}`;
        throw new Error(message);
      }

      if (data === null) {
        throw new Error(`Invalid JSON response from ${url}`);
      }

      return data;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Request failed');
    }
  }

  throw lastError || new Error('Request failed');
};

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: string;
  image: string;
  workingHoursStart: string;
  workingHoursEnd: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  date: string;
  timeSlot: string;
  treatmentType: string;
  status: string;
  notes?: string;
  createdAt: string;
}

export const api = {
  // Public
  async getDoctors(): Promise<Doctor[]> {
    return requestJson('/doctors');
  },

  async getAvailableSlots(date: string, doctorId: string): Promise<string[]> {
    const data = await requestJson(`/available-slots?date=${date}&doctorId=${doctorId}`);
    return data.availableSlots;
  },

  async bookAppointment(data: any) {
    return requestJson('/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  // Admin
  async login(credentials: any) {
    return requestJson('/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
  },

  async getAdminAppointments(): Promise<Appointment[]> {
    return requestJson('/admin/appointments', {
      headers: getAuthHeaders(),
    });
  },

  async getAppointments(): Promise<Appointment[]> {
    return this.getAdminAppointments();
  },

  async updateAppointmentStatus(id: string, status: string) {
    return requestJson(`/admin/appointments/${id}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
  },

  async getMedicalHistory(patientId: string) {
    return requestJson(`/admin/patients/${patientId}/medical-history`, {
      headers: getAuthHeaders(),
    });
  },

  async getPatientMedicalHistory(patientId: string) {
    return this.getMedicalHistory(patientId);
  },

  async addMedicalHistory(patientId: string, data: any) {
    return requestJson(`/admin/patients/${patientId}/medical-history`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
  },

  async getPatients() {
    return requestJson('/admin/patients', {
      headers: getAuthHeaders(),
    });
  },

  async getPatient(id: string) {
    return requestJson(`/admin/patients/${id}`, {
      headers: getAuthHeaders(),
    });
  },

  async getPatientById(id: string) {
    return this.getPatient(id);
  },

  async updatePatient(id: string, data: any) {
    return requestJson(`/admin/patients/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
  },

  async deletePatient(id: string) {
    return requestJson(`/admin/patients/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },

  async getDashboardStats() {
    return requestJson('/admin/dashboard-stats', {
      headers: getAuthHeaders(),
    });
  },

  async trackAppointment(id: string) {
    return requestJson(`/appointments/track/${id}`);
  },

  async getDentalChart(patientId: string) {
    return requestJson(`/patients/${patientId}/dental-chart`);
  },

  async updateDentalChart(patientId: string, chartData: any) {
    return requestJson(`/patients/${patientId}/dental-chart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(chartData),
    });
  },

  async getFullPatientHistory(patientId: string) {
    return requestJson(`/patients/${patientId}/full-history`, {
      headers: getAuthHeaders(),
    });
  },
};
