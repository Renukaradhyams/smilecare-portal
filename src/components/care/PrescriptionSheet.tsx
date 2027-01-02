import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { vitalsText } from "@/components/care/Vitals";
import { clinic } from "@/lib/clinic";
import { ageGender, doctorTitle } from "@/lib/dates";

// One layout for every place a prescription is printed.
export function PrescriptionSheet({ rx, patient, vitals, onClose }: { rx: any; patient: any; vitals?: any[]; onClose: () => void }) {
  const measured = vitalsText(vitals?.find((v) => v.date === rx.date));
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="rounded-2xl max-w-2xl max-h-[92vh] overflow-y-auto print-area">
        <DialogHeader className="border-b pb-4 text-left">
          <DialogTitle className="text-xl">{clinic.clinicName}</DialogTitle>
          <p className="text-sm text-muted-foreground">{clinic.address}</p>
          <p className="text-sm text-muted-foreground">{clinic.phone}</p>
        </DialogHeader>
        <div className="space-y-5 text-sm">
          <div className="grid sm:grid-cols-2 gap-3">
            <div><p className="font-semibold text-base">{patient?.name || rx.patientName}</p><p>{[ageGender(patient), patient?.id || rx.patientId].filter(Boolean).join(" · ")}</p></div>
            <div className="sm:text-right"><p className="font-semibold text-base">{doctorTitle(rx.doctorName)}</p><p>{[rx.doctorQualification, rx.doctorSpecialization].filter(Boolean).join(" · ")}</p><p>{rx.date}</p></div>
          </div>
          {measured && <p><strong>Vitals:</strong> {measured}</p>}
          {rx.diagnosis && <p className="whitespace-pre-wrap"><strong>Diagnosis:</strong> {rx.diagnosis}</p>}
          {!!rx.medicines?.length && (
            <table className="w-full border text-left">
              <thead><tr className="border-b bg-muted/50"><th className="p-2">Medicine</th><th className="p-2">Dosage</th><th className="p-2">For</th><th className="p-2">Quantity</th></tr></thead>
              <tbody>{rx.medicines.map((m: any, i: number) => <tr key={i} className="border-b last:border-0"><td className="p-2 font-medium">{m.name}</td><td className="p-2">{m.dosage}</td><td className="p-2">{m.duration}</td><td className="p-2">{m.quantity}</td></tr>)}</tbody>
            </table>
          )}
          {rx.treatmentPlan && <p className="whitespace-pre-wrap"><strong>Advice:</strong> {rx.treatmentPlan}</p>}
          {rx.followUpDate && <p><strong>Come back on:</strong> {rx.followUpDate}</p>}
          <div className="flex items-end justify-between pt-10"><p className="text-muted-foreground">{rx.id}</p><p className="border-t pt-1 w-48 text-center">Doctor's signature</p></div>
          <Button onClick={() => window.print()} className="w-full rounded-xl"><Printer className="w-4 h-4 mr-2" /> Print</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
