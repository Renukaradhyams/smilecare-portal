import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Clock, Play, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockAppointments, mockDoctors } from "@/data/mockData";
import { getColorForTreatment, getStatusColor } from "@/config/treatmentColors";
import { useToast } from "@/hooks/use-toast";

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

export default function DoctorSchedule() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [weekOffset, setWeekOffset] = useState(0);
  const [appointments, setAppointments] = useState(mockAppointments);

  useEffect(() => { if (!localStorage.getItem("doctorAuth")) navigate("/doctor/login"); }, [navigate]);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"doctorId":"d1"}');
  const doctor = mockDoctors.find((d) => d.id === auth.doctorId) || mockDoctors[0];

  const baseDate = new Date(2026, 2, 12);
  const currentWeekStart = new Date(baseDate);
  currentWeekStart.setDate(baseDate.getDate() - baseDate.getDay() + weekOffset * 7);

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(currentWeekStart);
    d.setDate(currentWeekStart.getDate() + i);
    return d;
  });

  const myAppointments = appointments.filter((a) => a.doctorId === doctor.id);

  const getAptsForSlot = (date: Date, time: string) => {
    const dateStr = date.toISOString().split("T")[0];
    return myAppointments.filter((a) => a.date === dateStr && a.time === time && a.status !== "cancelled");
  };

  const isToday = (date: Date) => date.toISOString().split("T")[0] === "2026-03-12";

  const updateStatus = (id: string, newStatus: string) => {
    setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status: newStatus as any } : a));
    toast({ title: "Status Updated", description: `Appointment marked as ${newStatus}` });
  };

  // Color legend
  const colorLegend = [
    { label: "Consultation", color: "bg-blue-500" },
    { label: "Root Canal", color: "bg-purple-500" },
    { label: "Cleaning", color: "bg-emerald-500" },
    { label: "Implant", color: "bg-orange-500" },
    { label: "Braces", color: "bg-teal-500" },
  ];

  return (
    <DoctorLayout title="My Schedule" subtitle="View your weekly appointment calendar">
      <div className="bg-card rounded-2xl border p-4 mb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setWeekOffset((w) => w - 1)}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <h3 className="text-sm font-bold text-foreground">
              {weekDates[0].toLocaleDateString("en-US", { month: "long", day: "numeric" })} – {weekDates[6].toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </h3>
            <Button variant="ghost" size="sm" onClick={() => setWeekOffset((w) => w + 1)}>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {colorLegend.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                <span className="text-[10px] text-muted-foreground">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border p-4 overflow-x-auto shadow-sm">
        <div className="min-w-[800px]">
          <div className="grid grid-cols-8 gap-2 mb-4">
            <div className="text-sm font-medium text-muted-foreground py-2">Time</div>
            {weekDates.map((date, i) => (
              <div key={i} className={`text-center py-2 rounded-xl ${isToday(date) ? "bg-primary/10" : ""}`}>
                <p className="text-xs text-muted-foreground">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()]}</p>
                <p className={`text-lg font-bold ${isToday(date) ? "text-primary" : "text-foreground"}`}>{date.getDate()}</p>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            {timeSlots.map((time) => (
              <div key={time} className="grid grid-cols-8 gap-2">
                <div className="flex items-center text-sm text-muted-foreground gap-1">
                  <Clock className="w-3 h-3" />{time}
                </div>
                {weekDates.map((date, i) => {
                  const apts = getAptsForSlot(date, time);
                  return (
                    <div key={i} className={`min-h-14 p-1.5 rounded-xl border transition-all ${
                      apts.length > 0 ? "border-primary/20" : "border-border hover:border-primary/20 hover:bg-primary/5"
                    }`}>
                      {apts.map((apt) => {
                        const color = getColorForTreatment(apt.treatmentType);
                        const status = getStatusColor(apt.status);
                        return (
                          <div key={apt.id} className={`text-[10px] p-1.5 rounded-md ${color.bg} ${color.border} border mb-1`}>
                            <div className="flex items-center gap-1 mb-0.5">
                              <div className={`w-1.5 h-1.5 rounded-full ${color.dot}`} />
                              <p className={`font-semibold ${color.text} truncate`}>{apt.patientName}</p>
                            </div>
                            <p className="text-muted-foreground truncate">{apt.treatmentType}</p>
                            <div className="flex items-center gap-1 mt-1">
                              <Badge variant="secondary" className={`${status.bg} ${status.text} rounded text-[8px] px-1 py-0 border-0`}>
                                {apt.status}
                              </Badge>
                              {(apt.status === "Scheduled" || apt.status === "scheduled" || apt.status === "Waiting") && (
                                <button onClick={() => updateStatus(apt.id, "In Progress")}
                                  className="p-0.5 rounded hover:bg-sky-100 text-sky-600" title="Start">
                                  <Play className="w-2.5 h-2.5" />
                                </button>
                              )}
                              {apt.status === "In Progress" && (
                                <button onClick={() => updateStatus(apt.id, "Completed")}
                                  className="p-0.5 rounded hover:bg-emerald-100 text-emerald-600" title="Complete">
                                  <CheckCircle className="w-2.5 h-2.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </DoctorLayout>
  );
}
