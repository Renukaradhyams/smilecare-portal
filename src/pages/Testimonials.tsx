import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { TestimonialSlider } from "@/components/TestimonialSlider";
import { SEOHead } from "@/components/SEOHead";

const testimonials = [
  {
    name: "Rahul Mehta",
    location: "Mumbai",
    rating: 5,
    text: "Exceptional service! Dr. Sharma fixed my alignment issues with Invisalign. The staff is incredibly friendly and the clinic is spotlessly clean. The entire treatment process was smooth and the results exceeded my expectations. Highly recommended for anyone looking for quality dental care!",
  },
  {
    name: "Sneha Patel",
    location: "Pune",
    rating: 5,
    text: "I was terrified of root canals, but Dr. Kumar made the entire process completely painless. The technology they use is truly world-class. The anesthesia was gentle and I didn't feel a thing during the procedure. Thank you SmileCare for changing my perception of dental treatments!",
  },
  {
    name: "Amit Singh",
    location: "Delhi",
    rating: 5,
    text: "Got my dental implants done here and the results are absolutely amazing! They look and feel completely natural. Dr. Desai explained every step of the procedure and made sure I was comfortable throughout. The best investment I've made for my smile.",
  },
  {
    name: "Priyanka Reddy",
    location: "Hyderabad",
    rating: 5,
    text: "The pediatric dental team is wonderful! My kids were nervous about their first dental visit, but Dr. Nair made it such a fun experience for them. Now they actually look forward to their dental check-ups. Grateful for such a child-friendly approach.",
  },
  {
    name: "Vikram Joshi",
    location: "Bangalore",
    rating: 5,
    text: "Had my wisdom tooth extraction done here. I was dreading it, but the oral surgery team was incredibly professional. The recovery was faster than expected and they provided excellent post-operative care. Will definitely recommend to friends and family.",
  },
  {
    name: "Meera Krishnan",
    location: "Chennai",
    rating: 5,
    text: "Completed my smile makeover at SmileCare and I couldn't be happier! The cosmetic dentistry team understood exactly what I wanted and delivered beyond my expectations. The veneers look so natural that no one can tell they're not my real teeth.",
  },
  {
    name: "Arjun Sharma",
    location: "Ahmedabad",
    rating: 5,
    text: "I've been coming to SmileCare for regular check-ups for the past 3 years. Their preventive care approach has helped me maintain excellent oral health. The staff remembers me by name and the appointments are always on time. Five stars!",
  },
  {
    name: "Kavitha Menon",
    location: "Kochi",
    rating: 5,
    text: "The teeth whitening treatment was quick and effective. I saw visible results in just one session! The staff was professional and made sure I was comfortable throughout. Great value for the quality of service provided.",
  },
  {
    name: "Sanjay Kapoor",
    location: "Jaipur",
    rating: 5,
    text: "Dr. Patel performed my gum surgery and the results have been life-changing. I no longer have sensitivity issues and my gums look healthy again. The follow-up care was exceptional. Truly grateful for the entire team's dedication.",
  },
];

export default function Testimonials() {
  return (
    <Layout>
      <SEOHead 
        title="Patient Testimonials"
        description="Read what our patients say about their experience at SmileCare Dental Hospital. Real reviews from real patients."
      />

      {/* Hero */}
      <section className="relative py-16 md:py-20 bg-gradient-to-br from-secondary via-background to-secondary/50">
        <div className="container-custom">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              Testimonials
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              What Our Patients Say
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Don't just take our word for it. Read what our patients have to say 
              about their experience at SmileCare Dental Hospital.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-primary">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "50,000+", label: "Happy Patients" },
              { value: "4.9/5", label: "Average Rating" },
              { value: "99%", label: "Would Recommend" },
              { value: "2000+", label: "Google Reviews" },
            ].map((stat, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <p className="text-3xl md:text-4xl font-bold text-primary-foreground mb-1">
                  {stat.value}
                </p>
                <p className="text-primary-foreground/80 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Testimonials Slider */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <SectionHeader
            badge="Featured Reviews"
            title="Hear From Our Patients"
            description="Swipe through to see what our patients are saying"
          />
          <div className="mt-8">
            <TestimonialSlider testimonials={testimonials.slice(0, 5)} />
          </div>
        </div>
      </section>

      {/* Testimonials Grid */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader
            badge="All Reviews"
            title="More Patient Stories"
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <TestimonialCard {...testimonial} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom text-center">
          <SectionHeader
            badge="Join Our Family"
            title="Ready to Experience the Difference?"
            description="Book your appointment today and discover why thousands of patients trust SmileCare with their smiles."
          />
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8"
          >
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
