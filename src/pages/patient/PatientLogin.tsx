import { Heart } from "lucide-react";
import { PortalLogin } from "@/components/auth/PortalLogin";

export default function PatientLogin() {
  return (
    <PortalLogin role="patient" title="Patient portal" icon={Heart} canRegister
      image="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&q=80"
      forgot="Visited us before, or forgot your password? Ask reception to set up your login." />
  );
}
