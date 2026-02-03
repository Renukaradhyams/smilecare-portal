import { Link } from "react-router-dom";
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
  Scissors,
  Sun,
  Syringe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { ServiceCard } from "@/components/ui/service-card";
import { DoctorCard } from "@/components/ui/doctor-card";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import heroImage from "@/assets/hero-dental.jpg";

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

const stats = [
  { value: "25+", label: "Years Experience" },
  { value: "50,000+", label: "Happy Patients" },
  { value: "15+", label: "Expert Dentists" },
  { value: "99%", label: "Success Rate" },
];

export default function Index() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="SmileCare Dental Clinic"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/60 to-transparent" />
        </div>
        <div className="container-custom relative z-10 py-20">
          <div className="max-w-2xl">
            <span className="inline-block px-4 py-2 bg-primary/20 text-primary-foreground rounded-full text-sm font-medium mb-6 animate-fade-up">
              🦷 Welcome to SmileCare Dental Hospital
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-background mb-6 leading-tight animate-fade-up" style={{ animationDelay: "0.1s" }}>
              Your Smile is Our
              <span className="block text-primary">Top Priority</span>
            </h1>
            <p className="text-lg md:text-xl text-background/80 mb-8 leading-relaxed animate-fade-up" style={{ animationDelay: "0.2s" }}>
              Experience world-class dental care with our team of expert dentists. 
              From routine check-ups to advanced treatments, we're here to give you 
              the perfect smile you deserve.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 animate-fade-up" style={{ animationDelay: "0.3s" }}>
              <Link to="/appointment">
                <Button size="lg" className="btn-shine text-lg px-8 py-6">
                  Book Appointment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/services">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 bg-background/10 border-background/30 text-background hover:bg-background/20">
                  Our Services
                </Button>
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-10 animate-fade-up" style={{ animationDelay: "0.4s" }}>
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                <span className="text-background font-medium">+91 98765 43210</span>
              </div>
              <span className="text-background/50">|</span>
              <span className="text-background/80">24/7 Emergency Care</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/50">
        <div className="container-custom">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="flex items-start gap-4 p-6 bg-card rounded-xl border transition-all duration-300 hover:shadow-soft hover:border-primary/30 animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <feature.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&h=600&fit=crop"
                  alt="SmileCare Reception"
                  className="w-full h-[400px] lg:h-[500px] object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-primary text-primary-foreground p-6 rounded-2xl shadow-lg hidden md:block">
                <p className="text-4xl font-bold">25+</p>
                <p className="text-sm opacity-90">Years of Excellence</p>
              </div>
            </div>
            <div>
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
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-success text-success-foreground">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-muted-foreground">{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link to="/about">
                  <Button variant="outline" size="lg" className="group">
                    Learn More About Us
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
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
                className="animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              />
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/services">
              <Button size="lg" className="btn-shine">
                View All Services
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-4xl md:text-5xl font-bold text-primary-foreground mb-2">
                  {stat.value}
                </p>
                <p className="text-primary-foreground/80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors Section */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader
            badge="Our Team"
            title="Meet Our Expert Dentists"
            description="Our team of highly qualified dental specialists are committed to providing you with the best care possible."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {doctors.map((doctor, index) => (
              <DoctorCard
                key={doctor.name}
                {...doctor}
                className="animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              />
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/doctors">
              <Button variant="outline" size="lg">
                View All Doctors
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <SectionHeader
            badge="Testimonials"
            title="What Our Patients Say"
            description="Don't just take our word for it. Here's what our patients have to say about their experience at SmileCare."
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <TestimonialCard
                key={testimonial.name}
                {...testimonial}
                className="animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              />
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/testimonials">
              <Button variant="outline" size="lg">
                Read More Reviews
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="relative bg-gradient-to-r from-primary to-accent rounded-3xl overflow-hidden p-8 md:p-12 lg:p-16">
            <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
              <svg viewBox="0 0 200 200" className="w-full h-full">
                <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="2" fill="none" className="text-primary-foreground" />
                <circle cx="100" cy="100" r="60" stroke="currentColor" strokeWidth="2" fill="none" className="text-primary-foreground" />
                <circle cx="100" cy="100" r="40" stroke="currentColor" strokeWidth="2" fill="none" className="text-primary-foreground" />
              </svg>
            </div>
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
                Ready for Your Best Smile?
              </h2>
              <p className="text-lg text-primary-foreground/90 mb-8">
                Book your appointment today and take the first step towards a healthier, brighter smile. 
                Our friendly team is ready to welcome you.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/appointment">
                  <Button size="lg" variant="secondary" className="btn-shine text-lg px-8">
                    Book Appointment
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <a href="tel:+919876543210">
                  <Button size="lg" variant="outline" className="text-lg px-8 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                    <Phone className="mr-2 h-5 w-5" />
                    Call Now
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
