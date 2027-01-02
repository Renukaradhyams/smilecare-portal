import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { workingDays } from "@/lib/clinic";

export interface PublicDoctor {
  id: string; name: string; specialization: string; qualification: string; experience: string; availability: string; image: string;
}

// The doctors on the website are the ones in the system (Admin > Doctors).
export const useDoctors = () => {
  const [doctors, setDoctors] = useState<PublicDoctor[] | null>(null);
  useEffect(() => {
    api.getDoctors().then((list: any[]) => setDoctors(list.map((d) => ({
      id: d.id, name: d.name, specialization: d.specialization, qualification: d.qualification || "", experience: d.experience || "",
      availability: `${workingDays()}: ${d.workingHoursStart} - ${d.workingHoursEnd}`, image: d.image || "",
    })))).catch(() => setDoctors([]));
  }, []);
  return doctors;
};
