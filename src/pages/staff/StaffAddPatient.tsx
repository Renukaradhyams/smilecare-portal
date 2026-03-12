import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Phone, MapPin, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { StaffLayout } from "@/components/staff/StaffLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mockDoctors } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

const steps = [
  { id: 1, label: "Personal\nInfo", icon: User },
  { id: 2, label: "Contact\nDetails", icon: Phone },
  { id: 3, label: "Address &\nDoctor", icon: MapPin },
];

export default function StaffAddPatient() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => { if (!localStorage.getItem("staffAuth")) navigate("/staff/login"); }, [navigate]);

  const [form, setForm] = useState({
    firstName: "", lastName: "", age: "", gender: "",
    email: "", phone: "", emergencyContact: "",
    address: "", city: "", bloodGroup: "", assignedDoctor: "",
  });

  const update = (field: string, value: string) => setForm({ ...form, [field]: value });

  const canNext = () => {
    if (currentStep === 1) return form.firstName && form.lastName && form.age;
    if (currentStep === 2) return form.phone;
    return true;
  };

  const handleSubmit = () => {
    if (!form.firstName || !form.phone) {
      toast({ title: "Error", description: "First name and phone are required.", variant: "destructive" });
      return;
    }
    toast({ title: "Patient Registered", description: `${form.firstName} ${form.lastName} has been registered successfully.` });
    setForm({ firstName: "", lastName: "", age: "", gender: "", email: "", phone: "", emergencyContact: "", address: "", city: "", bloodGroup: "", assignedDoctor: "" });
    setCurrentStep(1);
  };

  return (
    <StaffLayout title="Register New Patient" subtitle="Complete all steps to register a new patient">
      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-8 gap-0">
        {steps.map((step, i) => (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                currentStep >= step.id
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted text-muted-foreground"
              }`}>
                {currentStep > step.id ? <Check className="w-5 h-5" /> : <step.icon className="w-5 h-5" />}
              </div>
              <p className={`text-xs mt-2 text-center whitespace-pre-line ${
                currentStep >= step.id ? "text-primary font-medium" : "text-muted-foreground"
              }`}>{step.label}</p>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-16 sm:w-24 h-0.5 mx-2 mt-[-20px] ${
                currentStep > step.id ? "bg-primary" : "bg-border"
              }`} />
            )}
          </div>
        ))}
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="bg-card rounded-2xl border p-6 sm:p-8">
          {/* Step 1: Personal Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-foreground">Personal Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">First Name</Label>
                  <Input value={form.firstName} onChange={(e) => update("firstName", e.target.value)}
                    placeholder="John" className="mt-1.5 rounded-xl bg-muted/50 border-0 h-12" required />
                </div>
                <div>
                  <Label className="text-sm font-medium">Last Name</Label>
                  <Input value={form.lastName} onChange={(e) => update("lastName", e.target.value)}
                    placeholder="Doe" className="mt-1.5 rounded-xl bg-muted/50 border-0 h-12" />
                </div>
                <div>
                  <Label className="text-sm font-medium">Age</Label>
                  <Input value={form.age} onChange={(e) => update("age", e.target.value)}
                    placeholder="25" type="number" className="mt-1.5 rounded-xl bg-muted/50 border-0 h-12" />
                </div>
                <div>
                  <Label className="text-sm font-medium">Gender</Label>
                  <select value={form.gender} onChange={(e) => update("gender", e.target.value)}
                    className="w-full rounded-xl bg-muted/50 border-0 px-4 h-12 mt-1.5 text-foreground text-sm">
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Contact Details */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-foreground">Contact Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Phone Number *</Label>
                  <Input value={form.phone} onChange={(e) => update("phone", e.target.value)}
                    placeholder="+91 98765 00000" className="mt-1.5 rounded-xl bg-muted/50 border-0 h-12" required />
                </div>
                <div>
                  <Label className="text-sm font-medium">Email</Label>
                  <Input value={form.email} onChange={(e) => update("email", e.target.value)}
                    placeholder="patient@email.com" type="email" className="mt-1.5 rounded-xl bg-muted/50 border-0 h-12" />
                </div>
                <div className="sm:col-span-2">
                  <Label className="text-sm font-medium">Emergency Contact</Label>
                  <Input value={form.emergencyContact} onChange={(e) => update("emergencyContact", e.target.value)}
                    placeholder="+91 98765 11111" className="mt-1.5 rounded-xl bg-muted/50 border-0 h-12" />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Address & Doctor */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-foreground">Address & Doctor Assignment</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label className="text-sm font-medium">Address</Label>
                  <Input value={form.address} onChange={(e) => update("address", e.target.value)}
                    placeholder="Full address" className="mt-1.5 rounded-xl bg-muted/50 border-0 h-12" />
                </div>
                <div>
                  <Label className="text-sm font-medium">City</Label>
                  <Input value={form.city} onChange={(e) => update("city", e.target.value)}
                    placeholder="Davanagere" className="mt-1.5 rounded-xl bg-muted/50 border-0 h-12" />
                </div>
                <div>
                  <Label className="text-sm font-medium">Blood Group</Label>
                  <select value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)}
                    className="w-full rounded-xl bg-muted/50 border-0 px-4 h-12 mt-1.5 text-foreground text-sm">
                    <option value="">Select blood group</option>
                    {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Label className="text-sm font-medium">Assign Doctor</Label>
                  <select value={form.assignedDoctor} onChange={(e) => update("assignedDoctor", e.target.value)}
                    className="w-full rounded-xl bg-muted/50 border-0 px-4 h-12 mt-1.5 text-foreground text-sm">
                    <option value="">Select doctor (optional)</option>
                    {mockDoctors.map((d) => <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t">
            <Button variant="ghost" onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
              disabled={currentStep === 1} className="rounded-xl gap-2">
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>
            {currentStep < 3 ? (
              <Button onClick={() => setCurrentStep((s) => s + 1)} disabled={!canNext()}
                className="rounded-xl bg-gradient-to-r from-primary to-accent border-0 gap-2 px-8">
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={handleSubmit}
                className="rounded-xl bg-gradient-to-r from-primary to-accent border-0 gap-2 px-8">
                <Check className="w-4 h-4" /> Register Patient
              </Button>
            )}
          </div>
        </div>
      </div>
    </StaffLayout>
  );
}
