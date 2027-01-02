import { clearSession, clearTvToken, getToken, getTvToken, roleFromPath, type Role } from "@/lib/session";

const base = (((import.meta as any).env.VITE_API_BASE_URL ?? "") as string).trim().replace(/\/$/, "") || "/api";

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

interface Options { method?: string; body?: unknown; role?: Role | null; token?: string }

const request = async (path: string, { method = "GET", body, role = roleFromPath(), token }: Options = {}) => {
  const auth = token ?? (role ? getToken(role) : "");
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your internet connection.", 0);
  }
  const data = await res.json().catch(() => null);
  if (res.ok) return data;
  if (res.status === 401 && auth && !token && role) {
    clearSession(role);
    if (roleFromPath() === role && !window.location.pathname.endsWith("/login")) window.location.assign(`/${role}/login`);
  }
  throw new ApiError(data?.message || "Something went wrong. Please try again.", res.status);
};

const list = async (path: string) => {
  const res = await request(path);
  return Array.isArray(res?.data) ? res.data : [];
};
const post = (path: string, body?: unknown) => request(path, { method: "POST", body: body ?? {} });
const patch = (path: string, body?: unknown) => request(path, { method: "PATCH", body: body ?? {} });
const remove = (path: string) => request(path, { method: "DELETE" });
const id = encodeURIComponent;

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

export interface Patient {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  age?: number;
  gender?: string;
  address?: string;
  bloodGroup?: string;
  status?: string;
  registeredDate?: string;
  isSentinel?: number;
}

