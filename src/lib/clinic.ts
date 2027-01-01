// Contact details come from Admin > Settings. They are loaded once, before the site is drawn.
export const clinic = {
  clinicName: "Aradhya Hospital Management",
  phone: "+91 98765 43210",
  email: "info@aradhyanextgenlabs.online",
  address: "2nd Main 3rd Cross Rd, MCC B Block, Kuvempu Nagar, Davanagere, Karnataka 577004",
  openTime: "09:00",
  closeTime: "20:00",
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
