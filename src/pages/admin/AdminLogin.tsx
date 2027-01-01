import { ShieldCheck } from "lucide-react";
import { PortalLogin } from "@/components/auth/PortalLogin";

export default function AdminLogin() {
  return (
    <PortalLogin role="admin" title="Admin login" icon={ShieldCheck}
      image="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&q=80"
      forgot="Forgot your password? Another admin can set a new one." />
  );
}
