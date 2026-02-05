import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  ArrowRight, 
  Target, 
  Eye, 
  Heart,
  Award,
  CheckCircle,
  Building,
  Users,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { SEOHead } from "@/components/SEOHead";

const values = [
  {
    icon: Heart,
    title: "Patient-First Care",
    description: "Every decision we make is centered around our patients' wellbeing and comfort.",
  },
  {
    icon: Award,
    title: "Excellence",
    description: "We strive for excellence in every treatment, ensuring the highest quality of care.",
  },
  {
    icon: Users,
    title: "Compassion",
    description: "We understand dental anxiety and treat every patient with empathy and kindness.",
  },
  {
    icon: Zap,
    title: "Innovation",
    description: "We stay at the forefront of dental technology to provide the best treatments.",
  },
];

const certifications = [
  "ISO 9001:2015 Certified",
  "NABH Accredited",
  "FDA Approved Materials",
  "ADA Member",
  "Indian Dental Association",
  "Quality Council of India",
];

const milestones = [
  { year: "1999", title: "Foundation", description: "SmileCare was established with a vision to provide world-class dental care." },
  { year: "2005", title: "Expansion", description: "Opened our second clinic and introduced specialized departments." },
  { year: "2012", title: "Technology Upgrade", description: "Invested in state-of-the-art digital imaging and CAD/CAM systems." },
  { year: "2018", title: "NABH Accreditation", description: "Became one of the first dental hospitals in the region to receive NABH." },
  { year: "2023", title: "Silver Jubilee", description: "Celebrating 25 years of transforming smiles and lives." },
];

export default function About() {
  return (
    <Layout>
      <SEOHead 
        title="About Us"
        description="Learn about SmileCare Dental Hospital's 25+ years of excellence in dental care. Our mission, vision, and commitment to patient care."
      />
      {/* Hero Section */}
      <section className="relative py-20 md:py-28 bg-gradient-to-br from-secondary via-background to-secondary/50 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full border-2 border-primary" />
          <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full border-2 border-primary" />
        </div>
        <div className="container-custom relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              About SmileCare
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Caring for Your Smile Since 1999
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              For over 25 years, SmileCare Dental Hospital has been at the forefront of 
              dental excellence, combining advanced technology with compassionate care 
              to create beautiful, healthy smiles.
            </p>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <SectionHeader
                badge="Our Story"
                title="A Legacy of Excellence in Dental Care"
                align="left"
              />
              <div className="mt-6 space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  SmileCare Dental Hospital was founded in 1999 by Dr. Vikram Shah with a simple 
                  yet powerful vision: to provide world-class dental care that is accessible, 
                  comfortable, and transformative.
                </p>
                <p>
                  What started as a small clinic with just two dental chairs has grown into one 
                  of the most trusted dental hospitals in India. Today, we operate from our 
                  state-of-the-art facility equipped with the latest dental technology and a team 
                  of 15+ specialized dentists.
                </p>
                <p>
                  Our journey has been marked by continuous innovation, from being early adopters 
                  of digital dentistry to implementing painless treatment protocols that have 
                  changed how patients experience dental care.
                </p>
              </div>
              <div className="mt-8">
                <Link to="/appointment">
                  <Button size="lg" className="btn-shine">
                    Schedule a Visit
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&h=500&fit=crop"
                alt="SmileCare Clinic"
                className="rounded-2xl h-64 w-full object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=400&h=500&fit=crop"
                alt="Dental Equipment"
                className="rounded-2xl h-64 w-full object-cover mt-8"
              />
              <img
                src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&h=500&fit=crop"
                alt="Treatment Room"
                className="rounded-2xl h-64 w-full object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=400&h=500&fit=crop"
                alt="Reception Area"
                className="rounded-2xl h-64 w-full object-cover mt-8"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-card p-8 md:p-10 rounded-2xl border hover:shadow-card transition-shadow">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-6">
                <Target className="h-7 w-7" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-4">Our Mission</h3>
              <p className="text-muted-foreground leading-relaxed">
                To provide comprehensive, patient-centered dental care that combines 
                clinical excellence with compassionate service. We are committed to 
                improving the oral health and quality of life of every patient we serve, 
                while making dental care accessible and anxiety-free.
              </p>
            </div>
            <div className="bg-card p-8 md:p-10 rounded-2xl border hover:shadow-card transition-shadow">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-accent text-accent-foreground mb-6">
                <Eye className="h-7 w-7" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-4">Our Vision</h3>
              <p className="text-muted-foreground leading-relaxed">
                To be the most trusted and innovative dental healthcare provider in India, 
                setting the gold standard for patient experience, clinical outcomes, and 
                ethical practice. We envision a world where everyone has access to quality 
                dental care and can smile with confidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader
            badge="Our Values"
            title="What Drives Us Every Day"
            description="These core values guide everything we do at SmileCare, from patient interactions to clinical decisions."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <div
                key={value.title}
                className="bg-card p-6 rounded-2xl border text-center hover:shadow-card hover:border-primary/30 transition-all duration-300 animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-secondary text-primary mx-auto mb-4">
                  <value.icon className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Infrastructure */}
      <section className="section-padding bg-primary text-primary-foreground">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <span className="inline-block px-4 py-2 bg-primary-foreground/20 rounded-full text-sm font-medium mb-6">
                Our Infrastructure
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                State-of-the-Art Facilities
              </h2>
              <p className="text-primary-foreground/80 leading-relaxed mb-8">
                Our hospital is equipped with the latest dental technology to ensure 
                accurate diagnosis and comfortable treatments.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  "Digital X-Ray & OPG",
                  "3D CBCT Scanner",
                  "CAD/CAM System",
                  "Laser Dentistry",
                  "Intraoral Cameras",
                  "Digital Smile Design",
                  "Sterilization Center",
                  "Sedation Facility",
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img
                src="https://images.unsplash.com/photo-1629909615184-74f495363b67?w=400&h=300&fit=crop"
                alt="Treatment Room"
                className="rounded-xl"
              />
              <img
                src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&h=300&fit=crop"
                alt="Dental Chair"
                className="rounded-xl mt-8"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader
            badge="Our Journey"
            title="25 Years of Transforming Smiles"
            description="A timeline of our growth and achievements over the years."
          />
          <div className="mt-12 max-w-3xl mx-auto">
            {milestones.map((milestone, index) => (
              <div key={milestone.year} className="relative pl-8 pb-8 last:pb-0">
                <div className="absolute left-0 top-0 w-px h-full bg-border">
                  <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background" />
                </div>
                <div className="ml-6">
                  <span className="text-sm font-semibold text-primary">{milestone.year}</span>
                  <h3 className="text-lg font-semibold text-foreground mt-1">{milestone.title}</h3>
                  <p className="text-muted-foreground mt-1">{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <SectionHeader
            badge="Certifications"
            title="Accreditations & Memberships"
            description="We adhere to the highest standards of quality and safety in dental care."
          />
          <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {certifications.map((cert, index) => (
              <div
                key={cert}
                className="bg-card p-4 rounded-xl border text-center hover:shadow-soft transition-shadow"
              >
                <Award className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">{cert}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding">
        <div className="container-custom text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Ready to Experience the SmileCare Difference?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Book your appointment today and discover why thousands of patients trust us with their smiles.
          </p>
          <Link to="/appointment">
            <Button size="lg" className="btn-shine">
              Book Your Appointment
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
