import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Linkedin } from "lucide-react";
import { motion } from "framer-motion";

const quickLinks = [
  { name: "About Us", href: "/about" },
  { name: "Our Services", href: "/services" },
  { name: "Meet Our Doctors", href: "/doctors" },
  { name: "Book Appointment", href: "/appointment" },
  { name: "Gallery", href: "/gallery" },
  { name: "Contact Us", href: "/contact" },
];

const services = [
  { name: "General Dentistry", href: "/services#general" },
  { name: "Root Canal Treatment", href: "/services#rootcanal" },
  { name: "Dental Implants", href: "/services#implants" },
  { name: "Braces & Aligners", href: "/services#braces" },
  { name: "Cosmetic Dentistry", href: "/services#cosmetic" },
  { name: "Teeth Whitening", href: "/services#whitening" },
];

const socialIcons = [
  { Icon: Facebook, label: "Facebook" },
  { Icon: Instagram, label: "Instagram" },
  { Icon: Twitter, label: "Twitter" },
  { Icon: Linkedin, label: "LinkedIn" },
];

export function Footer() {
  return (
    <footer className="relative bg-foreground text-background/90 overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-1/4 w-80 h-80 rounded-full bg-primary/10 blur-[100px]" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-accent/10 blur-[100px]" />

      {/* Emergency banner - 3D glassmorphism */}
      <div className="relative bg-gradient-to-r from-primary via-primary to-accent py-5">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxIiBmaWxsPSJ3aGl0ZSIgb3BhY2l0eT0iMC4xIi8+PC9zdmc+')] opacity-30" />
        <div className="container-custom relative">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <motion.div 
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-foreground/20 backdrop-blur-sm"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Phone className="h-7 w-7 text-primary-foreground" />
              </motion.div>
              <div>
                <p className="text-sm text-primary-foreground/80">24/7 Emergency</p>
                <p className="text-xl font-bold text-primary-foreground">+91 98765 43210</p>
              </div>
            </div>
            <p className="text-primary-foreground/90 text-center md:text-right font-medium">
              Dental emergency? We're here to help around the clock!
            </p>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="container-custom py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold text-xl shadow-lg">
                S
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-background">SmileCare</span>
                <span className="text-xs text-background/60">Dental Hospital</span>
              </div>
            </Link>
            <p className="text-background/70 text-sm leading-relaxed">
              Your trusted partner for comprehensive dental care. We combine expertise with compassion to give you the smile you deserve.
            </p>
            <div className="flex items-center gap-3">
              {socialIcons.map(({ Icon, label }, index) => (
                <motion.a
                  key={label}
                  href="#"
                  whileHover={{ y: -4, scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-background/10 hover:bg-gradient-to-br hover:from-primary hover:to-accent transition-all duration-300 backdrop-blur-sm border border-background/5"
                >
                  <Icon className="h-5 w-5" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold text-background mb-6">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-background/70 hover:text-primary transition-colors text-sm hover:translate-x-1 inline-block duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold text-background mb-6">Our Services</h3>
            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service.name}>
                  <Link
                    to={service.href}
                    className="text-background/70 hover:text-primary transition-colors text-sm hover:translate-x-1 inline-block duration-200"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold text-background mb-6">Contact Info</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20 flex-shrink-0 mt-0.5">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <span className="text-background/70 text-sm">
                  123 Health Street, Andheri West, Mumbai, Maharashtra 400053
                </span>
              </li>
              <li className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20 flex-shrink-0">
                  <Phone className="h-4 w-4 text-primary" />
                </div>
                <span className="text-background/70 text-sm">+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20 flex-shrink-0">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                <span className="text-background/70 text-sm">info@smilecare.in</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20 flex-shrink-0 mt-0.5">
                  <Clock className="h-4 w-4 text-primary" />
                </div>
                <div className="text-background/70 text-sm">
                  <p>Mon - Sat: 9:00 AM - 8:00 PM</p>
                  <p>Sunday: Emergency Only</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-background/10">
        <div className="container-custom py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-background/60">
            <p>© {new Date().getFullYear()} SmileCare Dental Hospital. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link>
              <Link to="/testimonials" className="hover:text-primary transition-colors">Testimonials</Link>
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
