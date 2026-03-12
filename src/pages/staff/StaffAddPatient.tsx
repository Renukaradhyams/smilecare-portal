import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mockDoctors } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

export default function StaffAddPatient() {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => { if (!localStorage.getItem("staffAuth")) navigate("/staff/login"); }, [navigate]);

  const [form, setForm] = useState({
    name: "", email: "", phone: "", age: "", gender: "Male",
    bloodGroup: "O+", address: "", assignedDoctor: "",
  });

  const update = (field: string, value: string) => setForm({ ...form, [field]: value });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone) {
      toast({ title: "Error", description: "Name and phone are required.", variant: "destructive" });
      return;
    }
    toast({ title: "Patient Added", description: `${form.name} has been registered successfully.` });
    setForm({ name: "", email: "", phone: "", age: "", gender: "Male", bloodGroup: "O+", address: "", assignedDoctor: "" });
  };

  return (
    <StaffLayout title="Add New Patient" subtitle="Register a new patient to the clinic">
      <form onSubmit={handleSubmit} className="max-w-2xl">
        <div className="bg-card rounded-2xl border p-6 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <UserPlus className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">Patient Information</h3>
              <p className="text-sm text-muted-foreground">Fill in the details below</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Full Name *</Label>
              <Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Patient name" className="mt-1 rounded-xl" required />
            </div>
            <div>
              <Label>Phone Number *</Label>
              <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 00000" className="mt-1 rounded-xl" required />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="patient@email.com" type="email" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label>Age</Label>
              <Input value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="30" type="number" className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label>Gender</Label>
              <select value={form.gender} onChange={(e) => update("gender", e.target.value)}
                className="w-full border rounded-xl px-3 py-2 mt-1 bg-background text-foreground text-sm">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <Label>Blood Group</Label>
              <select value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)}
                className="w-full border rounded-xl px-3 py-2 mt-1 bg-background text-foreground text-sm">
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
          </div>

          <div>
            <Label>Address</Label>
            <Input value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="Full address" className="mt-1 rounded-xl" />
          </div>

          <div>
            <Label>Assign Doctor</Label>
            <select value={form.assignedDoctor} onChange={(e) => update("assignedDoctor", e.target.value)}
              className="w-full border rounded-xl px-3 py-2 mt-1 bg-background text-foreground text-sm">
              <option value="">Select doctor (optional)</option>
              {mockDoctors.map((d) => <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>)}
            </select>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" className="rounded-xl bg-gradient-to-r from-primary to-accent border-0">
              <UserPlus className="w-4 h-4 mr-2" /> Register Patient
            </Button>
          </div>
        </div>
      </form>
    </StaffLayout>
  );
}
