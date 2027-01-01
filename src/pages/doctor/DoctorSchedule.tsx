import { DoctorLayout } from "@/components/doctor/DoctorLayout";
import InteractiveCalendar from "@/components/calendar/InteractiveCalendar";
import { getProfile } from "@/lib/session";

export default function DoctorSchedule() {
  const doctor = getProfile("doctor") || {};
  return (
    <DoctorLayout title="My schedule" subtitle={doctor.name}>
      <InteractiveCalendar doctorId={doctor.id} canBook canUpdateStatus canDragDrop defaultView="week" />
    </DoctorLayout>
  );
}
