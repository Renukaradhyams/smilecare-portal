import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Save, Plus, Trash2 } from "lucide-react";
import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { mockPatients, mockDoctors } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

export default function DoctorTreatmentNotes() {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => { if (!localStorage.getItem("doctorAuth")) navigate("/doctor/login"); }, [navigate]);

  const auth = JSON.parse(localStorage.getItem("doctorAuth") || '{"doctorId":"d1"}');
  const doctor = mockDoctors.find((d) => d.id === auth.doctorId) || mockDoctors[0];
  const myPatients = mockPatients.filter((p) => p.assignedDoctor === doctor.id);

  const [selectedPatient, setSelectedPatient] = useState(myPatients[0] || null);
  const [diagnosis, setDiagnosis] = useState("");
  const [treatmentPlan, setTreatmentPlan] = useState("");
  const [prescriptions, setPrescriptions] = useState([{ name: "", dosage: "", duration: "" }]);

  const addPrescription = () => setPrescriptions([...prescriptions, { name: "", dosage: "", duration: "" }]);
  const removePrescription = (i: number) => setPrescriptions(prescriptions.filter((_, idx) => idx !== i));
  const updatePrescription = (i: number, field: string, value: string) => {
    const updated = [...prescriptions];
    updated[i] = { ...updated[i], [field]: value };
    setPrescriptions(updated);
  };

  const handleSave = () => {
    toast({ title: "Notes Saved", description: `Treatment notes saved for ${selectedPatient?.name}` });
  };

  return (
    <DoctorLayout title="Treatment Notes" subtitle="Update patient diagnosis and prescriptions">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Patient List */}
        <div className="bg-card rounded-2xl border p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">Select Patient</h3>
          <div className="space-y-2">
            {myPatients.map((patient) => (
              <button key={patient.id} onClick={() => setSelectedPatient(patient)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                  selectedPatient?.id === patient.id ? "bg-primary/10 border-l-4 border-primary" : "hover:bg-muted"
                }`}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-sm font-medium">
                  {patient.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">{patient.name}</p>
                  <p className="text-xs text-muted-foreground">{patient.age} years</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Notes Form */}
        <div className="lg:col-span-2 space-y-6">
          {selectedPatient ? (
            <>
              <div className="bg-card rounded-2xl border p-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xl font-bold">
                    {selectedPatient.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{selectedPatient.name}</h2>
                    <p className="text-muted-foreground">{selectedPatient.age} years • {selectedPatient.gender} • {selectedPatient.phone}</p>
                    <Badge variant="outline" className={`mt-1 rounded-lg text-xs ${
                      selectedPatient.status === "Active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                    }`}>{selectedPatient.status}</Badge>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-2xl border p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Diagnosis & Treatment Plan</h3>
                <div className="space-y-4">
                  <div>
                    <Label>Diagnosis</Label>
                    <Textarea value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="Enter diagnosis details..." className="mt-1 rounded-xl" rows={4} />
                  </div>
                  <div>
                    <Label>Treatment Plan</Label>
                    <Textarea value={treatmentPlan} onChange={(e) => setTreatmentPlan(e.target.value)} placeholder="Enter treatment plan..." className="mt-1 rounded-xl" rows={4} />
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-2xl border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-foreground">Prescriptions</h3>
                  <Button variant="outline" size="sm" onClick={addPrescription} className="rounded-xl">
                    <Plus className="w-4 h-4 mr-1" /> Add Medicine
                  </Button>
                </div>
                <div className="space-y-4">
                  {prescriptions.map((rx, index) => (
                    <div key={index} className="grid grid-cols-4 gap-3 p-4 rounded-xl bg-muted/50">
                      <div className="col-span-2">
                        <Input placeholder="Medicine name" value={rx.name} onChange={(e) => updatePrescription(index, "name", e.target.value)} className="rounded-xl" />
                      </div>
                      <Input placeholder="Dosage" value={rx.dosage} onChange={(e) => updatePrescription(index, "dosage", e.target.value)} className="rounded-xl" />
                      <div className="flex gap-2">
                        <Input placeholder="Duration" value={rx.duration} onChange={(e) => updatePrescription(index, "duration", e.target.value)} className="rounded-xl" />
                        {prescriptions.length > 1 && (
                          <button onClick={() => removePrescription(index)} className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSave} className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
                  <Save className="w-5 h-5 mr-2" /> Save Treatment Notes
                </Button>
              </div>
            </>
          ) : (
            <div className="bg-card rounded-2xl border p-12 text-center">
              <p className="text-muted-foreground">Select a patient to add treatment notes</p>
            </div>
          )}
        </div>
      </div>
    </DoctorLayout>
  );
}
