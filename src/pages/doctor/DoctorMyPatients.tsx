import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Calendar, FileText } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { mockPatients, mockDoctors } from "@/data/mockData";

export default function DoctorMyPatients() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  useEffect(() => { if (!localStorage.getItem("doctorAuth")) navigate("/doctor/login"); }, [navigate]);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"doctorId":"d1"}');
  const doctor = mockDoctors.find((d) => d.id === auth.doctorId) || mockDoctors[0];
  const myPatients = mockPatients
    .filter((p) => p.assignedDoctor === doctor.id)
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <DoctorLayout title="My Patients" subtitle={`${myPatients.length} patients assigned to you`}>
      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search patients..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {myPatients.map((patient) => {
          const latestTreatment = patient.treatments[patient.treatments.length - 1];
          return (
            <div key={patient.id} className="bg-card rounded-2xl border p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-lg font-bold">
                    {patient.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">{patient.name}</h3>
                    <p className="text-sm text-muted-foreground">{patient.age} years • {patient.gender}</p>
                  </div>
                </div>
                <Badge variant="outline" className={`rounded-lg text-xs ${
                  patient.status === "Active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                }`}>{patient.status}</Badge>
              </div>

              {latestTreatment && (
                <div className="p-3 rounded-xl bg-muted/50 mb-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <FileText className="w-4 h-4" />
                    <span>Latest Treatment</span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{latestTreatment.procedure}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted-foreground">{latestTreatment.date}</span>
                    <Badge variant="outline" className={`rounded-lg text-xs ${
                      latestTreatment.status === "Completed" ? "bg-success/10 text-success"
                      : latestTreatment.status === "Ongoing" ? "bg-primary/10 text-primary"
                      : "bg-warning/10 text-warning"
                    }`}>{latestTreatment.status}</Badge>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">Last visit:</span>
                <span className="text-foreground font-medium">{patient.lastVisit}</span>
              </div>
            </div>
          );
        })}
      </div>

      {myPatients.length === 0 && (
        <div className="text-center py-12"><p className="text-muted-foreground">No patients found</p></div>
      )}
    </DoctorLayout>
  );
}
