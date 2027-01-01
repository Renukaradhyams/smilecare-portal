// Same rules as server/utils/slots.js: a doctor's hours cut into visits.
const toMinutes = (value?: string) => {
  const m = /^\s*(\d{1,2}):(\d{2})\s*(AM|PM)?\s*$/i.exec(value || "");
  if (!m) return null;
  const pm = m[3]?.toUpperCase() === "PM";
  const am = m[3]?.toUpperCase() === "AM";
  let h = Number(m[1]);
  if (pm && h !== 12) h += 12;
  if (am && h === 12) h = 0;
  return h * 60 + Number(m[2]);
};
const label = (t: number) => `${String(Math.floor(t / 60) % 12 || 12).padStart(2, "0")}:${String(t % 60).padStart(2, "0")} ${t < 720 ? "AM" : "PM"}`;

export const slotStart = (slot: string) => toMinutes(slot.split(" - ")[0]) ?? 0;

export const slotsFor = (doctor?: { workingHoursStart?: string; workingHoursEnd?: string; slotDuration?: number }) => {
  const start = toMinutes(doctor?.workingHoursStart) ?? 990;
  const end = toMinutes(doctor?.workingHoursEnd) ?? 1260;
  const step = Number(doctor?.slotDuration) >= 5 ? Number(doctor!.slotDuration) : 30;
  const out: string[] = [];
  for (let t = start; t + step <= end; t += step) out.push(`${label(t)} - ${label(t + step)}`);
  return out;
};

// "04:30 PM" to "16:30" for time inputs
export const to24h = (value?: string) => {
  const t = toMinutes(value);
  return t === null ? "" : `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};
