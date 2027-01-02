import { clinic } from "@/lib/clinic";

// Opens WhatsApp with the message ready; the person presses send. Empty when the number cannot be used.
export const whatsappTo = (phone: string | undefined | null, text: string) => {
  const digits = String(phone || "").replace(/\D/g, "").slice(-10);
  return digits.length === 10 ? `https://wa.me/91${digits}?text=${encodeURIComponent(`${text}\n\n${clinic.clinicName}\n${clinic.phone}`)}` : "";
};

export const upiLink = (amount: number, note: string) =>
  clinic.upiId ? `upi://pay?pa=${encodeURIComponent(clinic.upiId)}&pn=${encodeURIComponent(clinic.clinicName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}` : "";

// A file Excel opens directly. Text starting with = + - @ is made plain, so it can never run as a formula.
export const downloadCsv = (name: string, head: string[], rows: unknown[][]) => {
  const cell = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    const safe = typeof v !== "number" && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const text = `\uFEFF${[head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = `${name}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};
