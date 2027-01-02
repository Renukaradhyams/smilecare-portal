import { Link } from "react-router-dom";
import { AnimatedGalleryGrid } from "@/components/GalleryLightbox";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { galleryImages } from "@/data/gallery";

const shown = galleryImages.slice(0, 6);

export function ClinicPhotos() {
  return (
    <section className="section-padding bg-muted/30">
      <div className="container-custom">
        <SectionHeader badge="Gallery" title="A Look at Modern Dental Care" description="Treatment rooms, tools and digital scans" />
        <div className="mt-12"><AnimatedGalleryGrid images={shown} filteredImages={shown} /></div>
        <div className="mt-10 text-center"><Link to="/gallery"><Button variant="outline" size="lg" className="rounded-xl border-primary/30">See all photos</Button></Link></div>
      </div>
    </section>
  );
}
