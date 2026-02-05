import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { 
  CalendarCheck, 
  ClipboardList, 
  Stethoscope, 
  Smile,
  ArrowRight 
} from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";

const steps = [
  {
    icon: CalendarCheck,
    title: "Book Appointment",
    description: "Schedule your visit online or call us. Choose your preferred date and time.",
    color: "bg-blue-500",
  },
  {
    icon: ClipboardList,
    title: "Initial Consultation",
    description: "Meet our expert dentist for a comprehensive oral health assessment.",
    color: "bg-primary",
  },
  {
    icon: Stethoscope,
    title: "Treatment Plan",
    description: "Receive a personalized treatment plan with clear cost estimates.",
    color: "bg-accent",
  },
  {
    icon: Smile,
    title: "Healthy Smile",
    description: "Complete your treatment and enjoy your transformed, confident smile!",
    color: "bg-success",
  },
];

export function PatientJourneySection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="section-padding" ref={ref}>
      <div className="container-custom">
        <SectionHeader
          badge="Your Journey"
          title="Simple Steps to Your Perfect Smile"
          description="We've made dental care easy and stress-free from start to finish"
        />
        
        <div className="mt-16 relative">
          {/* Connection line - desktop */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-primary via-accent to-success -translate-y-1/2 z-0" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 40 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Step number */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={inView ? { scale: 1 } : {}}
                  transition={{ duration: 0.4, delay: index * 0.15 + 0.2, type: "spring" }}
                  className={`flex h-20 w-20 items-center justify-center rounded-full ${step.color} text-white shadow-lg mb-6 relative`}
                >
                  <step.icon className="h-9 w-9" />
                  <span className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-background border-2 border-current text-foreground text-sm font-bold">
                    {index + 1}
                  </span>
                </motion.div>

                {/* Content */}
                <div className="bg-card p-6 rounded-2xl border w-full hover:shadow-card transition-shadow">
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>

                {/* Arrow for mobile/tablet */}
                {index < steps.length - 1 && (
                  <ArrowRight className="h-6 w-6 text-muted-foreground mt-4 lg:hidden" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
