import { Pill } from "lucide-react";
import { PortalLogin } from "@/components/auth/PortalLogin";

export default function PharmacistLogin() {
  return (
    <PortalLogin role="pharmacist" title="Pharmacy login" icon={Pill}
      image="https://images.unsplash.com/photo-1585435557343-3b092031a831?w=800&q=80"
      forgot="Forgot your password? Ask the clinic admin to set a new one." />
  );
}
