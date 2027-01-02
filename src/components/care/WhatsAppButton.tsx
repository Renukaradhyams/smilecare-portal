import { MessageCircle } from "lucide-react";
import { whatsappTo } from "@/lib/share";

export function WhatsAppButton({ phone, text, label = "WhatsApp", name }: { phone?: string | null; text: string; label?: string; name: string }) {
  const href = whatsappTo(phone, text);
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={`${label}: ${name}`}
      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-sm font-medium text-success hover:bg-success/10">
      <MessageCircle className="w-4 h-4" /> {label}
    </a>
  );
}
