import { useState } from "react";
import { initials } from "@/lib/dates";

export function DoctorPhoto({ name, image, className = "" }: { name: string; image?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (image && !failed) return <img src={image} alt={name} loading="lazy" onError={() => setFailed(true)} className={`w-full h-full object-cover ${className}`} />;
  return <div aria-hidden className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary to-secondary text-primary-foreground text-6xl font-bold">{initials(name)}</div>;
}
