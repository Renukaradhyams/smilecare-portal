import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Linkedin } from "lucide-react";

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

export function Footer() {
  return (
    <footer className="bg-foreground text-background/90">
      {/* Emergency banner */}
      <div className="bg-primary py-4">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-foreground/20 animate-pulse-soft">
                <Phone className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-primary-foreground/80">24/7 Emergency</p>
                <p className="text-xl font-bold text-primary-foreground">+91 98765 43210</p>
              </div>
            </div>
            <p className="text-primary-foreground/90 text-center md:text-right">
              Dental emergency? We're here to help around the clock!
            </p>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="container-custom py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-xl">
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
              {[Facebook, Instagram, Twitter, Linkedin].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-background/10 hover:bg-primary transition-colors"
                >
                  <Icon className="h-5 w-5" />
                </a>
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
                    className="text-background/70 hover:text-primary transition-colors text-sm"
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
                    className="text-background/70 hover:text-primary transition-colors text-sm"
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
                <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-background/70 text-sm">
                  123 Health Street, Andheri West, Mumbai, Maharashtra 400053
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary flex-shrink-0" />
                <span className="text-background/70 text-sm">+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary flex-shrink-0" />
                <span className="text-background/70 text-sm">info@smilecare.in</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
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
