const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=900&h=600&fit=crop`;

// Free stock photos (Unsplash licence). Replace them with photos of the real clinic.
export const galleryImages = [
  { src: photo("1643660526741-094639fbe53a"), category: "Treatment Rooms", title: "Dental chair with blue seats" },
  { src: photo("1600170311833-c2cf5280ce49"), category: "Scans", title: "Digital scan on a tablet" },
  { src: photo("1728342057953-94bfad8f0e7e"), category: "Treatment Rooms", title: "Bright treatment room" },
  { src: photo("1593022356769-11f762e25ed9"), category: "Tools and Models", title: "Dental implant model" },
  { src: photo("1629909615184-74f495363b67"), category: "Treatment Rooms", title: "Open treatment hall" },
  { src: photo("1606811856475-5e6fcdc6e509"), category: "Tools and Models", title: "Mirror and examination tool" },
  { src: photo("1629909613654-28e377c37b09"), category: "Treatment Rooms", title: "Treatment room with daylight" },
  { src: photo("1588776814546-1ffcf47267a5"), category: "Scans", title: "Reading dental scans" },
  { src: photo("1598256989800-fe5f95da9787"), category: "Treatment Rooms", title: "Dental chair and lamp" },
];
