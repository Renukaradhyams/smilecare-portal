import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  ArrowRight,
  Stethoscope,
  HeartPulse,
  Smile,
  Syringe,
  Baby,
  Sparkles,
  Sun,
  Scissors,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { ServiceTimeline } from "@/components/ServiceTimeline";
import { SEOHead } from "@/components/SEOHead";

const services = [
  {
    id: "general",
    icon: Stethoscope,
    title: "General Dentistry",
    shortDesc: "Comprehensive dental check-ups, cleanings, and preventive care.",
    description: "Our general dentistry services form the foundation of good oral health. We focus on prevention, early detection, and treatment of dental issues to keep your smile healthy for life.",
    procedures: [
      "Comprehensive dental examinations",
      "Professional teeth cleaning (scaling)",
      "Dental fillings and restorations",
      "Gum disease treatment",
      "Oral cancer screening",
      "Dental sealants",
    ],
    timeline: [
      { title: "Initial Examination", description: "Complete oral health assessment and X-rays" },
      { title: "Treatment Planning", description: "Discuss findings and recommended treatments" },
      { title: "Procedure", description: "Perform necessary treatments with comfort measures" },
      { title: "Follow-up Care", description: "Schedule regular check-ups and maintenance" },
    ],
    image: "https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=600&h=400&fit=crop",
  },
  {
    id: "rootcanal",
    icon: HeartPulse,
    title: "Root Canal Treatment",
    shortDesc: "Pain-free root canal therapy to save your natural teeth.",
    description: "Modern root canal treatment is nothing like old stereotypes. Using advanced techniques and anesthesia, we make the procedure comfortable while saving your natural tooth from extraction.",
    procedures: [
      "Single visit root canal",
      "Multi-rooted tooth treatment",
      "Re-treatment of failed root canals",
      "Apicoectomy (surgical root canal)",
      "Post and core buildup",
      "Crown placement",
    ],
    timeline: [
      { title: "Diagnosis", description: "X-ray and examination to assess damage" },
      { title: "Anesthesia", description: "Numb the area for a pain-free experience" },
      { title: "Cleaning & Shaping", description: "Remove infected tissue and clean canals" },
      { title: "Filling & Sealing", description: "Fill and seal the tooth permanently" },
    ],
    image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=600&h=400&fit=crop",
  },
  {
    id: "braces",
    icon: Smile,
    title: "Braces & Aligners",
    shortDesc: "Straighten your teeth with modern orthodontic solutions.",
    description: "Whether you prefer traditional braces or invisible aligners, our orthodontic specialists can help you achieve perfectly aligned teeth and a beautiful smile at any age.",
    procedures: [
      "Metal braces",
      "Ceramic (tooth-colored) braces",
      "Self-ligating braces",
      "Invisalign clear aligners",
      "Lingual braces",
      "Retainers and maintenance",
    ],
    timeline: [
      { title: "Consultation", description: "Assessment and 3D scan of your teeth" },
      { title: "Treatment Plan", description: "Custom plan with expected timeline" },
      { title: "Active Treatment", description: "Regular adjustments and monitoring" },
      { title: "Retention", description: "Retainers to maintain your new smile" },
    ],
    image: "https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=600&h=400&fit=crop",
  },
  {
    id: "implants",
    icon: Syringe,
    title: "Dental Implants",
    shortDesc: "Permanent tooth replacement that looks and feels natural.",
    description: "Dental implants are the gold standard for replacing missing teeth. They provide a permanent, natural-looking solution that functions just like your own teeth.",
    procedures: [
      "Single tooth implants",
      "Multiple tooth implants",
      "All-on-4 / All-on-6",
      "Implant-supported dentures",
      "Bone grafting",
      "Sinus lift procedures",
    ],
    timeline: [
      { title: "Evaluation", description: "3D imaging and bone density assessment" },
      { title: "Implant Placement", description: "Surgical placement of titanium post" },
      { title: "Healing Period", description: "3-6 months for bone integration" },
      { title: "Crown Placement", description: "Attach custom-made crown" },
    ],
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&h=400&fit=crop",
  },
  {
    id: "pediatric",
    icon: Baby,
    title: "Pediatric Dentistry",
    shortDesc: "Gentle dental care designed specifically for children.",
    description: "Our pediatric dental team creates a fun, friendly environment that helps children feel comfortable while receiving the best dental care. We focus on prevention and education.",
    procedures: [
      "Child dental check-ups",
      "Fluoride treatments",
      "Dental sealants",
      "Space maintainers",
      "Early orthodontic assessment",
      "Behavior management",
    ],
    timeline: [
      { title: "Fun Introduction", description: "Meet the team in a friendly setting" },
      { title: "Gentle Examination", description: "Kid-friendly check-up and cleaning" },
      { title: "Education", description: "Teach proper brushing techniques" },
      { title: "Preventive Care", description: "Apply sealants and fluoride" },
    ],
    image: "https://images.unsplash.com/photo-1489710437720-ebb67ec84dd2?w=600&h=400&fit=crop",
  },
  {
    id: "cosmetic",
    icon: Sparkles,
    title: "Cosmetic Dentistry",
    shortDesc: "Transform your smile with advanced aesthetic treatments.",
    description: "Our cosmetic dentistry services can dramatically improve the appearance of your smile. From minor touch-ups to complete smile makeovers, we help you achieve the look you've always wanted.",
    procedures: [
      "Porcelain veneers",
      "Dental bonding",
      "Smile makeovers",
      "Gum contouring",
      "Tooth reshaping",
      "Digital smile design",
    ],
    timeline: [
      { title: "Smile Analysis", description: "Digital imaging and design consultation" },
      { title: "Treatment Plan", description: "Preview your new smile with mockups" },
      { title: "Preparation", description: "Prepare teeth for veneers/bonding" },
      { title: "Final Placement", description: "Attach permanent restorations" },
    ],
    image: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=600&h=400&fit=crop",
  },
  {
    id: "whitening",
    icon: Sun,
    title: "Teeth Whitening",
    shortDesc: "Professional whitening for a brighter, more confident smile.",
    description: "Our professional teeth whitening treatments can brighten your smile by several shades in just one visit. We offer both in-office and take-home whitening options.",
    procedures: [
      "In-office laser whitening",
      "Zoom whitening",
      "Take-home whitening kits",
      "Internal bleaching",
      "Whitening touch-ups",
      "Maintenance programs",
    ],
    timeline: [
      { title: "Shade Assessment", description: "Determine current and target shade" },
      { title: "Preparation", description: "Clean teeth and protect gums" },
      { title: "Whitening Treatment", description: "Apply gel and activate with light" },
      { title: "Final Result", description: "Reveal your brighter smile" },
    ],
    image: "https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=600&h=400&fit=crop",
  },
  {
    id: "surgery",
    icon: Scissors,
    title: "Oral Surgery",
    shortDesc: "Expert surgical procedures with advanced techniques.",
    description: "Our oral surgeons are trained to perform a wide range of surgical procedures using minimally invasive techniques to ensure faster recovery and better outcomes.",
    procedures: [
      "Wisdom tooth extraction",
      "Impacted tooth removal",
      "Jaw surgery",
      "Cyst removal",
      "Frenectomy",
      "Pre-prosthetic surgery",
    ],
    timeline: [
      { title: "Consultation", description: "X-rays and surgical planning" },
      { title: "Pre-op Preparation", description: "Instructions and sedation options" },
      { title: "Surgery", description: "Minimally invasive procedure" },
      { title: "Recovery", description: "Post-op care and follow-up" },
    ],
    image: "https://images.unsplash.com/photo-1629909615184-74f495363b67?w=600&h=400&fit=crop",
  },
];

