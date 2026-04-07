const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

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

const getAuthHeaders = () => {
  const token = localStorage.getItem('adminAuthToken');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

export const api = {
  // Public
  async getDoctors(): Promise<Doctor[]> {
    const res = await fetch(`${API_BASE_URL}/doctors`);
    return res.json();
  },

  async getAvailableSlots(date: string, doctorId: string): Promise<string[]> {
    const res = await fetch(`${API_BASE_URL}/available-slots?date=${date}&doctorId=${doctorId}`);
    const data = await res.json();
    return data.availableSlots;
  },

  async bookAppointment(data: any) {
    const res = await fetch(`${API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Booking failed');
    return result;
  },

  // Admin
  async login(credentials: any) {
    const res = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Login failed');
    return result;
  },

  async getAdminAppointments(): Promise<Appointment[]> {
    const res = await fetch(`${API_BASE_URL}/admin/appointments`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch appointments');
    return res.json();
  },

  async getAppointments(): Promise<Appointment[]> {
    return this.getAdminAppointments();
  },

  async updateAppointmentStatus(id: string, status: string) {
    const res = await fetch(`${API_BASE_URL}/admin/appointments/${id}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update status');
    return res.json();
  },

  async getMedicalHistory(patientId: string) {
    const res = await fetch(`${API_BASE_URL}/admin/patients/${patientId}/medical-history`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch medical history');
    return res.json();
  },

  async getPatientMedicalHistory(patientId: string) {
    return this.getMedicalHistory(patientId);
  },

  async addMedicalHistory(patientId: string, data: any) {
    const res = await fetch(`${API_BASE_URL}/admin/patients/${patientId}/medical-history`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to add medical history');
    return res.json();
  },

  async getPatients() {
    const res = await fetch(`${API_BASE_URL}/admin/patients`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch patients');
    return res.json();
  },

  async getPatient(id: string) {
    const res = await fetch(`${API_BASE_URL}/admin/patients/${id}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch patient');
    return res.json();
  },

  async getPatientById(id: string) {
    return this.getPatient(id);
  },

  async updatePatient(id: string, data: any) {
    const res = await fetch(`${API_BASE_URL}/admin/patients/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update patient');
    return res.json();
  },

  async deletePatient(id: string) {
    const res = await fetch(`${API_BASE_URL}/admin/patients/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete patient');
    return res.json();
  },

  async getDashboardStats() {
    const res = await fetch(`${API_BASE_URL}/admin/dashboard-stats`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch dashboard stats');
    return res.json();
  },

  async trackAppointment(id: string) {
    const res = await fetch(`${API_BASE_URL}/appointments/track/${id}`);
    if (!res.ok) throw { status: res.status, message: 'Appointment not found' };
    return res.json();
  },

  async getDentalChart(patientId: string) {
    const res = await fetch(`${API_BASE_URL}/patients/${patientId}/dental-chart`);
    if (!res.ok) throw new Error('Failed to fetch dental chart');
    return res.json();
  },

  async updateDentalChart(patientId: string, chartData: any) {
    const res = await fetch(`${API_BASE_URL}/patients/${patientId}/dental-chart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(chartData),
    });
    if (!res.ok) throw new Error('Failed to update dental chart');
    return res.json();
  },

  async getFullPatientHistory(patientId: string) {
    const res = await fetch(`${API_BASE_URL}/patients/${patientId}/full-history`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch full patient history');
    return res.json();
  },
};
