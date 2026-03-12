import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, Clock, Lock } from "lucide-react";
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
      toast({ title: "Slot Unavailable", description: "This slot is already booked. Please choose another time.", variant: "destructive" });
      return;
    }
    setSelectedSlot({ date: formatDate(date), time });
    setShowModal(true);
  };

  const handleBook = () => {
    if (!selectedPatient || !selectedDoctor || !appointmentType || !selectedSlot) return;
    const patient = mockPatients.find((p) => p.id === selectedPatient);
    const doctor = mockDoctors.find((d) => d.id === selectedDoctor);
    
    // Lock the slot
    setBookedSlots((prev) => [...prev, {
      date: selectedSlot.date,
      time: selectedSlot.time,
      patientName: patient?.name || "",
      treatmentType: appointmentType,
    }]);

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
            <Button variant="ghost" size="sm" className="rounded-xl" onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() - 7); setCurrentDate(d); }}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <h3 className="text-lg font-bold text-foreground">{weekDates[0].toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3>
            <Button variant="ghost" size="sm" className="rounded-xl" onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate() + 7); setCurrentDate(d); }}>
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
                  const { mock, booked, isBooked } = getAptsForSlot(date, time);
                  return (
                    <div key={i} onClick={() => handleSlotClick(date, time)} className={`min-h-16 p-2 rounded-xl border transition-all ${
                      isBooked
                        ? "border-destructive/20 bg-destructive/5 cursor-not-allowed"
                        : "border-border hover:border-primary/30 hover:bg-muted/50 cursor-pointer"
                    }`}>
                      {mock.map((apt) => (
                        <div key={apt.id} className="text-xs p-1.5 rounded bg-primary/10 mb-1">
                          <p className="font-medium text-foreground truncate">{apt.patientName}</p>
                          <p className="text-muted-foreground truncate">{apt.treatmentType}</p>
                        </div>
                      ))}
                      {booked.map((b, bi) => (
                        <div key={`b-${bi}`} className="text-xs p-1.5 rounded bg-primary/10 mb-1">
                          <p className="font-medium text-foreground truncate">{b.patientName}</p>
                          <p className="text-muted-foreground truncate">{b.treatmentType}</p>
                        </div>
                      ))}
                      {isBooked && mock.length === 0 && booked.length === 0 && (
                        <div className="flex items-center gap-1 text-xs text-destructive">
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
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle className="text-xl">Book Appointment</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {selectedSlot && (
              <div className="p-4 rounded-xl bg-muted/50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{selectedSlot.time}</p>
                  <p className="text-sm text-muted-foreground">{selectedSlot.date}</p>
                </div>
              </div>
            )}
            <div>
              <Label className="text-sm font-medium">Select Patient</Label>
              <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)}
                className="w-full rounded-xl bg-muted/50 border-0 px-4 h-12 mt-1.5 text-foreground text-sm">
                <option value="">Choose a patient...</option>
                {mockPatients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-sm font-medium">Select Doctor</Label>
              <select value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)}
                className="w-full rounded-xl bg-muted/50 border-0 px-4 h-12 mt-1.5 text-foreground text-sm">
                <option value="">Choose a doctor...</option>
                {mockDoctors.map((d) => <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-sm font-medium">Appointment Type</Label>
              <select value={appointmentType} onChange={(e) => setAppointmentType(e.target.value)}
                className="w-full rounded-xl bg-muted/50 border-0 px-4 h-12 mt-1.5 text-foreground text-sm">
                <option value="">Select type...</option>
                {treatmentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowModal(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleBook} disabled={!selectedPatient || !selectedDoctor || !appointmentType}
              className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">Book Appointment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </StaffLayout>
  );
}