export default function Services() {
  return (
    <Layout>
      <SEOHead 
        title="Our Services"
        description="Comprehensive dental services at SmileCare Hospital - general dentistry, root canals, implants, braces, cosmetic dentistry, and more."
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
              Our Services
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Comprehensive Dental Care
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              From routine check-ups to advanced treatments, we offer a complete range of 
              dental services to meet all your oral health needs under one roof.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services List */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="space-y-24">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                id={service.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
                className={`grid lg:grid-cols-2 gap-12 items-start ${
                  index % 2 === 1 ? "lg:flex-row-reverse" : ""
                }`}
              >
                <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                  <motion.div 
                    className="relative rounded-2xl overflow-hidden group"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-[300px] md:h-[400px] object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-4 left-4">
                      <motion.div 
                        className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg"
                        whileHover={{ rotate: 5, scale: 1.1 }}
                      >
                        <service.icon className="h-7 w-7" />
                      </motion.div>
                    </div>
                  </motion.div>

                  {/* Procedure Timeline */}
                  <div className="mt-8">
                    <h4 className="text-lg font-semibold text-foreground mb-4">Treatment Process</h4>
                    <ServiceTimeline steps={service.timeline} />
                  </div>
                </div>
                <div className={index % 2 === 1 ? "lg:order-1" : ""}>
                  <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                    {service.title}
                  </h2>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                    {service.description}
                  </p>
                  <div className="space-y-3 mb-8">
                    <h4 className="font-semibold text-foreground">Procedures Include:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {service.procedures.map((procedure, i) => (
                        <motion.div 
                          key={i} 
                          className="flex items-center gap-2"
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
                          <span className="text-sm text-muted-foreground">{procedure}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  <Link to="/appointment">
                    <Button className="btn-shine">
                      Book Consultation
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-primary">
        <div className="container-custom text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Not Sure Which Treatment You Need?
            </h2>
            <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Book a consultation with our experts. We'll examine your oral health 
              and recommend the best treatment plan for your needs.
            </p>
            <Link to="/appointment">
              <Button size="lg" variant="secondary" className="btn-shine">
                Schedule Consultation
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
