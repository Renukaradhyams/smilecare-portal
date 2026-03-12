import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, Clock } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { mockPatients, mockAppointments, mockDoctors, treatmentTypes } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

export default function StaffAppointmentScheduler() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 12));
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; time: string } | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [selectedPatient, setSelectedPatient] = useState("");
  const [appointmentType, setAppointmentType] = useState("");

  useEffect(() => { if (!localStorage.getItem("staffAuth")) navigate("/staff/login"); }, [navigate]);

  const getWeekDates = () => {
    const dates = [];
    const start = new Date(currentDate);
    start.setDate(currentDate.getDate() - currentDate.getDay());
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const weekDates = getWeekDates();
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const formatDate = (d: Date) => d.toISOString().split("T")[0];
  const isToday = (d: Date) => formatDate(d) === "2026-03-12";

  const getAptsForSlot = (date: Date, time: string) => {
    const dateStr = formatDate(date);
    return mockAppointments.filter((a) => a.date === dateStr && a.time === time);
  };

  const handleSlotClick = (date: Date, time: string) => {
    setSelectedSlot({ date: formatDate(date), time });
    setShowModal(true);
  };

  const handleBook = () => {
    if (!selectedPatient || !selectedDoctor || !appointmentType || !selectedSlot) return;
    const patient = mockPatients.find((p) => p.id === selectedPatient);
    const doctor = mockDoctors.find((d) => d.id === selectedDoctor);
    toast({ title: "Appointment Booked", description: `${patient?.name} with ${doctor?.name} at ${selectedSlot.time}` });
    setShowModal(false);
    setSelectedSlot(null);
    setSelectedPatient("");
    setSelectedDoctor("");
    setAppointmentType("");
  };

  return (
    <StaffLayout title="Appointment Scheduler" subtitle="Manage and book appointments">
      <div className="bg-card rounded-2xl border p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() - 7); setCurrentDate(d); }}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <h3 className="text-lg font-bold text-foreground">{weekDates[0].toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3>
            <Button variant="ghost" size="sm" onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() + 7); setCurrentDate(d); }}>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
          <Button onClick={() => setShowModal(true)} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
            <Plus className="w-4 h-4 mr-1" /> New Appointment
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border p-4 overflow-x-auto">
        <div className="min-w-[800px]">
          <div className="grid grid-cols-8 gap-2 mb-4">
            <div className="text-sm font-medium text-muted-foreground py-2">Time</div>
            {weekDates.map((date, i) => (
              <div key={i} className={`text-center py-2 rounded-xl ${isToday(date) ? "bg-primary/10" : ""}`}>
                <p className="text-xs text-muted-foreground">{weekDays[date.getDay()]}</p>
                <p className={`text-lg font-bold ${isToday(date) ? "text-primary" : "text-foreground"}`}>{date.getDate()}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {timeSlots.map((time) => (
              <div key={time} className="grid grid-cols-8 gap-2">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="w-3 h-3 mr-2" />{time}
                </div>
                {weekDates.map((date, i) => {
                  const apts = getAptsForSlot(date, time);
                  return (
                    <div key={i} onClick={() => handleSlotClick(date, time)} className={`min-h-16 p-2 rounded-xl border transition-all cursor-pointer ${
                      apts.length > 0 ? "border-primary/30 bg-primary/5" : "border-border hover:border-primary/30 hover:bg-muted/50"
                    }`}>
                      {apts.map((apt) => (
                        <div key={apt.id} className="text-xs p-1.5 rounded bg-primary/10 mb-1">
                          <p className="font-medium text-foreground truncate">{apt.patientName}</p>
                          <p className="text-muted-foreground truncate">{apt.treatmentType}</p>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Book Appointment</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {selectedSlot && (
              <div className="p-3 rounded-xl bg-muted/50 flex items-center gap-3">
                <Clock className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">{selectedSlot.time}</p>
                  <p className="text-sm text-muted-foreground">{selectedSlot.date}</p>
                </div>
              </div>
            )}
            <div>
              <Label>Select Patient</Label>
              <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)}
                className="w-full border rounded-xl px-4 py-3 mt-1 bg-background text-foreground text-sm">
                <option value="">Choose a patient...</option>
                {mockPatients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <Label>Select Doctor</Label>
              <select value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)}
                className="w-full border rounded-xl px-4 py-3 mt-1 bg-background text-foreground text-sm">
                <option value="">Choose a doctor...</option>
                {mockDoctors.map((d) => <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>)}
              </select>
            </div>
            <div>
              <Label>Appointment Type</Label>
              <select value={appointmentType} onChange={(e) => setAppointmentType(e.target.value)}
                className="w-full border rounded-xl px-4 py-3 mt-1 bg-background text-foreground text-sm">
                <option value="">Select type...</option>
                {treatmentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleBook} className="bg-gradient-to-r from-primary to-accent border-0">Book Appointment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </StaffLayout>
  );
}
