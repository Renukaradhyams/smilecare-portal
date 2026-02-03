import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { SectionHeader } from "@/components/ui/section-header";
import { cn } from "@/lib/utils";

const categories = [
  "All",
  "Clinic",
  "Treatment Rooms",
  "Equipment",
  "Team",
];

const galleryImages = [
  {
    src: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=400&fit=crop",
    category: "Clinic",
    title: "Reception Area",
  },
  {
    src: "https://images.unsplash.com/photo-1629909615184-74f495363b67?w=600&h=400&fit=crop",
    category: "Treatment Rooms",
    title: "Treatment Room 1",
  },
  {
    src: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=600&h=400&fit=crop",
    category: "Treatment Rooms",
    title: "Treatment Room 2",
  },
  {
    src: "https://images.unsplash.com/photo-1606265752439-1f18756aa5fc?w=600&h=400&fit=crop",
    category: "Equipment",
    title: "Digital X-Ray Machine",
  },
  {
    src: "https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=600&h=400&fit=crop",
    category: "Clinic",
    title: "Waiting Lounge",
  },
  {
    src: "https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=600&h=400&fit=crop",
    category: "Equipment",
    title: "Orthodontic Setup",
  },
  {
    src: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600&h=400&fit=crop",
    category: "Team",
    title: "Dr. Priya Sharma",
  },
  {
    src: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600&h=400&fit=crop",
    category: "Team",
    title: "Dr. Rajesh Kumar",
  },
  {
    src: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&h=400&fit=crop",
    category: "Equipment",
    title: "3D CBCT Scanner",
  },
  {
    src: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=600&h=400&fit=crop",
    category: "Treatment Rooms",
    title: "Cosmetic Dentistry Suite",
  },
  {
    src: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=600&h=400&fit=crop",
    category: "Team",
    title: "Dr. Anita Desai",
  },
  {
    src: "https://images.unsplash.com/photo-1489710437720-ebb67ec84dd2?w=600&h=400&fit=crop",
    category: "Clinic",
    title: "Pediatric Corner",
  },
];

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredImages = activeCategory === "All"
    ? galleryImages
    : galleryImages.filter((img) => img.category === activeCategory);

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-16 md:py-20 bg-gradient-to-br from-secondary via-background to-secondary/50">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              Gallery
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Our Clinic Gallery
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Take a virtual tour of our state-of-the-art dental facility. 
              See our modern equipment, comfortable treatment rooms, and friendly team.
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Gallery */}
      <section className="section-padding">
        <div className="container-custom">
          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  "px-6 py-2 rounded-full text-sm font-medium transition-all duration-300",
                  activeCategory === category
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-primary/10"
                )}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredImages.map((image, index) => (
              <div
                key={index}
                className="group relative rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer animate-fade-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <img
                  src={image.src}
                  alt={image.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <span className="text-xs text-primary-foreground/80 bg-primary/50 px-2 py-1 rounded-full">
                    {image.category}
                  </span>
                  <h3 className="text-lg font-semibold text-background mt-2">
                    {image.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Virtual Tour CTA */}
      <section className="section-padding bg-muted/30">
        <div className="container-custom text-center">
          <SectionHeader
            badge="Virtual Tour"
            title="Want to See More?"
            description="Schedule a visit to experience our world-class facility in person. Our team would love to show you around."
          />
          <div className="mt-8">
            <a href="/appointment">
              <button className="px-8 py-4 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors">
                Schedule a Visit
              </button>
            </a>
          </div>
        </div>
      </section>
    </Layout>
  );
}
