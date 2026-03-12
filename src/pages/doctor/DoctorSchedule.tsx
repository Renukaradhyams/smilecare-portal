import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockAppointments, mockDoctors } from "@/data/mockData";

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

export default function DoctorSchedule() {
  const navigate = useNavigate();
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => { if (!localStorage.getItem("doctorAuth")) navigate("/doctor/login"); }, [navigate]);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"doctorId":"d1"}');
  const doctor = mockDoctors.find((d) => d.id === auth.doctorId) || mockDoctors[0];

  const baseDate = new Date(2026, 2, 12); // March 12, 2026
  const currentWeekStart = new Date(baseDate);
  currentWeekStart.setDate(baseDate.getDate() - baseDate.getDay() + weekOffset * 7);

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(currentWeekStart);
    d.setDate(currentWeekStart.getDate() + i);
    return d;
  });

  const myAppointments = mockAppointments.filter((a) => a.doctorId === doctor.id);

  const getAptsForSlot = (date: Date, time: string) => {
    const dateStr = date.toISOString().split("T")[0];
    return myAppointments.filter((a) => a.date === dateStr && a.time === time);
  };

  const isToday = (date: Date) => date.toISOString().split("T")[0] === "2026-03-12";

  return (
    <DoctorLayout title="My Schedule" subtitle="View your weekly appointment calendar">
      <div className="bg-card rounded-2xl border p-4 mb-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => setWeekOffset((w) => w - 1)}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h3 className="text-lg font-bold text-foreground">
            {weekDates[0].toLocaleDateString("en-US", { month: "long", day: "numeric" })} – {weekDates[6].toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </h3>
          <Button variant="ghost" size="sm" onClick={() => setWeekOffset((w) => w + 1)}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border p-4 overflow-x-auto">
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

          <div className="space-y-2">
            {timeSlots.map((time) => (
              <div key={time} className="grid grid-cols-8 gap-2">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="w-3 h-3 mr-2" />{time}
                </div>
                {weekDates.map((date, i) => {
                  const apts = getAptsForSlot(date, time);
                  return (
                    <div key={i} className={`min-h-14 p-2 rounded-xl border transition-all ${
                      apts.length > 0 ? "border-primary/30 bg-primary/5" : "border-border hover:border-primary/20"
                    }`}>
                      {apts.map((apt) => (
                        <div key={apt.id} className="text-xs p-1.5 rounded bg-primary/10 mb-1">
                          <p className="font-medium text-foreground truncate">{apt.patientName}</p>
                          <Badge variant="outline" className="rounded text-[10px] px-1 py-0">{apt.status}</Badge>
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
    </DoctorLayout>
  );
}
