import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, Clock, Lock, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
  const [bookedSlots, setBookedSlots] = useState<Array<{ date: string; time: string; patientName: string; treatmentType: string }>>([]);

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
    const fromMock = mockAppointments.filter((a) => a.date === dateStr && a.time === time && a.status !== "cancelled");
    const fromBooked = bookedSlots.filter((b) => b.date === dateStr && b.time === time);
    return { mock: fromMock, booked: fromBooked, isBooked: fromMock.length > 0 || fromBooked.length > 0 };
  };

  const handleSlotClick = (date: Date, time: string) => {
    const { isBooked } = getAptsForSlot(date, time);
    if (isBooked) {
      toast({ title: "Slot Unavailable", description: "This slot is already booked.", variant: "destructive" });
      return;
    }
    setSelectedSlot({ date: formatDate(date), time });
    setShowModal(true);
  };

  const handleBook = () => {
    if (!selectedPatient || !selectedDoctor || !appointmentType || !selectedSlot) return;
    const patient = mockPatients.find((p) => p.id === selectedPatient);
    const doctor = mockDoctors.find((d) => d.id === selectedDoctor);

    setBookedSlots((prev) => [...prev, {
      date: selectedSlot.date, time: selectedSlot.time,
      patientName: patient?.name || "", treatmentType: appointmentType,
    }]);

    toast({ title: "✅ Appointment Booked", description: `${patient?.name} with ${doctor?.name} at ${selectedSlot.time}` });
    setShowModal(false);
    setSelectedSlot(null);
    setSelectedPatient("");
    setSelectedDoctor("");
    setAppointmentType("");
  };

  return (
    <StaffLayout title="Appointment Scheduler" subtitle="Manage and book appointments">
      {/* Week navigation */}
      <div className="bg-card rounded-2xl border p-4 mb-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9" onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() - 7); setCurrentDate(d); }}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h3 className="text-sm font-bold text-foreground">{weekDates[0].toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3>
            <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9" onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() + 7); setCurrentDate(d); }}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <Button onClick={() => { setSelectedSlot(null); setShowModal(true); }}
            className="rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground border-0 h-9 text-sm shadow-sm">
            <Plus className="w-4 h-4 mr-1" /> New Appointment
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border p-4 overflow-x-auto shadow-sm">
        <div className="min-w-[800px]">
          <div className="grid grid-cols-8 gap-1.5 mb-3">
            <div className="text-[11px] font-medium text-muted-foreground py-2 text-center">Time</div>
            {weekDates.map((date, i) => (
              <div key={i} className={`text-center py-2 rounded-xl transition-colors ${isToday(date) ? "bg-primary/10" : ""}`}>
                <p className="text-[10px] text-muted-foreground uppercase">{weekDays[date.getDay()]}</p>
                <p className={`text-sm font-bold ${isToday(date) ? "text-primary" : "text-foreground"}`}>{date.getDate()}</p>
              </div>
            ))}
          </div>

          <div className="space-y-1">
            {timeSlots.map((time) => (
              <div key={time} className="grid grid-cols-8 gap-1.5">
                <div className="flex items-center justify-center text-[11px] text-muted-foreground font-medium">
                  {time}
                </div>
                {weekDates.map((date, i) => {
                  const { mock, booked, isBooked } = getAptsForSlot(date, time);
                  return (
                    <div key={i} onClick={() => handleSlotClick(date, time)}
                      className={`min-h-[52px] p-1.5 rounded-lg border transition-all text-[10px] ${
                        isBooked
                          ? "border-destructive/15 bg-destructive/5 cursor-not-allowed"
                          : "border-border/50 hover:border-primary/40 hover:bg-primary/5 cursor-pointer"
                      }`}>
                      {mock.map((apt) => (
                        <div key={apt.id} className="p-1 rounded bg-primary/10 mb-0.5">
                          <p className="font-medium text-foreground truncate">{apt.patientName}</p>
                          <p className="text-muted-foreground truncate">{apt.treatmentType}</p>
                        </div>
                      ))}
                      {booked.map((b, bi) => (
                        <div key={`b-${bi}`} className="p-1 rounded bg-success/10 mb-0.5">
                          <p className="font-medium text-foreground truncate">{b.patientName}</p>
                          <p className="text-muted-foreground truncate">{b.treatmentType}</p>
                        </div>
                      ))}
                      {isBooked && mock.length === 0 && booked.length === 0 && (
                        <div className="flex items-center gap-1 text-destructive p-1">
                          <Lock className="w-3 h-3" /> Booked
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Booking Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/20 backdrop-blur-md z-50" onClick={() => setShowModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-card rounded-2xl shadow-xl border w-full max-w-md p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-foreground">Book Appointment</h2>
                  <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  {selectedSlot && (
                    <div className="p-3 rounded-xl bg-primary/5 border border-primary/15 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Clock className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{selectedSlot.time}</p>
                        <p className="text-xs text-muted-foreground">{selectedSlot.date}</p>
                      </div>
                    </div>
                  )}

                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Select Patient</Label>
                    <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)}
                      className="w-full rounded-xl bg-muted/50 border border-border px-3 h-10 mt-1.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                      <option value="">Choose a patient...</option>
                      {mockPatients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Select Doctor</Label>
                    <select value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)}
                      className="w-full rounded-xl bg-muted/50 border border-border px-3 h-10 mt-1.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                      <option value="">Choose a doctor...</option>
                      {mockDoctors.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>)}
                    </select>
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Appointment Type</Label>
                    <select value={appointmentType} onChange={(e) => setAppointmentType(e.target.value)}
                      className="w-full rounded-xl bg-muted/50 border border-border px-3 h-10 mt-1.5 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                      <option value="">Select type...</option>
                      {treatmentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1 rounded-xl h-10">
                    Cancel
                  </Button>
                  <Button onClick={handleBook} disabled={!selectedPatient || !selectedDoctor || !appointmentType}
                    className="flex-1 rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground border-0 h-10 shadow-sm">
                    Book Appointment
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </StaffLayout>
  );
}
