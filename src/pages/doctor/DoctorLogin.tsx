import { Stethoscope } from "lucide-react";
import { PortalLogin } from "@/components/auth/PortalLogin";

export default function DoctorLogin() {
  return (
    <PortalLogin role="doctor" title="Doctor login" icon={Stethoscope}
      image="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&q=80"
      forgot="Forgot your password? Ask the clinic admin to set a new one." />
  );
}
