import { UserCheck } from "lucide-react";
import { PortalLogin } from "@/components/auth/PortalLogin";

export default function StaffLogin() {
  return (
    <PortalLogin role="staff" title="Reception login" icon={UserCheck}
      image="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80"
      forgot="Forgot your password? Ask the clinic admin to set a new one." />
  );
}
