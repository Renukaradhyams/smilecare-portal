import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { 
  ArrowRight, 
  Target, 
  Eye, 
  Heart,
  Award,
  CheckCircle,
  Users,
  Zap,
  Star,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { SEOHead } from "@/components/SEOHead";

function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

const values = [
  { icon: Heart, title: "Patient-First Care", description: "Every decision we make is centered around our patients' wellbeing and comfort." },
  { icon: Award, title: "Excellence", description: "We strive for excellence in every treatment, ensuring the highest quality of care." },
  { icon: Users, title: "Compassion", description: "We understand dental anxiety and treat every patient with empathy and kindness." },
  { icon: Zap, title: "Innovation", description: "We stay at the forefront of dental technology to provide the best treatments." },
];

const stats = [
  { value: 25, suffix: "+", label: "Years Experience", icon: Clock },
  { value: 10000, suffix: "+", label: "Happy Patients", icon: Star },
  { value: 20, suffix: "+", label: "Expert Dentists", icon: Users },
  { value: 50000, suffix: "+", label: "Treatments Done", icon: Award },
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
        description="Learn about SmileCare Dental Hospital's 25+ years of excellence in dental care."
      />

      {/* Hero Section - 3D */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1600&h=900&fit=crop"
            alt=""
            className="w-full h-full object-cover opacity-8"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-primary/5" />
        </div>
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-primary/10 blur-[100px] animate-blob" />
        <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-accent/10 blur-[100px] animate-blob-delay-2" />
        <div className="container-custom relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-5 py-2 bg-gradient-to-r from-primary/10 to-accent/10 text-primary rounded-full text-sm font-semibold mb-6 border border-primary/20">
              About SmileCare
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Caring for Your Smile <span className="gradient-text">Since 1999</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              For over 25 years, SmileCare Dental Hospital has been at the forefront of 
              dental excellence, combining advanced technology with compassionate care 
              to create beautiful, healthy smiles.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Floating Stats */}
      <section className="py-12 -mt-8">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -6, scale: 1.03 }}
                className="glass-card-strong rounded-2xl p-6 text-center shadow-3d"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground mx-auto mb-3 shadow-lg">
                  <stat.icon className="h-6 w-6" />
                </div>
                <p className="text-3xl md:text-4xl font-bold gradient-text">
                  <CountUp target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story - 3D split layout */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <SectionHeader badge="Our Story" title="A Legacy of Excellence in Dental Care" align="left" />
              <div className="mt-6 space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  SmileCare Dental Hospital was founded in 1999 by Dr. Vikram Shah with a simple 
                  yet powerful vision: to provide world-class dental care that is accessible, 
                  comfortable, and transformative.
                </p>
                <p>
                  What started as a small clinic with just two dental chairs has grown into one 
                  of the most trusted dental hospitals in India with 15+ specialized dentists 
                  and state-of-the-art facilities.
                </p>
                <p>
                  Our journey has been marked by continuous innovation, from being early adopters 
                  of digital dentistry to implementing painless treatment protocols that have 
                  changed how patients experience dental care.
                </p>
              </div>
              <div className="mt-8">
                <Link to="/appointment">
                  <Button size="lg" className="btn-shine btn-glow rounded-xl bg-gradient-to-r from-primary to-accent border-0">
                    Schedule a Visit
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { src: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&h=500&fit=crop", alt: "SmileCare Clinic" },
                { src: "https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=400&h=500&fit=crop", alt: "Dental Equipment", offset: true },
                { src: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&h=500&fit=crop", alt: "Treatment Room" },
                { src: "https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=400&h=500&fit=crop", alt: "Reception Area", offset: true },
              ].map((img, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.03 }}
                  className={`rounded-2xl overflow-hidden shadow-3d ${img.offset ? "mt-8" : ""}`}
                >
                  <img src={img.src} alt={img.alt} className="h-64 w-full object-cover" />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Vision & Mission - 3D Glass Cards */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom relative z-10">
          <div className="grid md:grid-cols-2 gap-8">
            {[
              { icon: Target, title: "Our Mission", color: "from-primary to-primary/80",
                text: "To provide comprehensive, patient-centered dental care that combines clinical excellence with compassionate service. We are committed to improving the oral health and quality of life of every patient we serve, while making dental care accessible and anxiety-free." },
              { icon: Eye, title: "Our Vision", color: "from-accent to-accent/80",
                text: "To be the most trusted and innovative dental healthcare provider in India, setting the gold standard for patient experience, clinical outcomes, and ethical practice. We envision a world where everyone has access to quality dental care and can smile with confidence." },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                whileHover={{ y: -6 }}
                className="glass-card-strong p-8 md:p-10 rounded-2xl shadow-3d transition-all duration-500"
              >
                <motion.div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-primary-foreground mb-6 shadow-lg`}
                  whileHover={{ rotate: 5, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <item.icon className="h-7 w-7" />
                </motion.div>
                <h3 className="text-2xl font-bold text-foreground mb-4">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values - 3D floating cards */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader
            badge="Our Values"
            title="What Drives Us Every Day"
            description="These core values guide everything we do at SmileCare."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.03 }}
                className="glass-card-strong p-6 rounded-2xl text-center shadow-3d transition-all duration-500"
              >
                <motion.div
                  className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary mx-auto mb-4"
                  whileHover={{ rotate: 10, scale: 1.1 }}
                >
                  <value.icon className="h-7 w-7" />
                </motion.div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Infrastructure - 3D gradient section */}
      <section className="section-padding relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-primary-foreground blur-[80px] animate-blob" />
        </div>
        <div className="container-custom relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <span className="inline-block px-4 py-2 bg-primary-foreground/20 rounded-full text-sm font-medium mb-6 text-primary-foreground backdrop-blur-sm">
                Our Infrastructure
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-primary-foreground">
                State-of-the-Art Facilities
              </h2>
              <p className="text-primary-foreground/80 leading-relaxed mb-8">
                Our hospital is equipped with the latest dental technology to ensure 
                accurate diagnosis and comfortable treatments.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  "Digital X-Ray & OPG", "3D CBCT Scanner", "CAD/CAM System", "Laser Dentistry",
                  "Intraoral Cameras", "Digital Smile Design", "Sterilization Center", "Sedation Facility",
                ].map((item, index) => (
                  <motion.div 
                    key={index} 
                    className="flex items-center gap-2"
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <CheckCircle className="h-5 w-5 text-accent flex-shrink-0" />
                    <span className="text-sm text-primary-foreground">{item}</span>
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <motion.div whileHover={{ scale: 1.03 }} className="rounded-2xl overflow-hidden shadow-3d">
                <img src="https://images.unsplash.com/photo-1629909615184-74f495363b67?w=400&h=300&fit=crop" alt="Treatment Room" className="w-full h-full object-cover" />
              </motion.div>
              <motion.div whileHover={{ scale: 1.03 }} className="rounded-2xl overflow-hidden shadow-3d mt-8">
                <img src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&h=300&fit=crop" alt="Dental Chair" className="w-full h-full object-cover" />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline - 3D */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader badge="Our Journey" title="25 Years of Transforming Smiles" description="A timeline of our growth and achievements." />
          <div className="mt-12 max-w-3xl mx-auto">
            {milestones.map((milestone, index) => (
              <motion.div
                key={milestone.year}
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative pl-8 pb-8 last:pb-0"
              >
                <div className="absolute left-0 top-0 w-px h-full bg-gradient-to-b from-primary to-accent">
                  <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-gradient-to-br from-primary to-accent border-4 border-background shadow-lg" />
                </div>
                <div className="ml-6 glass-card-strong p-5 rounded-2xl shadow-3d hover:shadow-xl transition-all duration-300">
                  <span className="text-sm font-semibold gradient-text">{milestone.year}</span>
                  <h3 className="text-lg font-semibold text-foreground mt-1">{milestone.title}</h3>
                  <p className="text-muted-foreground mt-1">{milestone.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications - 3D */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom relative z-10">
          <SectionHeader badge="Certifications" title="Accreditations & Memberships" description="We adhere to the highest standards of quality and safety." />
          <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {certifications.map((cert, index) => (
              <motion.div
                key={cert}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                whileHover={{ y: -4, scale: 1.05 }}
                className="glass-card-strong p-4 rounded-xl text-center shadow-3d transition-all duration-300"
              >
                <Award className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">{cert}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA - 3D */}
      <section className="section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative bg-gradient-to-r from-primary via-primary to-accent rounded-3xl overflow-hidden p-8 md:p-12 lg:p-16 shadow-3d text-center"
          >
            <div className="absolute top-10 right-10 w-32 h-32 rounded-full bg-primary-foreground/10 blur-[40px] animate-blob" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                Ready to Experience the SmileCare Difference?
              </h2>
              <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
                Book your appointment today and discover why thousands of patients trust us.
              </p>
              <Link to="/appointment">
                <Button size="lg" variant="secondary" className="btn-shine text-lg px-8 rounded-xl shadow-lg">
                  Book Your Appointment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
