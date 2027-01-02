import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { DoctorCard } from "@/components/ui/doctor-card";
import { useDoctors, type PublicDoctor } from "@/hooks/useDoctors";
import { DoctorProfileModal } from "@/components/DoctorProfileModal";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export default function Doctors() {
  const [selectedDoctor, setSelectedDoctor] = useState<PublicDoctor | null>(null);
  const doctors = useDoctors();

  return (
    <Layout>
      <SEOHead 
        title="Our Doctors"
        description="Meet our team of expert dentists at Aradhya Hospital Management."
      />

      {/* Hero */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-primary/8 blur-[100px] animate-blob" />
        <div className="absolute bottom-20 right-20 w-56 h-56 rounded-full bg-accent/8 blur-[80px] animate-blob-delay-2" />
        <div className="container-custom relative z-10">
          <div className="mb-8 flex justify-center md:justify-start">
            <Breadcrumbs />
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-5 py-2 bg-gradient-to-r from-primary/10 to-accent/10 text-primary rounded-full text-sm font-semibold mb-6 border border-primary/20">
              Our Team
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Meet Our <span className="gradient-text">Expert Dentists</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              The doctors you can book with online.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Doctors Grid */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {doctors?.map((doctor, index) => (
              <motion.div
                key={doctor.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
              >
                <DoctorCard
                  {...doctor}
                  onViewProfile={() => setSelectedDoctor(doctor)}
                />
              </motion.div>
            ))}
          </div>
          {!doctors?.length && <p className="text-center text-muted-foreground">{doctors ? "Our doctors will be listed here soon. Please call us to book." : "Loading..."}</p>}
        </div>
      </section>

      <DoctorProfileModal
        doctor={selectedDoctor}
        isOpen={!!selectedDoctor}
        onClose={() => setSelectedDoctor(null)}
      />

      {/* Why Our Doctors */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom relative z-10">
          <SectionHeader
            badge="Why Choose Us"
            title="Care You Can Understand"
            description="What sets our dental team apart from the rest."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Up-to-date Care",
                description: "Our doctors keep learning, so you get treatment that is up to date.",
              },
              {
                title: "Patient-Centered Approach",
                description: "We take the time to understand your concerns and explain treatment options clearly before proceeding.",
              },
              {
                title: "Collaborative Care",
                description: "For complex cases, our specialists work together to create comprehensive treatment plans for optimal results.",
              },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="glass-card-strong p-8 rounded-2xl text-center hover:shadow-3d transition-shadow duration-300"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary mx-auto mb-4">
                  <span className="text-xl font-bold">{index + 1}</span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding">
        <div className="container-custom text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ready to Meet Your Dentist?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Book an appointment with the specialist best suited for your needs.
            </p>
            <Link to="/appointment">
              <Button size="lg" className="btn-shine btn-glow rounded-xl bg-gradient-to-r from-primary to-secondary border-0">
                Book Appointment
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
