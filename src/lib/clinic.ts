// Contact details come from Admin > Settings. They are loaded once, before the site is drawn.
export const clinic = {
  clinicName: "Aradhya Hospital Management",
  phone: "+91 98765 43210",
  email: "info@aradhyanextgenlabs.online",
  address: "2nd Main 3rd Cross Rd, MCC B Block, Kuvempu Nagar, Davanagere, Karnataka 577004",
  openTime: "09:00",
  closeTime: "20:00",
  closedDays: "0",
  upiId: "",
};

export const loadClinic = async () => {
  try {
    const res = await fetch("/api/clinic", { signal: AbortSignal.timeout(2000) });
    if (res.ok) Object.assign(clinic, (await res.json()).data);
  } catch { /* keep the built-in details */ }
};

const to12h = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
export const clinicHours = () => `${to12h(clinic.openTime)} - ${to12h(clinic.closeTime)}`;
export const telLink = () => `tel:${clinic.phone.replace(/[^\d+]/g, "")}`;
export const whatsappLink = (text: string) => `https://wa.me/${clinic.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const closed = () => clinic.closedDays.split(",").filter(Boolean).map(Number);
export const isClosedDay = (date: Date) => closed().includes(date.getDay());
export const closedDaysText = () => closed().map((d) => DAYS[d]).join(", ");
// "Mon - Sat" when the open days are in a row, otherwise "Mon, Wed, Fri"
export const workingDays = () => {
  const open = [1, 2, 3, 4, 5, 6, 0].filter((d) => !closed().includes(d)).map((d) => ({ d, i: d === 0 ? 7 : d }));
  const short = (d: number) => DAYS[d].slice(0, 3);
  const inRow = open.length > 2 && open.every((x, k) => !k || x.i === open[k - 1].i + 1);
  return inRow ? `${short(open[0].d)} - ${short(open[open.length - 1].d)}` : open.map((x) => short(x.d)).join(", ");
};
export const mapEmbed = () => `https://www.google.com/maps?q=${encodeURIComponent(clinic.address)}&output=embed`;
