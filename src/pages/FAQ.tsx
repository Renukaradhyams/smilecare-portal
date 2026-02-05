import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { SEOHead } from "@/components/SEOHead";

const faqCategories = [
  {
    title: "General Questions",
    faqs: [
      {
        question: "What are your clinic timings?",
        answer: "SmileCare Dental Hospital is open Monday to Saturday from 9:00 AM to 8:00 PM. On Sundays, we only provide emergency dental services. We recommend booking an appointment in advance to ensure minimal waiting time.",
      },
      {
        question: "How do I book an appointment?",
        answer: "You can book an appointment through our website by visiting the Appointment page, calling us at +91 98765 43210, or sending us a WhatsApp message. Online bookings are confirmed within 24 hours.",
      },
      {
        question: "Do you accept walk-in patients?",
        answer: "Yes, we do accept walk-in patients subject to availability. However, we recommend booking an appointment to minimize your waiting time and ensure you get your preferred time slot with your chosen doctor.",
      },
      {
        question: "What payment methods do you accept?",
        answer: "We accept cash, all major credit/debit cards, UPI payments (GPay, PhonePe, Paytm), and bank transfers. We also offer EMI options for major treatments through select banking partners.",
      },
    ],
  },
  {
    title: "Treatment Related",
    faqs: [
      {
        question: "Is root canal treatment painful?",
        answer: "With modern techniques and anesthesia, root canal treatment is virtually painless. Most patients report that the procedure is no more uncomfortable than getting a filling. We use the latest technology to ensure maximum comfort during the procedure.",
      },
      {
        question: "How long do dental implants last?",
        answer: "Dental implants, when properly cared for, can last a lifetime. The crown attached to the implant typically lasts 10-15 years before it may need replacement due to normal wear. Regular check-ups and good oral hygiene are key to implant longevity.",
      },
      {
        question: "What age is suitable for braces?",
        answer: "There's no upper age limit for braces - adults can benefit from orthodontic treatment too! For children, we typically recommend an orthodontic evaluation around age 7, though treatment often begins between ages 9-14 when most permanent teeth have come in.",
      },
      {
        question: "How often should I visit the dentist?",
        answer: "We recommend visiting the dentist every 6 months for a routine check-up and professional cleaning. However, if you have specific dental conditions or are undergoing treatment, more frequent visits may be necessary.",
      },
    ],
  },
  {
    title: "Insurance & Costs",
    faqs: [
      {
        question: "Do you accept dental insurance?",
        answer: "Yes, we accept most major dental insurance plans. We are empaneled with several insurance companies and can help you with cashless claims. Please bring your insurance card and ID to your appointment for verification.",
      },
      {
        question: "What is the cost of teeth whitening?",
        answer: "Professional teeth whitening at SmileCare starts from ₹8,000 for in-office laser whitening. We also offer take-home whitening kits at ₹5,000. The exact cost depends on the treatment chosen and the level of whitening desired.",
      },
      {
        question: "Do you offer EMI or payment plans?",
        answer: "Yes, we offer easy EMI options for treatments above ₹20,000 through our banking partners. Interest-free EMIs are available for select cards and tenures. Our patient coordinators can help you understand the available options.",
      },
      {
        question: "Is consultation free?",
        answer: "The initial consultation fee is ₹500, which is adjustable against any treatment you undertake with us. The consultation includes a thorough examination and treatment recommendations. X-rays and other diagnostic tests, if required, are charged separately.",
      },
    ],
  },
  {
    title: "Aftercare & Emergency",
    faqs: [
      {
        question: "What should I do in a dental emergency?",
        answer: "For dental emergencies like severe toothache, knocked-out tooth, or broken tooth, call our emergency helpline immediately at +91 98765 43210. We provide 24/7 emergency services. For a knocked-out tooth, try to preserve it in milk and reach us within 30 minutes for the best chance of reimplantation.",
      },
      {
        question: "How do I care for my teeth after treatment?",
        answer: "Aftercare instructions vary by treatment. Generally, avoid hot/cold foods immediately after treatment, take prescribed medications, and maintain good oral hygiene. We provide detailed written instructions after every procedure and our team is available for any follow-up questions.",
      },
      {
        question: "How long is the recovery after dental implant surgery?",
        answer: "Initial healing takes about 1-2 weeks, during which some swelling and discomfort are normal. Complete osseointegration (bone fusing with the implant) takes 3-6 months. During this time, you can resume normal activities but should avoid hard foods on the implant site.",
      },
      {
        question: "What foods should I avoid after dental treatment?",
        answer: "After most dental treatments, avoid very hot, cold, or hard foods for 24-48 hours. After extractions, stick to soft foods and avoid using straws. After whitening, avoid staining foods like coffee, tea, and red wine for 48 hours. Specific instructions are provided based on your treatment.",
      },
    ],
  },
];

export default function FAQ() {
  return (
    <Layout>
      <SEOHead 
        title="FAQ"
        description="Find answers to frequently asked questions about SmileCare Dental Hospital services, treatments, costs, and appointments."
      />
      {/* Hero */}
      <section className="relative py-16 md:py-20 bg-gradient-to-br from-secondary via-background to-secondary/50">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              FAQ
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Frequently Asked Questions
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Find answers to common questions about our services, treatments, 
              and what to expect during your visit to SmileCare.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Sections */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto space-y-12">
            {faqCategories.map((category, categoryIndex) => (
              <div key={category.title}>
                <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                  <HelpCircle className="h-6 w-6 text-primary" />
                  {category.title}
                </h2>
                <Accordion type="single" collapsible className="space-y-4">
                  {category.faqs.map((faq, faqIndex) => (
                    <AccordionItem
                      key={faqIndex}
                      value={`${categoryIndex}-${faqIndex}`}
                      className="bg-card border rounded-xl px-6 data-[state=open]:shadow-soft"
                    >
                      <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline py-4">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pb-4">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Still Have Questions */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom">
          <div className="max-w-2xl mx-auto text-center">
            <SectionHeader
              badge="Need More Help?"
              title="Still Have Questions?"
              description="Can't find what you're looking for? Our friendly team is here to help. Reach out to us and we'll get back to you as soon as possible."
            />
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact">
                <Button size="lg" className="btn-shine">
                  Contact Us
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <a href="tel:+919876543210">
                <Button size="lg" variant="outline">
                  Call: +91 98765 43210
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
