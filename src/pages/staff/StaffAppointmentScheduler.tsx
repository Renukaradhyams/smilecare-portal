import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, Clock, Lock, X, GripVertical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { mockPatients, mockAppointments, mockDoctors, treatmentTypes } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { useToast } from "@/hooks/use-toast";

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

interface BookedSlot {
  id: string;
  date: string;
  time: string;
  patientName: string;
  treatmentType: string;
  doctorName: string;
  status: string;
}

export default function StaffAppointmentScheduler() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 12));
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; time: string } | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [selectedPatient, setSelectedPatient] = useState("");
  const [appointmentType, setAppointmentType] = useState("");
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [dragItem, setDragItem] = useState<{ id: string; source: string } | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const slotCounter = useRef(0);

  useEffect(() => { if (!localStorage.getItem("staffAuth")) navigate("/staff/login"); }, [navigate]);

  const getWeekDates = () => {
    const dates: Date[] = [];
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
      toast({ title: "🔒 Slot Unavailable", description: "This time slot is already booked by another patient.", variant: "destructive" });
      return;
    }
    setSelectedSlot({ date: formatDate(date), time });
    setShowModal(true);
  };

  const handleBook = () => {
    if (!selectedPatient || !selectedDoctor || !appointmentType || !selectedSlot) return;
    const patient = mockPatients.find((p) => p.id === selectedPatient);
    const doctor = mockDoctors.find((d) => d.id === selectedDoctor);
    slotCounter.current += 1;

    setBookedSlots((prev) => [...prev, {
      id: `booked-${slotCounter.current}`,
      date: selectedSlot.date, time: selectedSlot.time,
      patientName: patient?.name || "", treatmentType: appointmentType,
      doctorName: doctor?.name || "", status: "Scheduled",
    }]);

    toast({ title: "✅ Appointment Booked", description: `${patient?.name} with ${doctor?.name} at ${selectedSlot.time}` });
    setShowModal(false);
    setSelectedSlot(null);
    setSelectedPatient("");
    setSelectedDoctor("");
    setAppointmentType("");
  };

  // Drag and drop handlers
  const handleDragStart = useCallback((id: string, sourceKey: string) => {
    setDragItem({ id, source: sourceKey });
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, slotKey: string) => {
    e.preventDefault();
    setDragOver(slotKey);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, targetDate: string, targetTime: string) => {
    e.preventDefault();
    setDragOver(null);
    if (!dragItem) return;

    const targetKey = `${targetDate}-${targetTime}`;
    if (dragItem.source === targetKey) return;

    // Check target is free
    const targetMock = mockAppointments.filter((a) => a.date === targetDate && a.time === targetTime && a.status !== "cancelled");
    const targetBooked = bookedSlots.filter((b) => b.date === targetDate && b.time === targetTime);
    if (targetMock.length > 0 || targetBooked.length > 0) {
      toast({ title: "🔒 Cannot Reschedule", description: "Target slot is already booked.", variant: "destructive" });
      setDragItem(null);
      return;
    }

    // Move the booked slot
    setBookedSlots((prev) => prev.map((b) =>
      b.id === dragItem.id ? { ...b, date: targetDate, time: targetTime, status: "Scheduled" } : b
    ));

    toast({ title: "📅 Rescheduled", description: `Appointment moved to ${targetTime} on ${targetDate}` });
    setDragItem(null);
  }, [dragItem, bookedSlots, toast]);

  const handleDragEnd = useCallback(() => {
    setDragItem(null);
    setDragOver(null);
  }, []);

  // Color legend
  const colorLegend = [
    { label: "Consultation", color: "bg-blue-500" },
    { label: "Root Canal", color: "bg-purple-500" },
    { label: "Cleaning", color: "bg-emerald-500" },
    { label: "Implant", color: "bg-orange-500" },
    { label: "Braces", color: "bg-teal-500" },
  ];

  return (
    <StaffLayout title="Appointment Scheduler" subtitle="Manage and book appointments">
      {/* Week navigation + legend */}
      <div className="bg-card rounded-2xl border p-4 mb-4 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9" onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() - 7); setCurrentDate(d); }}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h3 className="text-sm font-bold text-foreground">{weekDates[0].toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3>
            <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9" onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() + 7); setCurrentDate(d); }}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              {colorLegend.map((item) => (
                <div key={item.label} className="flex items-center gap-1.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                  <span className="text-[10px] text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>
            <Button onClick={() => { setSelectedSlot(null); setShowModal(true); }}
              className="rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground border-0 h-9 text-sm shadow-sm">
              <Plus className="w-4 h-4 mr-1" /> New Appointment
            </Button>
          </div>
        </div>
      </div>

      {/* Drag hint */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-[11px] text-muted-foreground">Drag appointments to reschedule • Click empty slots to book</span>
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
                  const dateStr = formatDate(date);
                  const slotKey = `${dateStr}-${time}`;
                  const isDragTarget = dragOver === slotKey;

                  return (
                    <div
                      key={i}
                      onClick={() => handleSlotClick(date, time)}
                      onDragOver={(e) => handleDragOver(e, slotKey)}
                      onDragLeave={() => setDragOver(null)}
                      onDrop={(e) => handleDrop(e, dateStr, time)}
                      className={`min-h-[56px] p-1.5 rounded-lg border transition-all text-[10px] ${
                        isDragTarget && !isBooked
                          ? "border-primary border-dashed bg-primary/10 scale-[1.02]"
                          : isBooked
                          ? "border-destructive/15 bg-destructive/5 cursor-not-allowed"
                          : "border-border/50 hover:border-primary/40 hover:bg-primary/5 cursor-pointer"
                      }`}
                    >
                      {/* Mock appointments (non-draggable) */}
                      {mock.map((apt) => {
                        const color = getColorForTreatment(apt.treatmentType);
                        const status = getStatusColor(apt.status);
                        return (
                          <div key={apt.id} className={`p-1.5 rounded-md ${color.bg} ${color.border} border mb-0.5 relative`}>
                            <div className="flex items-center gap-1 mb-0.5">
                              <div className={`w-1.5 h-1.5 rounded-full ${color.dot} flex-shrink-0`} />
                              <p className={`font-semibold ${color.text} truncate leading-tight`}>{apt.patientName}</p>
                            </div>
                            <p className="text-muted-foreground truncate leading-tight">{apt.treatmentType}</p>
                            <div className={`mt-0.5 inline-flex items-center gap-1 px-1 py-0 rounded text-[8px] font-medium ${status.bg} ${status.text}`}>
                              <div className={`w-1 h-1 rounded-full ${status.dot}`} />
                              {apt.status}
                            </div>
                          </div>
                        );
                      })}

                      {/* Booked appointments (draggable) */}
                      {booked.map((b) => {
                        const color = getColorForTreatment(b.treatmentType);
                        const status = getStatusColor(b.status);
                        return (
                          <div
                            key={b.id}
                            draggable
                            onDragStart={() => handleDragStart(b.id, slotKey)}
                            onDragEnd={handleDragEnd}
                            className={`p-1.5 rounded-md ${color.bg} ${color.border} border mb-0.5 cursor-grab active:cursor-grabbing relative group`}
                          >
                            <div className="absolute -left-0.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-60 transition-opacity">
                              <GripVertical className="w-3 h-3 text-muted-foreground" />
                            </div>
                            <div className="flex items-center gap-1 mb-0.5">
                              <div className={`w-1.5 h-1.5 rounded-full ${color.dot} flex-shrink-0`} />
                              <p className={`font-semibold ${color.text} truncate leading-tight`}>{b.patientName}</p>
                            </div>
                            <p className="text-muted-foreground truncate leading-tight">{b.treatmentType}</p>
                            <div className={`mt-0.5 inline-flex items-center gap-1 px-1 py-0 rounded text-[8px] font-medium ${status.bg} ${status.text}`}>
                              <div className={`w-1 h-1 rounded-full ${status.dot}`} />
                              {b.status}
                            </div>
                          </div>
                        );
                      })}

                      {/* Locked indicator for slots with no visible items */}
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
                      {treatmentTypes.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    {appointmentType && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getColorForTreatment(appointmentType).dot}`} />
                        <span className={`text-xs font-medium ${getColorForTreatment(appointmentType).text}`}>{appointmentType}</span>
                      </div>
                    )}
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
