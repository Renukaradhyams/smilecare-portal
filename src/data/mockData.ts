// Mock data store for the clinic management system

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  registeredDate: string;
  bloodGroup: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: string;
  availability: string;
  image: string;
  workingHours: { start: string; end: string };
  breakTime: { start: string; end: string };
  slotDuration: number; // minutes
  blockedDays: string[];
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  date: string;
  timeSlot: string;
  treatmentType: string;
  status: "scheduled" | "completed" | "cancelled" | "rescheduled";
  notes?: string;
  createdAt: string;
}

export const mockPatients: Patient[] = [
  { id: "p1", name: "Rahul Mehta", email: "rahul@example.com", phone: "+91 98765 11111", age: 32, gender: "Male", registeredDate: "2025-11-10", bloodGroup: "O+" },
  { id: "p2", name: "Sneha Patel", email: "sneha@example.com", phone: "+91 98765 22222", age: 28, gender: "Female", registeredDate: "2025-12-05", bloodGroup: "A+" },
  { id: "p3", name: "Amit Singh", email: "amit@example.com", phone: "+91 98765 33333", age: 45, gender: "Male", registeredDate: "2026-01-15", bloodGroup: "B+" },
  { id: "p4", name: "Priya Verma", email: "priya@example.com", phone: "+91 98765 44444", age: 35, gender: "Female", registeredDate: "2026-02-20", bloodGroup: "AB+" },
  { id: "p5", name: "Kiran Joshi", email: "kiran@example.com", phone: "+91 98765 55555", age: 50, gender: "Male", registeredDate: "2026-03-01", bloodGroup: "O-" },
];

export const mockDoctors: Doctor[] = [
  {
    id: "d1", name: "Dr. Priya Sharma", specialization: "Orthodontist", qualification: "BDS, MDS (Orthodontics)",
    experience: "15+ Years", availability: "Mon-Sat",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
    workingHours: { start: "09:00", end: "17:00" }, breakTime: { start: "13:00", end: "14:00" },
    slotDuration: 30, blockedDays: ["2026-03-15"],
  },
  {
    id: "d2", name: "Dr. Rajesh Kumar", specialization: "Endodontist", qualification: "BDS, MDS (Endodontics)",
    experience: "12+ Years", availability: "Mon-Fri",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
    workingHours: { start: "10:00", end: "18:00" }, breakTime: { start: "13:00", end: "14:00" },
    slotDuration: 30, blockedDays: [],
  },
  {
    id: "d3", name: "Dr. Anita Desai", specialization: "Implantologist", qualification: "BDS, MDS, FICOI",
    experience: "10+ Years", availability: "Tue-Sat",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=500&fit=crop",
    workingHours: { start: "09:30", end: "17:30" }, breakTime: { start: "12:30", end: "13:30" },
    slotDuration: 30, blockedDays: [],
  },
];

export const mockAppointments: Appointment[] = [
  {
    id: "a1", patientId: "p1", patientName: "Rahul Mehta", patientPhone: "+91 98765 11111", patientEmail: "rahul@example.com",
    doctorId: "d1", doctorName: "Dr. Priya Sharma", date: "2026-03-12", timeSlot: "09:30 AM",
    treatmentType: "Braces Consultation", status: "scheduled", createdAt: "2026-03-10",
  },
  {
    id: "a2", patientId: "p2", patientName: "Sneha Patel", patientPhone: "+91 98765 22222", patientEmail: "sneha@example.com",
    doctorId: "d2", doctorName: "Dr. Rajesh Kumar", date: "2026-03-12", timeSlot: "10:30 AM",
    treatmentType: "Root Canal", status: "scheduled", createdAt: "2026-03-09",
  },
  {
    id: "a3", patientId: "p3", patientName: "Amit Singh", patientPhone: "+91 98765 33333", patientEmail: "amit@example.com",
    doctorId: "d3", doctorName: "Dr. Anita Desai", date: "2026-03-12", timeSlot: "11:00 AM",
    treatmentType: "Dental Implant", status: "completed", notes: "Implant placed successfully. Follow-up in 2 weeks.", createdAt: "2026-03-08",
  },
  {
    id: "a4", patientId: "p4", patientName: "Priya Verma", patientPhone: "+91 98765 44444", patientEmail: "priya@example.com",
    doctorId: "d1", doctorName: "Dr. Priya Sharma", date: "2026-03-13", timeSlot: "02:00 PM",
    treatmentType: "Teeth Whitening", status: "scheduled", createdAt: "2026-03-11",
  },
  {
    id: "a5", patientId: "p5", patientName: "Kiran Joshi", patientPhone: "+91 98765 55555", patientEmail: "kiran@example.com",
    doctorId: "d2", doctorName: "Dr. Rajesh Kumar", date: "2026-03-11", timeSlot: "03:00 PM",
    treatmentType: "General Checkup", status: "cancelled", createdAt: "2026-03-07",
  },
  {
    id: "a6", patientId: "p1", patientName: "Rahul Mehta", patientPhone: "+91 98765 11111", patientEmail: "rahul@example.com",
    doctorId: "d1", doctorName: "Dr. Priya Sharma", date: "2026-03-14", timeSlot: "10:00 AM",
    treatmentType: "Braces Adjustment", status: "scheduled", createdAt: "2026-03-12",
  },
];

export const treatmentTypes = [
  "General Checkup",
  "Root Canal",
  "Dental Implant",
  "Braces Consultation",
  "Braces Adjustment",
  "Teeth Whitening",
  "Teeth Cleaning",
  "Cavity Filling",
  "Tooth Extraction",
  "Crown & Bridge",
  "Cosmetic Dentistry",
  "Pediatric Dentistry",
];

export const allTimeSlots = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
  "04:00 PM", "04:30 PM", "05:00 PM",
];

export function getAvailableSlots(date: string, doctorId?: string): string[] {
  const booked = mockAppointments
    .filter((a) => a.date === date && a.status !== "cancelled" && (!doctorId || a.doctorId === doctorId))
    .map((a) => a.timeSlot);
  return allTimeSlots.filter((slot) => !booked.includes(slot));
}
