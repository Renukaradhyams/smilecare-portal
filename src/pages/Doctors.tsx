import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { DoctorCard } from "@/components/ui/doctor-card";

const doctors = [
  {
    name: "Dr. Priya Sharma",
    specialization: "Orthodontist",
    qualification: "BDS, MDS (Orthodontics) - AIIMS Delhi",
    experience: "15+ Years",
    availability: "Mon-Sat: 10AM-6PM",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
  },
  {
    name: "Dr. Rajesh Kumar",
    specialization: "Endodontist",
    qualification: "BDS, MDS (Conservative Dentistry) - Mumbai University",
    experience: "12+ Years",
    availability: "Mon-Fri: 9AM-5PM",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
  },
  {
    name: "Dr. Anita Desai",
    specialization: "Implantologist",
    qualification: "BDS, MDS, FICOI - Germany Certified",
    experience: "10+ Years",
    availability: "Tue-Sat: 11AM-7PM",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=500&fit=crop",
  },
  {
    name: "Dr. Vikram Shah",
    specialization: "Prosthodontist",
    qualification: "BDS, MDS (Prosthodontics) - Founder",
    experience: "25+ Years",
    availability: "Mon-Sat: 10AM-4PM",
    image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=500&fit=crop",
  },
  {
    name: "Dr. Meera Nair",
    specialization: "Pediatric Dentist",
    qualification: "BDS, MDS (Pedodontics) - Chennai",
    experience: "8+ Years",
    availability: "Mon-Sat: 9AM-5PM",
    image: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=400&h=500&fit=crop",
  },
  {
    name: "Dr. Amit Patel",
    specialization: "Oral Surgeon",
    qualification: "BDS, MDS (Oral Surgery) - Bangalore",
    experience: "14+ Years",
    availability: "Wed-Sun: 10AM-6PM",
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=500&fit=crop",
  },
  {
    name: "Dr. Sunita Reddy",
    specialization: "Periodontist",
    qualification: "BDS, MDS (Periodontics) - Hyderabad",
    experience: "11+ Years",
    availability: "Mon-Fri: 10AM-6PM",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop&q=80&brightness=1.1",
  },
  {
    name: "Dr. Karan Mehta",
    specialization: "Cosmetic Dentist",
    qualification: "BDS, Fellowship in Aesthetic Dentistry - USA",
    experience: "9+ Years",
    availability: "Tue-Sat: 11AM-7PM",
    image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=500&fit=crop",
  },
];

export default function Doctors() {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-20 md:py-28 bg-gradient-to-br from-secondary via-background to-secondary/50">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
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
          </div>
        </div>
      </section>

      {/* Doctors Grid */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {doctors.map((doctor, index) => (
              <DoctorCard
                key={doctor.name}
                {...doctor}
                className="animate-fade-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              />
            ))}
          </div>
        </div>
      </section>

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
              <div
                key={item.title}
                className="bg-card p-8 rounded-2xl border hover:shadow-card transition-shadow text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-4">
                  <span className="text-2xl font-bold">{index + 1}</span>
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding">
        <div className="container-custom text-center">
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
        </div>
      </section>
    </Layout>
  );
}
