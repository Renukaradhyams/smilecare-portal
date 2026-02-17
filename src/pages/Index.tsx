import { Link } from "react-router-dom";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect, useCallback } from "react";
import { 
  ArrowRight, 
  Shield, 
  Clock, 
  Users, 
  Award,
  Phone,
  Stethoscope,
  Smile,
  HeartPulse,
  Sparkles,
  Baby,
  Syringe,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { ServiceCard } from "@/components/ui/service-card";
import { DoctorCard } from "@/components/ui/doctor-card";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { SEOHead } from "@/components/SEOHead";
import { StatisticsSection } from "@/components/sections/StatisticsSection";
import { HygieneSection } from "@/components/sections/HygieneSection";
import { PatientJourneySection } from "@/components/sections/PatientJourneySection";
import { BeforeAfterSection } from "@/components/sections/BeforeAfterSection";
import { InsurancePartnersSection } from "@/components/sections/InsurancePartnersSection";
import heroImage from "@/assets/hero-dental.jpg";

const heroSlides = [
  {
    image: heroImage,
    title: "Your Smile is Our",
    highlight: "Top Priority",
    description: "Experience world-class dental care with our team of expert dentists. From routine check-ups to advanced treatments, we're here to give you the perfect smile you deserve.",
  },
  {
    image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1600&h=900&fit=crop",
    title: "Advanced Dental",
    highlight: "Technology",
    description: "State-of-the-art equipment and cutting-edge techniques for precise, painless treatments. Your comfort is our priority.",
  },
  {
    image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1600&h=900&fit=crop",
    title: "Expert Care for",
    highlight: "Every Smile",
    description: "Our team of 20+ specialists brings decades of experience to deliver personalized dental solutions for the whole family.",
  },
];

const features = [
  { icon: Shield, title: "Advanced Technology", description: "State-of-the-art equipment for precise treatment" },
  { icon: Clock, title: "Flexible Hours", description: "Extended hours to fit your busy schedule" },
  { icon: Users, title: "Expert Team", description: "Highly qualified dentists with years of experience" },
  { icon: Award, title: "Quality Care", description: "Committed to providing the best dental care" },
];

const services = [
  { icon: Stethoscope, title: "General Dentistry", description: "Comprehensive dental check-ups, cleanings, and preventive care for the whole family." },
  { icon: HeartPulse, title: "Root Canal Treatment", description: "Pain-free root canal therapy to save your natural teeth and relieve discomfort." },
  { icon: Smile, title: "Braces & Aligners", description: "Straighten your teeth with modern braces or invisible aligners for a perfect smile." },
  { icon: Syringe, title: "Dental Implants", description: "Permanent tooth replacement solutions that look and feel like natural teeth." },
  { icon: Baby, title: "Pediatric Dentistry", description: "Gentle dental care specifically designed for children in a friendly environment." },
  { icon: Sparkles, title: "Cosmetic Dentistry", description: "Transform your smile with veneers, bonding, and smile makeover treatments." },
];

const doctors = [
  {
    name: "Dr. Priya Sharma",
    specialization: "Orthodontist",
    qualification: "BDS, MDS (Orthodontics)",
    experience: "15+ Years",
    availability: "Mon-Sat",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=500&fit=crop",
  },
  {
    name: "Dr. Rajesh Kumar",
    specialization: "Endodontist",
    qualification: "BDS, MDS (Endodontics)",
    experience: "12+ Years",
    availability: "Mon-Fri",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=500&fit=crop",
  },
  {
    name: "Dr. Anita Desai",
    specialization: "Implantologist",
    qualification: "BDS, MDS, FICOI",
    experience: "10+ Years",
    availability: "Tue-Sat",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=500&fit=crop",
  },
];

const testimonials = [
  {
    name: "Rahul Mehta",
    location: "Mumbai",
    rating: 5,
    text: "Exceptional service! Dr. Sharma fixed my alignment issues with Invisalign. The staff is friendly and the clinic is spotlessly clean. Highly recommended!",
  },
  {
    name: "Sneha Patel",
    location: "Pune",
    rating: 5,
    text: "I was terrified of root canals, but Dr. Kumar made the entire process painless. The technology they use is truly world-class. Thank you SmileCare!",
  },
  {
    name: "Amit Singh",
    location: "Delhi",
    rating: 5,
    text: "Got my dental implants done here and the results are amazing! Natural looking and comfortable. The team is professional and caring.",
  },
];

function HeroCarousel() {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % heroSlides.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(next, 6000);
    return () => clearInterval(interval);
  }, [next]);

  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden">
      {/* Background images */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 1, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <img
            src={heroSlides[current].image}
            alt="SmileCare Dental"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Decorative accent line */}
      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-primary via-accent to-transparent z-10" />

      {/* Content */}
      <div className="container-custom relative z-10 py-20">
        <div className="max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div key={current}>
              <motion.span 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary/20 backdrop-blur-md rounded-full text-sm font-semibold mb-6 text-primary-foreground border border-primary-foreground/10"
              >
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                Welcome to SmileCare Dental Hospital
              </motion.span>
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl md:text-5xl lg:text-7xl font-extrabold text-background mb-6 leading-[1.1]"
              >
                {heroSlides[current].title}
                <span className="block mt-2 gradient-text drop-shadow-lg">{heroSlides[current].highlight}</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-lg md:text-xl text-background/80 mb-10 leading-relaxed max-w-xl"
              >
                {heroSlides[current].description}
              </motion.p>
            </motion.div>
          </AnimatePresence>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link to="/appointment">
              <Button size="lg" className="btn-shine text-lg px-8 py-6 rounded-2xl bg-gradient-to-r from-primary to-accent border-0 shadow-lg hover:shadow-xl transition-shadow">
                Book Appointment
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/services">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6 rounded-2xl border-2 border-background/40 bg-background/10 text-background hover:bg-background/20 backdrop-blur-sm transition-all font-semibold">
                Our Services
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="flex items-center gap-6 mt-12"
          >
            <a href="tel:+919876543210" className="flex items-center gap-2 bg-background/10 backdrop-blur-md rounded-full px-5 py-2.5 border border-background/10 hover:bg-background/20 transition-colors">
              <Phone className="h-5 w-5 text-accent" />
              <span className="text-background font-semibold">+91 98765 43210</span>
            </a>
            <span className="text-background/70 hidden sm:block text-sm">24/7 Emergency Care Available</span>
          </motion.div>
        </div>
      </div>

      {/* Carousel controls */}
      <div className="absolute bottom-10 right-10 z-20 flex items-center gap-3">
        <motion.button 
          whileHover={{ scale: 1.1 }} 
          whileTap={{ scale: 0.9 }}
          onClick={prev}
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-background/10 backdrop-blur-md text-background hover:bg-background/20 transition-colors border border-background/10"
        >
          <ChevronLeft className="h-5 w-5" />
        </motion.button>
        <div className="flex gap-2">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2.5 rounded-full transition-all duration-500 ${
                i === current ? "w-10 bg-accent" : "w-2.5 bg-background/30 hover:bg-background/50"
              }`}
            />
          ))}
        </div>
        <motion.button 
          whileHover={{ scale: 1.1 }} 
          whileTap={{ scale: 0.9 }}
          onClick={next}
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-background/10 backdrop-blur-md text-background hover:bg-background/20 transition-colors border border-background/10"
        >
          <ChevronRight className="h-5 w-5" />
        </motion.button>
      </div>
    </section>
  );
}

export default function Index() {
  const heroRef = useRef(null);

  return (
    <Layout>
      <SEOHead 
        title="Best Dental Hospital in Mumbai"
        description="SmileCare Dental Hospital offers world-class dental care in Mumbai. Expert dentists, advanced technology, and compassionate care for all your dental needs."
      />

      {/* 3D Hero Carousel */}
      <HeroCarousel />

      {/* Features Section - Floating glass cards */}
      <section className="py-16 relative bg-blobs">
        <div className="container-custom relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.03 }}
                className="glass-card-strong rounded-2xl p-6 flex items-start gap-4 transition-all duration-500 hover:shadow-3d"
              >
                <motion.div 
                  className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg"
                  whileHover={{ rotate: 5, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <feature.icon className="h-7 w-7" />
                </motion.div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Preview - 3D depth */}
      <section className="section-padding relative">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-3d">
                <img
                  src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&h=600&fit=crop"
                  alt="SmileCare Reception"
                  className="w-full h-[400px] lg:h-[500px] object-cover"
                />
                {/* Glassmorphism overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent" />
              </div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="absolute -bottom-6 -right-6 glass-card-strong p-6 rounded-2xl shadow-3d hidden md:block"
              >
                <p className="text-4xl font-bold gradient-text">25+</p>
                <p className="text-sm text-muted-foreground">Years of Excellence</p>
              </motion.div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <SectionHeader
                badge="About Us"
                title="Trusted Dental Care Since 1999"
                description="At SmileCare Dental Hospital, we believe everyone deserves a healthy, beautiful smile. Our mission is to provide comprehensive dental care with compassion, expertise, and cutting-edge technology."
                align="left"
              />
              <div className="mt-8 space-y-4">
                {[
                  "State-of-the-art facilities with latest dental technology",
                  "Team of 15+ specialized and experienced dentists",
                  "Comfortable and anxiety-free treatment environment",
                  "Affordable treatment plans with easy payment options",
                ].map((item, index) => (
                  <motion.div 
                    key={index} 
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-success to-accent text-success-foreground shadow-sm">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-muted-foreground">{item}</span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-8">
                <Link to="/about">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button variant="outline" size="lg" className="group rounded-xl border-primary/30 hover:bg-primary/5">
                      Learn More About Us
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </motion.div>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Section - 3D floating cards */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom relative z-10">
          <SectionHeader
            badge="Our Services"
            title="Comprehensive Dental Care"
            description="From preventive care to advanced treatments, we offer a full range of dental services to keep your smile healthy and beautiful."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <ServiceCard
                key={service.title}
                icon={service.icon}
                title={service.title}
                description={service.description}
                variant={index === 0 ? "featured" : "default"}
              />
            ))}
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-12 text-center"
          >
            <Link to="/services">
              <Button size="lg" className="btn-shine btn-glow rounded-xl bg-gradient-to-r from-primary to-accent border-0">
                View All Services
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Statistics Section */}
      <StatisticsSection />

      {/* Patient Journey Section */}
      <PatientJourneySection />

      {/* Doctors Section */}
      <section className="section-padding relative">
        <div className="container-custom">
          <SectionHeader
            badge="Our Team"
            title="Meet Our Expert Dentists"
            description="Our team of highly qualified dental specialists are committed to providing you with the best care possible."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {doctors.map((doctor, index) => (
              <motion.div
                key={doctor.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <DoctorCard {...doctor} />
              </motion.div>
            ))}
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <Link to="/doctors">
              <Button variant="outline" size="lg" className="rounded-xl border-primary/30 hover:bg-primary/5">
                View All Doctors
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Hygiene Section */}
      <HygieneSection />

      {/* Before/After Section */}
      <BeforeAfterSection />

      {/* Testimonials Section */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom relative z-10">
          <SectionHeader
            badge="Testimonials"
            title="What Our Patients Say"
            description="Don't just take our word for it. Here's what our patients have to say about their experience at SmileCare."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <TestimonialCard {...testimonial} />
              </motion.div>
            ))}
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <Link to="/testimonials">
              <Button variant="outline" size="lg" className="rounded-xl border-primary/30 hover:bg-primary/5">
                Read More Reviews
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Insurance Partners Section */}
      <InsurancePartnersSection />

      {/* CTA Section */}
      <section className="section-padding">
        <div className="container-custom">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative bg-gradient-to-br from-foreground via-foreground to-foreground/95 rounded-3xl overflow-hidden p-8 md:p-12 lg:p-16 shadow-3d"
          >
            {/* Dot pattern */}
            <div className="absolute inset-0 opacity-[0.03]">
              <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--background)) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
            </div>
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/20 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-accent/15 rounded-full blur-[80px]" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10">
              <div className="flex-1">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-background mb-4">
                  Ready for Your <span className="gradient-text">Best Smile?</span>
                </h2>
                <p className="text-lg text-background/70 mb-8 max-w-xl">
                  Book your appointment today and take the first step towards a healthier, brighter smile. 
                  Our friendly team is ready to welcome you.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to="/appointment">
                    <Button size="lg" variant="secondary" className="btn-shine text-lg px-8 py-6 rounded-2xl shadow-lg font-semibold">
                      Book Appointment
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <a href="tel:+919876543210">
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <Button size="lg" className="text-lg px-8 py-6 rounded-2xl bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg font-semibold">
                        <Phone className="mr-2 h-5 w-5" />
                        Call Now — 24/7
                      </Button>
                    </motion.div>
                  </a>
                </div>
              </div>
              {/* Stats mini */}
              <div className="grid grid-cols-2 gap-4 flex-shrink-0">
                {[
                  { val: "50K+", label: "Happy Patients" },
                  { val: "25+", label: "Years" },
                  { val: "20+", label: "Specialists" },
                  { val: "24/7", label: "Emergency" },
                ].map((item) => (
                  <div key={item.label} className="bg-background/5 backdrop-blur-sm border border-background/10 rounded-2xl p-5 text-center min-w-[120px]">
                    <p className="text-2xl font-extrabold text-background">{item.val}</p>
                    <p className="text-xs text-background/60 mt-1">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
