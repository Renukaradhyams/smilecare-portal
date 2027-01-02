import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/SEOHead";
import { clinic } from "@/lib/clinic";

const SECTIONS = [
  ["What we keep", "When you book or register: your name, phone number, email, and the details of your visit. When you are treated: your medical history, vitals such as blood pressure, diagnosis, treatment, prescriptions, reports and X-rays, and bills. We also keep a record of which staff member made each change. When you use the contact form: what you write to us."],
  ["Why we keep it", "To manage your appointments, treat you safely, give you your prescriptions and bills, and contact you about your visits."],
  ["Who can see it", "Only our staff, each for their own work. Reception sees appointments, patient details and bills. Doctors see patient records. The pharmacy sees prescriptions. You can see your own record in the patient portal. The waiting-room screen shows only a token number, your first name and the first letter of your last name."],
  ["Services we rely on", "Our website and database run on a hosting company's servers, and our emails go through an email provider. The map, fonts and some pictures on this site are loaded from other companies, who receive your internet address when they load."],
  ["On your device", "If you log in, your browser stores a login pass so you stay logged in. We do not use advertising or tracking cookies."],
  ["Your choices", "You can ask to see or correct your details, or ask us to delete them. We may have to keep some medical and billing records for as long as the law requires."],
];

export default function Privacy() {
  return (
    <Layout>
      <SEOHead title="Privacy policy" description={`How ${clinic.clinicName} uses and protects your details.`} />
      <div className="container-custom max-w-3xl py-12 md:py-16">
        <h1 className="text-4xl font-bold text-foreground mb-8">Privacy policy</h1>
        {SECTIONS.map(([h, t]) => <section key={h} className="mb-8"><h2 className="text-xl font-bold text-foreground mb-2">{h}</h2><p className="text-foreground/90 leading-relaxed">{t}</p></section>)}
        <section><h2 className="text-xl font-bold text-foreground mb-2">Contact us</h2><p className="text-foreground/90 leading-relaxed">{clinic.clinicName}, {clinic.address}. Phone {clinic.phone}, email {clinic.email}.</p></section>
      </div>
    </Layout>
  );
}
