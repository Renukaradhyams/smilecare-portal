import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { upiLink } from "@/lib/share";
import { clinic } from "@/lib/clinic";
import { rupees } from "@/lib/dates";

export function UpiQr({ amount, note }: { amount: number; note: string }) {
  const [src, setSrc] = useState("");
  const link = amount > 0 ? upiLink(amount, note) : "";
  useEffect(() => { if (link) QRCode.toDataURL(link, { width: 320, margin: 2 }).then(setSrc).catch(() => setSrc("")); else setSrc(""); }, [link]);
  if (!link || !src) return null;
  return (
    <div className="text-center">
      <img src={src} alt={`UPI code to pay ${rupees(amount)}`} className="mx-auto w-44 h-44 rounded-xl border bg-white" />
      <p className="text-sm mt-2">Scan to pay {rupees(amount)} by UPI</p><p className="text-sm text-muted-foreground">{clinic.upiId}</p>
    </div>
  );
}
