export type Role = "admin" | "doctor" | "staff" | "pharmacist" | "patient";

const ROLES: Role[] = ["admin", "doctor", "staff", "pharmacist", "patient"];
const tokenKey = (role: Role) => `${role}AuthToken`;
const profileKey = (role: Role) => `${role}Auth`;

// Each portal uses its own login, chosen by the page address, so two open portals never mix.
export const roleFromPath = (path = window.location.pathname): Role | null =>
  ROLES.find((role) => path.startsWith(`/${role}/`)) ?? null;

export const getToken = (role: Role) => localStorage.getItem(tokenKey(role)) || "";

export const getProfile = (role: Role): any => {
  try { return JSON.parse(localStorage.getItem(profileKey(role)) || "null"); } catch { return null; }
};

export const saveSession = (role: Role, token: string, profile: any) => {
  localStorage.setItem(tokenKey(role), token);
  localStorage.setItem(profileKey(role), JSON.stringify(profile));
};

export const clearSession = (role: Role) => {
  localStorage.removeItem(tokenKey(role));
  localStorage.removeItem(profileKey(role));
};

const TV_KEY = "tvToken";
export const getTvToken = () => localStorage.getItem(TV_KEY) || "";
export const saveTvToken = (token: string) => localStorage.setItem(TV_KEY, token);
export const clearTvToken = () => localStorage.removeItem(TV_KEY);
