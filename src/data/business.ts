// DEMO CONTENT — placeholder business details. Replace with the real ones.
export const business = {
  name: "DivaÉ",
  tagline: "The art of quiet glamour",
  strapline: ["Beauty", "Bridal", "Wellness"],
  phoneDisplay: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
  whatsappNumber: "919876543210",
  email: "hello@divae.example",
  addressLines: ["12 Rosewood Lane, 2nd Floor", "Park Street, Kolkata 700016"],
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Park+Street+Kolkata",
  social: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    youtube: "https://www.youtube.com/",
  },
} as const;

export function whatsappLink(message: string): string {
  return `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
