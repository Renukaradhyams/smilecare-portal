// Dates as the clinic sees them (India time), whatever the computer's own setting.
export const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export const initials = (name?: string) =>
  (name || "?").replace(/^Dr\.?\s+/i, "").split(" ").filter(Boolean).map((n) => n[0]).slice(0, 2).join("").toUpperCase();

export const doctorTitle = (name?: string) => (!name ? "Doctor" : /^dr\b/i.test(name) ? name : `Dr. ${name}`);

export const rupees = (n: number | string | undefined) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// "32 years • Female", or only the part we know
export const ageGender = (p?: { age?: number; gender?: string } | null) =>
  [p?.age && `${p.age} years`, p?.gender].filter(Boolean).join(" • ");
