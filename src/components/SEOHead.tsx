import { useLocation } from "react-router-dom";
import { roleFromPath } from "@/lib/session";
import { clinic } from "@/lib/clinic";
import { Helmet } from "react-helmet-async";

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  type?: string;
}

const defaultSEO = {
  title: "Aradhya Hospital Management",
  description:
    "Aradhya Hospital Management in Davanagere provides complete dental care, from routine checkups and teeth cleaning to implants, braces, and smile design.",
  keywords:
    "Aradhya Hospital Management, dentist in Davanagere, dental clinic, teeth whitening, root canal, braces, aligners, dental implants, family dentist",
  image: "https://aradhyanextgenlabs.online/og-image.png",
  url: "https://aradhyanextgenlabs.online",
};

export function SEOHead({
  title,
  description = defaultSEO.description,
  keywords = defaultSEO.keywords,
  image = defaultSEO.image,
  type = "website",
}: SEOHeadProps) {
  const { pathname } = useLocation();
  const url = `${defaultSEO.url}${pathname === "/" ? "/" : pathname}`;
  // Portals are private: keep them out of search results.
  const robots = roleFromPath(pathname) ? "noindex, nofollow" : "index, follow";
  const fullTitle = title ? `${title} | Aradhya Hospital Management` : defaultSEO.title;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="Aradhya Hospital Management" />
      <meta name="robots" content={robots} />
      <meta name="geo.region" content="IN-KA" />
      <meta name="geo.placename" content="Davanagere" />

      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="Aradhya Hospital Management" />
      <meta property="og:locale" content="en_IN" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      <link rel="canonical" href={url} />

      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Dentist",
          name: "Aradhya Hospital Management",
          image,
          url,
          telephone: clinic.phone,
          email: clinic.email,
          address: {
            "@type": "PostalAddress",
            streetAddress: clinic.address,
            addressCountry: "IN",
          },
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].filter((_, i) => !clinic.closedDays.split(",").includes(String(i))),
              opens: clinic.openTime,
              closes: clinic.closeTime,
            },
          ],
          priceRange: "₹₹",
        })}
      </script>
    </Helmet>
  );
}
