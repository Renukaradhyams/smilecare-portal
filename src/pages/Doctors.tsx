import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { DoctorCard } from "@/components/ui/doctor-card";
import { DoctorProfileModal } from "@/components/DoctorProfileModal";
import { SEOHead } from "@/components/SEOHead";

const doctors = [
  {
    name: "Dr. Priya Sharma",
    specialization: "Orthodontist",
    qualification: "BDS, MDS (Orthodontics) - AIIMS Delhi",
    experience: "15+ Years",
    availability: "Mon-Sat: 10AM-6PM",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
    bio: "Dr. Priya Sharma is a renowned orthodontist with expertise in Invisalign and traditional braces. She has transformed thousands of smiles with her precision and artistic approach to orthodontic treatment.",
  },
  {
    name: "Dr. Rajesh Kumar",
    specialization: "Endodontist",
    qualification: "BDS, MDS (Conservative Dentistry) - Mumbai University",
    experience: "12+ Years",
    availability: "Mon-Fri: 9AM-5PM",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
    bio: "Dr. Rajesh Kumar specializes in root canal treatments and has pioneered painless endodontic procedures. His gentle approach has helped patients overcome their fear of dental treatments.",
  },
  {
    name: "Dr. Anita Desai",
    specialization: "Implantologist",
    qualification: "BDS, MDS, FICOI - Germany Certified",
    experience: "10+ Years",
    availability: "Tue-Sat: 11AM-7PM",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=500&fit=crop",
    bio: "Dr. Anita Desai is an internationally certified implantologist trained in Germany. She specializes in complex implant cases and full-mouth rehabilitation.",
  },
  {
    name: "Dr. Vikram Shah",
    specialization: "Prosthodontist",
    qualification: "BDS, MDS (Prosthodontics) - Founder",
    experience: "25+ Years",
    availability: "Mon-Sat: 10AM-4PM",
    image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=500&fit=crop",
    bio: "Dr. Vikram Shah is the founder of SmileCare and a leading prosthodontist. With over 25 years of experience, he has established SmileCare as a premier dental care destination.",
  },
  {
    name: "Dr. Meera Nair",
    specialization: "Pediatric Dentist",
    qualification: "BDS, MDS (Pedodontics) - Chennai",
    experience: "8+ Years",
    availability: "Mon-Sat: 9AM-5PM",
    image: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=400&h=500&fit=crop",
    bio: "Dr. Meera Nair is passionate about children's dental health. Her child-friendly approach and fun techniques make dental visits enjoyable for kids.",
  },
  {
    name: "Dr. Amit Patel",
    specialization: "Oral Surgeon",
    qualification: "BDS, MDS (Oral Surgery) - Bangalore",
    experience: "14+ Years",
    availability: "Wed-Sun: 10AM-6PM",
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=500&fit=crop",
    bio: "Dr. Amit Patel is an expert oral surgeon specializing in wisdom tooth extractions and jaw surgeries. His minimally invasive techniques ensure faster recovery.",
  },
  {
    name: "Dr. Sunita Reddy",
    specialization: "Periodontist",
    qualification: "BDS, MDS (Periodontics) - Hyderabad",
    experience: "11+ Years",
    availability: "Mon-Fri: 10AM-6PM",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop&q=80&brightness=1.1",
    bio: "Dr. Sunita Reddy specializes in gum disease treatment and dental implant procedures. She is known for her comprehensive approach to periodontal health.",
  },
  {
    name: "Dr. Karan Mehta",
    specialization: "Cosmetic Dentist",
    qualification: "BDS, Fellowship in Aesthetic Dentistry - USA",
    experience: "9+ Years",
    availability: "Tue-Sat: 11AM-7PM",
    image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop",
    bio: "Dr. Karan Mehta trained in the USA and brings the latest cosmetic dentistry techniques. His smile makeovers have featured in leading lifestyle magazines.",
  },
];

export default function Doctors() {
  const [selectedDoctor, setSelectedDoctor] = useState<typeof doctors[0] | null>(null);

  return (
    <Layout>
      <SEOHead 
        title="Our Doctors"
        description="Meet our team of expert dentists at SmileCare Dental Hospital. Experienced specialists in orthodontics, implants, root canals, and more."
      />

      {/* Hero */}
      <section className="relative py-20 md:py-28 bg-gradient-to-br from-secondary via-background to-secondary/50">
        <div className="container-custom">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              Our Team
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Meet Our Expert Dentists
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              Our team of highly qualified dental specialists brings together decades 
              of experience and a shared commitment to providing exceptional care.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Doctors Grid */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {doctors.map((doctor, index) => (
              <motion.div
                key={doctor.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <DoctorCard
                  {...doctor}
                  onViewProfile={() => setSelectedDoctor(doctor)}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctor Profile Modal */}
      <DoctorProfileModal
        doctor={selectedDoctor}
        isOpen={!!selectedDoctor}
        onClose={() => setSelectedDoctor(null)}
      />

      {/* Why Our Doctors */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <SectionHeader
            badge="Why Choose Us"
            title="Excellence in Every Consultation"
            description="What sets our dental team apart from the rest."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Advanced Training",
                description: "All our doctors regularly attend international conferences and training programs to stay updated with the latest techniques.",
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
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-card p-8 rounded-2xl border hover:shadow-card transition-shadow text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-4">
                  <span className="text-2xl font-bold">{index + 1}</span>
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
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
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Book an appointment with the specialist best suited for your needs.
            </p>
            <Link to="/appointment">
              <Button size="lg" className="btn-shine">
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
