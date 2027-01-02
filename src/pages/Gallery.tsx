import { useState } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { AnimatedGalleryGrid } from "@/components/GalleryLightbox";
import { galleryImages } from "@/data/gallery";
import { cn } from "@/lib/utils";

const categories = ["All", "Treatment Rooms", "Tools and Models", "Scans"];

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredImages = activeCategory === "All"
    ? (Array.isArray(galleryImages) ? galleryImages : [])
    : (Array.isArray(galleryImages) ? galleryImages : []).filter((img) => img.category === activeCategory);

  return (
    <Layout>
      <SEOHead 
        title="Gallery"
        description="Photos of modern dental treatment rooms, tools and digital scans."
      />

      {/* Hero - 3D */}
      <section className="relative py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="absolute top-10 left-20 w-64 h-64 rounded-full bg-primary/8 blur-[100px] animate-blob" />
        <div className="absolute bottom-10 right-20 w-48 h-48 rounded-full bg-accent/8 blur-[80px] animate-blob-delay-2" />
        <div className="container-custom relative z-10">
          <div className="mb-8 flex justify-center md:justify-start">
            <Breadcrumbs />
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block px-5 py-2 bg-gradient-to-r from-primary/10 to-accent/10 text-primary rounded-full text-sm font-semibold mb-6 border border-primary/20">
              Gallery
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Gallery
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Treatment rooms, tools and digital scans. These are sample photos.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter & Gallery - 3D cards */}
      <section className="section-padding">
        <div className="container-custom">
          {/* Category Filter - Glass pills */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-wrap justify-center gap-3 mb-12"
          >
            {categories.map((category) => (
              <motion.button
                key={category}
                onClick={() => setActiveCategory(category)}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
                  activeCategory === category
                    ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg glow-primary-sm"
                    : "glass-card-strong text-foreground hover:shadow-md"
                )}
              >
                {category}
              </motion.button>
            ))}
          </motion.div>

          <AnimatedGalleryGrid 
            images={galleryImages} 
            filteredImages={filteredImages} 
          />
        </div>
      </section>

      {/* Virtual Tour CTA */}
      <section className="section-padding relative bg-blobs">
        <div className="container-custom text-center relative z-10">
          <SectionHeader
            badge="Virtual Tour"
            title="Want to See More?"
            description="Schedule a visit to experience our world-class facility in person."
          />
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8"
          >
            <a href="/appointment">
              <button className="px-8 py-4 bg-gradient-to-r from-primary to-secondary text-primary-foreground rounded-xl font-medium hover:shadow-3d transition-all duration-300 btn-shine btn-glow">
                Schedule a Visit
              </button>
            </a>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