export const api = {
  // Open to everyone
  getDoctors: (): Promise<Doctor[]> => request("/doctors"),
  getAvailableSlots: (date: string, doctorId: string): Promise<{ closed: string | null; slots: { time: string; isAvailable: boolean }[] }> =>
    request(`/available-slots?date=${id(date)}&doctorId=${id(doctorId)}`),
  trackAppointment: (code: string) => request(`/appointments/track/${id(code.trim())}`),
  sendContact: (data: any) => post("/contact", data),
  // Staff book for a patient; a logged-in patient books for themself; anyone else books as a guest.
  bookAppointment: (data: any) => {
    const role = roleFromPath();
    if (role && role !== "patient") return post("/admin/appointments", data);
    if (getToken("patient")) return request("/patient/appointments", { method: "POST", body: data, role: "patient" });
    return post("/appointments", data);
  },

  // Login
  login: (email: string, password: string, role: Role) => request("/login", { method: "POST", body: { email, password, role }, role: null }),
  registerAccount: (data: any) => request("/register", { method: "POST", body: data, role: null }),
  getDemoUsername: async (role: Role): Promise<string | null> => (await request(`/demo-login/${role}`, { role: null })).username,
  changePassword: (currentPassword: string, newPassword: string) => post("/change-password", { currentPassword, newPassword }),

  // Patient portal
  getMyRecord: () => request("/patient/me"),
  cancelMyAppointment: (code: string) => post(`/patient/appointments/${id(code)}/cancel`),

  // Appointments and queue
  getAppointments: (): Promise<Appointment[]> => list("/admin/appointments"),
  getAdminAppointments: (): Promise<Appointment[]> => list("/admin/appointments"),
  updateAppointmentStatus: (code: string, status: string) => patch(`/admin/appointments/${id(code)}/status`, { status }),
  rescheduleAppointment: (code: string, date: string, timeSlot: string) => patch(`/admin/appointments/${id(code)}/reschedule`, { date, timeSlot }),
  addWalkIn: (data: any) => post("/admin/walk-in", data),
  saveVitals: (code: string, data: any) => post(`/admin/appointments/${id(code)}/vitals`, data),
  getFollowUps: (): Promise<any[]> => list("/follow-ups"),
  closeFollowUp: (code: string) => post(`/follow-ups/${id(code)}/done`),

  // Reports and X-rays
  uploadFile: async (code: string, file: File, title: string, category: string) => {
    const role = roleFromPath();
    const res = await fetch(`${base}/admin/patients/${id(code)}/files`, {
      method: "POST", body: file,
      headers: { "Content-Type": "application/octet-stream", Authorization: `Bearer ${role ? getToken(role) : ""}`, "X-File-Title": encodeURIComponent(title), "X-File-Category": encodeURIComponent(category) },
    }).catch(() => { throw new ApiError("Could not reach the server. Check your internet connection.", 0); });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(data?.message || "The file could not be added", res.status);
    return data;
  },
  openFile: async (code: number): Promise<Blob> => {
    const role = roleFromPath();
    const res = await fetch(`${base}/files/${code}`, { headers: { Authorization: `Bearer ${role ? getToken(role) : ""}` } });
    if (!res.ok) throw new ApiError((await res.json().catch(() => null))?.message || "The file could not be opened", res.status);
    return res.blob();
  },
  deleteFile: (code: number) => remove(`/files/${code}`),

  callPatient: (code: string) => post(`/admin/appointments/${id(code)}/call`),
  getLiveQueue: (): Promise<any[]> => list("/staff/live-queue"),
  getStaffStats: () => request("/staff/dashboard-stats"),
  createTvToken: async (): Promise<string> => (await request("/tv/token", { method: "POST", body: {}, role: getToken("staff") ? "staff" : "admin" })).token,
  getTvQueue: async () => {
    try { return await request("/tv/queue", { token: getTvToken() }); }
    catch (err) { if (err instanceof ApiError && err.status === 401) clearTvToken(); throw err; }
  },

  // Patients
  getPatients: (): Promise<Patient[]> => list("/admin/patients"),
  getPatientById: async (code: string): Promise<Patient> => (await request(`/admin/patients/${id(code)}`)).data,
  registerPatient: (data: any) => post("/admin/patients", data),
  updatePatient: (code: string, data: any) => patch(`/admin/patients/${id(code)}`, data),
  deletePatient: (code: string) => remove(`/admin/patients/${id(code)}`),
  setPortalLogin: (code: string, username: string, password: string) => post(`/admin/patients/${id(code)}/portal-login`, { username, password }),
  getFullPatientHistory: (code: string) => request(`/admin/patients/${id(code)}/full-history`),
  getMedicalHistory: (code: string) => list(`/admin/patients/${id(code)}/medical-history`),
  addMedicalHistory: (code: string, data: any) => post(`/admin/patients/${id(code)}/medical-history`, data),
  updateMedicalHistory: (record: string, data: any) => patch(`/admin/medical-history/${id(record)}`, data),
  deleteMedicalHistory: (record: string) => remove(`/admin/medical-history/${id(record)}`),
  getDentalChart: (code: string) => request(`/admin/patients/${id(code)}/dental-chart`),
  updateDentalChart: (code: string, data: any) => post(`/admin/patients/${id(code)}/dental-chart`, data),

  // Doctor
  getDoctorStats: () => request("/doctor/dashboard-stats"),
  createPrescription: (data: any) => post("/doctor/prescription", data),

  // Pharmacy
  getMedicines: (): Promise<any[]> => list("/pharmacist/medicines"),
  addMedicine: (data: any) => post("/pharmacist/medicines", data),
  updateMedicine: (code: string, data: any) => patch(`/pharmacist/medicines/${id(code)}`, data),
  adjustStock: (code: string, change: number) => post(`/pharmacist/medicines/${id(code)}/stock`, { change }),
  deleteMedicine: (code: string) => remove(`/pharmacist/medicines/${id(code)}`),
  getAllPrescriptions: (): Promise<any[]> => list("/pharmacist/prescriptions"),
  updatePrescriptionStatus: (code: string, status: string) => patch(`/pharmacist/prescriptions/${id(code)}/status`, { status }),

  // Holidays and doctor leave
  getClosures: (): Promise<any[]> => list("/closures"),
  addClosure: (data: any) => post("/closures", data),
  removeClosure: (code: number) => remove(`/closures/${code}`),

  // Billing
  getInvoices: (): Promise<any[]> => list("/billing"),
  createInvoice: (data: any) => post("/billing", data),
  payInvoice: (code: string, method: string, amount?: string) => post(`/billing/${id(code)}/pay`, { method, amount }),
  getDayClosing: (date: string) => request(`/billing/day?date=${id(date)}`),
  getServices: (): Promise<any[]> => list("/services"),
  addService: (data: any) => post("/services", data),
  updateService: (code: number, data: any) => patch(`/services/${code}`, data),
  deleteService: (code: number) => remove(`/services/${code}`),
  canLoadDemoData: async (): Promise<boolean> => (await request("/admin/demo-data")).available,
  loadDemoData: (confirm: string) => post("/admin/demo-data", { confirm }),
  getActivity: (before?: number): Promise<any[]> => list(`/admin/activity${before ? `?before=${before}` : ""}`),
  refundInvoice: (code: string, reason: string) => post(`/billing/${id(code)}/refund`, { reason }),
  cancelInvoice: (code: string) => post(`/billing/${id(code)}/cancel`),

  // Admin
  getDashboardStats: () => request("/admin/dashboard-stats"),
  getAppointmentTrends: (): Promise<{ day: string; count: number }[]> => list("/admin/appointment-trends"),
  getLowStockMedicines: (): Promise<any[]> => list("/admin/low-stock"),
  getReports: () => request("/admin/reports"),
  getAdminDoctors: (): Promise<any[]> => list("/admin/doctors"),
  addDoctor: (data: any) => post("/admin/doctors", data),
  updateDoctor: (code: string, data: any) => patch(`/admin/doctors/${id(code)}`, data),
  deleteDoctor: (code: string) => remove(`/admin/doctors/${id(code)}`),
  getCredentials: (): Promise<any[]> => list("/admin/credentials"),
  getUsersForCredentials: (): Promise<any[]> => list("/admin/credentials/users"),
  upsertCredentials: (data: any) => post("/admin/credentials", data),
  deleteCredentials: (code: number) => remove(`/admin/credentials/${code}`),
  getSettings: async () => (await request("/admin/settings")).data,
  saveSettings: async (data: any) => (await request("/admin/settings", { method: "PUT", body: data })).data,
  getMessages: (): Promise<any[]> => list("/messages"),
  markMessage: (code: number, isHandled: boolean) => patch(`/messages/${code}`, { isHandled }),

  // Notifications (always your own)
  getNotifications: (): Promise<any[]> => list("/notifications"),
  sendMessage: (data: any) => post("/notifications", data),
  markNotificationRead: (code: string | number) => patch(`/notifications/${code}/read`),
  markAllNotificationsRead: () => patch("/notifications/read-all"),
  clearNotifications: () => patch("/notifications/clear-all"),
};
