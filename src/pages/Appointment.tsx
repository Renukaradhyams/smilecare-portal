import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Phone, Mail, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/SEOHead";
import { AppointmentWizard } from "@/components/AppointmentWizard";
import { useToast } from "@/hooks/use-toast";

export default function Appointment() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Appointment Booked!",
      description: "We'll send you a confirmation email shortly.",
    });
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <Layout>
        <SEOHead 
          title="Appointment Confirmed"
          description="Your appointment at SmileCare Dental Hospital has been confirmed."
        />
        <section className="section-padding">
          <div className="container-custom">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className="max-w-xl mx-auto text-center glass-card-strong rounded-3xl p-10 shadow-3d"
            >
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.4, delay: 0.2, type: "spring", stiffness: 200 }}
                className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-success/20 to-accent/20 mx-auto mb-6"
              >
                <CheckCircle className="h-10 w-10 text-success" />
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-bold text-foreground mb-4"
              >
                Appointment Confirmed!
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-muted-foreground mb-8"
              >
                Thank you for booking with SmileCare Dental Hospital. We've sent a 
                confirmation email to your registered email address.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-muted/50 p-6 rounded-2xl border border-primary/10 mb-8"
              >
                <h3 className="font-semibold text-foreground mb-4">What's Next?</h3>
                <ul className="text-left space-y-3 text-muted-foreground">
                  {[
                    "Check your email for appointment confirmation",
                    "Arrive 10 minutes before your scheduled time",
                    "Bring any previous dental records if available",
                  ].map((item, index) => (
                    <motion.li 
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="flex items-start gap-3"
                    >
                      <CheckCircle className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
              <Button onClick={() => setIsSubmitted(false)} variant="outline" className="rounded-xl">
                Book Another Appointment
              </Button>
            </motion.div>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead 
        title="Book Appointment"
        description="Book your dental appointment online at SmileCare Dental Hospital."
      />

      {/* Hero - 3D */}
      <section className="relative py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-primary/8 blur-[100px] animate-blob" />
        <div className="absolute bottom-10 left-20 w-48 h-48 rounded-full bg-accent/8 blur-[80px] animate-blob-delay-2" />
        <div className="container-custom relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-5 py-2 bg-gradient-to-r from-primary/10 to-accent/10 text-primary rounded-full text-sm font-semibold mb-6 border border-primary/20">
              Book Appointment
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Schedule Your Visit
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Book your appointment online and take the first step towards a healthier smile.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Form Section - 3D glass */}
      <section className="section-padding relative">
        <div className="container-custom">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Wizard Form - Glass card */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="glass-card-strong rounded-3xl p-1 shadow-3d">
                <AppointmentWizard onSuccess={handleSuccess} />
              </div>
            </motion.div>

            {/* Sidebar - 3D cards */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="space-y-6"
            >
              <div className="glass-card-strong p-6 rounded-2xl shadow-3d">
                <h3 className="font-semibold text-foreground mb-4">Contact Information</h3>
                <div className="space-y-4">
                  {[
                    { Icon: Phone, label: "Phone", value: "+91 98765 43210" },
                    { Icon: Mail, label: "Email", value: "info@smilecare.in" },
                    { Icon: MapPin, label: "Address", value: "123 Health Street, Andheri West, Mumbai, Maharashtra 400053" },
                    { Icon: Clock, label: "Working Hours", value: "Mon - Sat: 9:00 AM - 8:00 PM" },
                  ].map(({ Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex-shrink-0">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{label}</p>
                        <p className="text-sm text-muted-foreground">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card-strong p-6 rounded-2xl border-primary/20 shadow-3d bg-gradient-to-br from-primary/5 to-accent/5">
                <h3 className="font-semibold text-foreground mb-3">Need Urgent Care?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  For dental emergencies, call our 24/7 helpline immediately.
                </p>
                <a href="tel:+919876543210">
                  <Button variant="outline" className="w-full rounded-xl border-primary/30">
                    <Phone className="mr-2 h-4 w-4" />
                    Emergency: +91 98765 43210
                  </Button>
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
