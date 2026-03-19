import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Calendar, FileText, User, Activity, Clock, ChevronRight } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { mockPatients, mockDoctors } from "@/data/mockData";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function DoctorMyPatients() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  useEffect(() => { if (!localStorage.getItem("doctorAuth")) navigate("/doctor/login"); }, [navigate]);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"doctorId":"d1"}');
  const doctor = mockDoctors.find((d) => d.id === auth.doctorId) || mockDoctors[0];
  const myPatients = mockPatients
    .filter((p) => p.assignedDoctor === doctor.id)
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const selectedPatient = myPatients.find((p) => p.id === selectedPatientId);

  // Auto-select first patient on desktop
  useEffect(() => {
    if (!selectedPatientId && myPatients.length > 0) {
      setSelectedPatientId(myPatients[0].id);
    }
  }, [myPatients.length]);

  return (
    <DoctorLayout title="My Patients" subtitle={`${myPatients.length} patients assigned to you`}>
      <div className="flex gap-6 h-[calc(100vh-180px)]">
        {/* Left: Patient List */}
        <div className={cn(
          "w-full lg:w-[340px] shrink-0 flex flex-col",
          selectedPatientId && "hidden lg:flex"
        )}>
          <div className="mb-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search patients..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 rounded-xl" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {myPatients.map((patient) => {
              const isSelected = patient.id === selectedPatientId;
              const latestTreatment = patient.treatments[patient.treatments.length - 1];
              return (
                <motion.div
                  key={patient.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedPatientId(patient.id)}
                  className={cn(
                    "p-4 rounded-2xl border cursor-pointer transition-all duration-200",
                    isSelected
                      ? "bg-primary/5 border-primary/30 shadow-md"
                      : "bg-card hover:bg-muted/50 border-transparent hover:border-border"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
                      {patient.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-foreground text-sm truncate">{patient.name}</h3>
                        <Badge variant="outline" className={cn("rounded-lg text-[10px] shrink-0 ml-1",
                          patient.status === "Active" ? "bg-success/10 text-success border-success/20" : "bg-muted text-muted-foreground"
                        )}>{patient.status}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{patient.age}y • {patient.gender} • {patient.bloodGroup}</p>
                      {latestTreatment && (
                        <p className="text-xs text-primary mt-1 truncate">{latestTreatment.procedure}</p>
                      )}
                    </div>
                    {isSelected && <ChevronRight className="h-4 w-4 text-primary shrink-0 hidden lg:block" />}
                  </div>
                </motion.div>
              );
            })}
            {myPatients.length === 0 && (
              <div className="text-center py-12"><p className="text-muted-foreground text-sm">No patients found</p></div>
            )}
          </div>
        </div>

        {/* Right: Patient Details */}
        <AnimatePresence mode="wait">
          {selectedPatient ? (
            <motion.div
              key={selectedPatient.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={cn(
                "flex-1 bg-card rounded-2xl border overflow-hidden",
                !selectedPatientId ? "hidden lg:block" : ""
              )}
            >
              {/* Patient Header */}
              <div className="p-6 border-b bg-gradient-to-r from-primary/5 to-accent/5">
                <button
                  onClick={() => setSelectedPatientId(null)}
                  className="lg:hidden text-sm text-primary mb-3 flex items-center gap-1"
                >
                  ← Back to list
                </button>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xl font-bold shadow-md">
                    {selectedPatient.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{selectedPatient.name}</h2>
                    <p className="text-sm text-muted-foreground">{selectedPatient.age} years • {selectedPatient.gender} • Blood: {selectedPatient.bloodGroup}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{selectedPatient.phone} • {selectedPatient.email}</p>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="overview" className="flex-1">
                <TabsList className="w-full justify-start rounded-none border-b bg-transparent px-6 pt-2 h-auto gap-0">
                  {[
                    { value: "overview", label: "Overview", icon: User },
                    { value: "history", label: "History", icon: Clock },
                    { value: "notes", label: "Treatment Notes", icon: FileText },
                  ].map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className="rounded-t-xl rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-primary/5 data-[state=active]:shadow-none px-4 py-2.5 gap-2 text-sm">
                      <tab.icon className="h-4 w-4" />
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <div className="p-6 overflow-y-auto max-h-[calc(100vh-400px)]">
                  <TabsContent value="overview" className="mt-0 space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { label: "Patient ID", value: selectedPatient.id },
                        { label: "Registered", value: selectedPatient.registeredDate },
                        { label: "Last Visit", value: selectedPatient.lastVisit },
                        { label: "Address", value: selectedPatient.address },
                      ].map((item) => (
                        <div key={item.label} className="p-3 rounded-xl bg-muted/50">
                          <p className="text-[11px] text-muted-foreground uppercase tracking-wider">{item.label}</p>
                          <p className="text-sm font-medium text-foreground mt-1">{item.value}</p>
                        </div>
                      ))}
                    </div>

                    <div>
                      <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Activity className="h-4 w-4 text-primary" /> Active Treatments
                      </h3>
                      <div className="space-y-2">
                        {selectedPatient.treatments.filter(t => t.status !== "Completed").map((t) => (
                          <div key={t.id} className="p-3 rounded-xl border bg-card flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-foreground">{t.procedure}</p>
                              <p className="text-xs text-muted-foreground">{t.date} • {t.tooth || "General"}</p>
                            </div>
                            <Badge variant="outline" className={cn("text-xs rounded-lg",
                              t.status === "Ongoing" ? "bg-primary/10 text-primary" : "bg-warning/10 text-warning"
                            )}>{t.status}</Badge>
                          </div>
                        ))}
                        {selectedPatient.treatments.filter(t => t.status !== "Completed").length === 0 && (
                          <p className="text-sm text-muted-foreground">No active treatments</p>
                        )}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="history" className="mt-0 space-y-3">
                    <h3 className="font-semibold text-foreground mb-3">Treatment History</h3>
                    {selectedPatient.treatments.map((t) => (
                      <div key={t.id} className="p-4 rounded-xl border bg-card">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-foreground">{t.procedure}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{t.doctor} • {t.date}</p>
                            {t.tooth && <p className="text-xs text-muted-foreground">Tooth: {t.tooth}</p>}
                          </div>
                          <Badge variant="outline" className={cn("text-xs rounded-lg",
                            t.status === "Completed" ? "bg-success/10 text-success" :
                            t.status === "Ongoing" ? "bg-primary/10 text-primary" : "bg-warning/10 text-warning"
                          )}>{t.status}</Badge>
                        </div>
                        {t.notes && <p className="text-sm text-muted-foreground mt-2 p-2 rounded-lg bg-muted/50">{t.notes}</p>}
                      </div>
                    ))}

                    <h3 className="font-semibold text-foreground mt-6 mb-3">Billing History</h3>
                    {selectedPatient.billingHistory.map((b) => (
                      <div key={b.id} className="p-3 rounded-xl border bg-card flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-foreground">{b.description}</p>
                          <p className="text-xs text-muted-foreground">{b.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-foreground">₹{b.amount.toLocaleString()}</p>
                          <Badge variant="outline" className={cn("text-[10px] rounded-lg",
                            b.status === "Paid" ? "bg-success/10 text-success" :
                            b.status === "Pending" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"
                          )}>{b.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="notes" className="mt-0">
                    <h3 className="font-semibold text-foreground mb-3">Treatment Notes</h3>
                    <div className="space-y-3">
                      {selectedPatient.treatments.map((t) => (
                        <div key={t.id} className="p-4 rounded-xl border bg-card">
                          <div className="flex items-center gap-2 mb-2">
                            <Calendar className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium text-foreground">{t.procedure}</span>
                            <span className="text-xs text-muted-foreground ml-auto">{t.date}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{t.notes || "No notes available"}</p>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </motion.div>
          ) : (
            <div className="hidden lg:flex flex-1 items-center justify-center bg-card rounded-2xl border">
              <div className="text-center text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Select a patient to view details</p>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </DoctorLayout>
  );
}
