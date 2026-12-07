// DEMO CONTENT — the single place to edit sample services, prices, packages and staff.
// Everything here is sample data; the admin dashboard edits a browser-stored copy of it.
import type { Category, Db, Offer, Package, Service, Settings, Staff } from "@/lib/types";

export const categories: Category[] = [
  { id: "hair-cut", name: "Haircuts & Hairstyling", blurb: "Precision cuts and polished finishes." },
  { id: "hair-care", name: "Hair Spa, Colour & Treatments", blurb: "Colour artistry and restorative rituals." },
  { id: "facials", name: "Facials", blurb: "Results-led skincare, from classic to clinical." },
  { id: "essentials", name: "Cleanup, Waxing & Threading", blurb: "The everyday essentials, done gently." },
  { id: "hands-feet", name: "Manicure & Pedicure", blurb: "Considered care for hands and feet." },
  { id: "nails", name: "Nail Art & Extensions", blurb: "Hand-painted detail and sculpted length." },
  { id: "party", name: "Party Makeup", blurb: "Camera-ready looks for every celebration." },
  { id: "engagement", name: "Engagement Makeup", blurb: "Soft glamour for the day you say yes." },
  { id: "bridal", name: "Bridal Makeup", blurb: "Signature bridal artistry, made to last." },
  { id: "pre-bridal", name: "Pre-Bridal Treatments", blurb: "A glow that begins weeks before." },
  { id: "draping", name: "Hair Styling & Draping", blurb: "Occasion hair and flawless drapes." },
];

const s = (
  categoryId: string,
  id: string,
  name: string,
  description: string,
  price: number,
  duration: number,
  featured = false,
): Service => ({ id, categoryId, name, description, price, duration, enabled: true, featured });

export const services: Service[] = [
  s("hair-cut", "signature-cut", "Signature Haircut", "Consultation, wash, precision cut and blow-dry finish with a senior stylist.", 1200, 60, true),
  s("hair-cut", "creative-cut", "Creative Director Cut", "A complete restyle designed around your face shape and lifestyle.", 2200, 75),
  s("hair-cut", "blowout", "Luxe Blow-Dry", "Wash and a smooth, voluminous blow-dry that lasts.", 800, 45),
  s("hair-care", "hair-spa", "Restorative Hair Spa", "Deep-conditioning mask, steam and scalp massage for softness and shine.", 1800, 60),
  s("hair-care", "global-colour", "Global Hair Colour", "Full-head ammonia-free colour, custom mixed to your tone.", 4500, 150),
  s("hair-care", "balayage", "Hand-Painted Balayage", "Soft, sun-lit dimension painted freehand and toned to perfection.", 7500, 210, true),
  s("hair-care", "keratin", "Keratin Smoothing Treatment", "Frizz-free, glossy hair for up to four months.", 6500, 180),
  s("facials", "classic-facial", "Classic Radiance Facial", "Cleanse, exfoliate, massage and mask for an instant glow.", 1500, 60),
  s("facials", "hydra-facial", "Hydra Glow Facial", "Multi-step hydradermabrasion for deeply hydrated, luminous skin.", 3800, 75, true),
  s("facials", "gold-facial", "24K Gold Sculpt Facial", "Lifting massage and gold-infused mask for firmness and radiance.", 4800, 90),
  s("essentials", "cleanup", "Express Cleanup", "A quick deep-cleanse and mask to refresh tired skin.", 700, 30),
  s("essentials", "full-wax", "Full Arms & Legs Waxing", "Gentle premium wax suited to sensitive skin.", 1400, 60),
  s("essentials", "threading", "Brow & Upper Lip Threading", "Precise shaping with a soothing finish.", 150, 15),
  s("hands-feet", "classic-mani", "Classic Manicure", "Soak, shape, cuticle care, massage and polish.", 700, 40),
  s("hands-feet", "spa-pedi", "Signature Spa Pedicure", "Exfoliation, mask, extended massage and polish.", 1300, 60, true),
  s("hands-feet", "gel-mani-pedi", "Gel Manicure & Pedicure", "Long-wear gel colour for hands and feet.", 2400, 100),
  s("nails", "nail-art", "Bespoke Nail Art", "Hand-painted designs, foils and fine detailing on all ten nails.", 1200, 60),
  s("nails", "gel-extensions", "Gel Nail Extensions", "Sculpted, natural-looking length with gel colour.", 2800, 120),
  s("nails", "acrylic-extensions", "Acrylic Extensions with Art", "Durable acrylic extensions with custom art.", 3500, 150),
  s("party", "party-classic", "Party Glam Makeup", "Soft-glam HD makeup with lashes for evenings and events.", 3500, 75, true),
  s("party", "party-airbrush", "Airbrush Party Makeup", "Weightless airbrush finish that stays flawless all night.", 5500, 90),
  s("engagement", "engagement-hd", "Engagement HD Makeup", "Luminous HD makeup with hairstyling and lashes.", 9000, 120),
  s("engagement", "engagement-airbrush", "Engagement Airbrush Makeup", "Airbrush makeup, hairstyling and outfit draping.", 13000, 150),
  s("bridal", "bridal-hd", "Bridal HD Makeup", "Signature HD bridal look with hairstyling, draping and lashes.", 18000, 180),
  s("bridal", "bridal-airbrush", "Bridal Airbrush Signature", "Our most-loved airbrush bridal look with full styling and touch-up kit.", 25000, 210, true),
  s("bridal", "bridal-trial", "Bridal Makeup Trial", "A private consultation and full trial look before the big day.", 4000, 90),
  s("pre-bridal", "bridal-glow", "Bridal Glow Ritual", "Body polish, de-tan and a radiance facial in one sitting.", 5500, 150),
  s("pre-bridal", "body-polish", "Full Body Polish", "Exfoliating scrub and nourishing wrap for silk-soft skin.", 3800, 90),
  s("draping", "occasion-hair", "Occasion Hairstyling", "Buns, braids and waves styled for your outfit.", 1500, 45),
  s("draping", "saree-draping", "Saree & Dupatta Draping", "Crisp pleats and secure, elegant draping.", 1000, 30),
];

export const packageTypeLabels: Record<Package["type"], string> = {
  combo: "Service Combo",
  multi: "Beauty Package",
  "hair-skin": "Hair & Skin",
  party: "Party",
  engagement: "Engagement",
  bridal: "Bridal",
  "pre-bridal": "Pre-Bridal",
};

export const packages: Package[] = [
  {
    id: "mani-pedi-duo",
    name: "The Mani-Pedi Duo",
    type: "combo",
    description: "A classic manicure with our signature spa pedicure.",
    serviceIds: ["classic-mani", "spa-pedi"],
    originalPrice: 2000,
    price: 1700,
  },
  {
    id: "monthly-refresh",
    name: "The Monthly Refresh",
    type: "multi",
    description: "Your essential monthly reset, head to toe.",
    serviceIds: ["cleanup", "full-wax", "threading", "classic-mani"],
    originalPrice: 2950,
    price: 2400,
  },
  {
    id: "gloss-and-glow",
    name: "Gloss & Glow",
    type: "hair-skin",
    description: "Restorative hair spa paired with a hydra glow facial.",
    serviceIds: ["hair-spa", "hydra-facial", "blowout"],
    originalPrice: 6400,
    price: 5200,
    featured: true,
  },
  {
    id: "soiree",
    name: "The Soirée Edit",
    type: "party",
    description: "Party glam makeup, occasion hair and draping.",
    serviceIds: ["party-classic", "occasion-hair", "saree-draping"],
    originalPrice: 6000,
    price: 4900,
  },
  {
    id: "promise",
    name: "The Promise",
    type: "engagement",
    description: "Engagement HD makeup with nails and a pre-event facial.",
    serviceIds: ["engagement-hd", "nail-art", "classic-facial"],
    originalPrice: 11700,
    price: 9900,
    featured: true,
  },
  {
    id: "maharani",
    name: "The Maharani Bridal",
    type: "bridal",
    description: "Our complete bridal experience: trial, airbrush bridal look, extensions and spa pedicure.",
    serviceIds: ["bridal-trial", "bridal-airbrush", "gel-extensions", "spa-pedi"],
    originalPrice: 33100,
    price: 28500,
    featured: true,
  },
  {
    id: "classic-bridal",
    name: "The Classic Bridal",
    type: "bridal",
    description: "HD bridal makeup with a trial and gel manicure & pedicure.",
    serviceIds: ["bridal-trial", "bridal-hd", "gel-mani-pedi"],
    originalPrice: 24400,
    price: 21000,
  },
  {
    id: "bridal-countdown",
    name: "The Bridal Countdown",
    type: "pre-bridal",
    description: "Glow ritual, gold facial, hair spa and full waxing before the wedding.",
    serviceIds: ["bridal-glow", "gold-facial", "hair-spa", "full-wax"],
    originalPrice: 13500,
    price: 11200,
  },
];

const all = categories.map((c) => c.id);

export const staff: Staff[] = [
  {
    id: "ananya",
    name: "Ananya Sen",
    role: "Creative Director & Bridal Artist",
    bio: "Fifteen years of bridal artistry and editorial makeup.",
    categoryIds: all,
    workingDays: [0, 2, 3, 4, 5, 6],
    active: true,
  },
  {
    id: "rhea",
    name: "Rhea Kapoor",
    role: "Senior Makeup Artist",
    bio: "Known for luminous skin and soft, modern glamour.",
    categoryIds: ["party", "engagement", "bridal", "draping", "facials", "essentials"],
    workingDays: [0, 1, 3, 4, 5, 6],
    active: true,
  },
  {
    id: "meera",
    name: "Meera Iyer",
    role: "Colour & Hair Specialist",
    bio: "Balayage, lived-in colour and precision cutting.",
    categoryIds: ["hair-cut", "hair-care", "draping"],
    workingDays: [1, 2, 3, 4, 5, 6],
    active: true,
  },
  {
    id: "tara",
    name: "Tara D'Souza",
    role: "Skin Therapist",
    bio: "Advanced facials and pre-bridal skin programmes.",
    categoryIds: ["facials", "essentials", "pre-bridal", "hands-feet"],
    workingDays: [0, 1, 2, 4, 5, 6],
    active: true,
  },
  {
    id: "zoya",
    name: "Zoya Khan",
    role: "Nail Artist",
    bio: "Fine-line nail art and sculpted extensions.",
    categoryIds: ["nails", "hands-feet"],
    workingDays: [0, 2, 3, 4, 5, 6],
    active: true,
  },
];

const day = (closed = false) => ({ closed, open: "10:00", close: "20:00" });

export const settings: Settings = {
  hours: [day(), day(true), day(), day(), day(), day(), day()],
  slotMinutes: 30,
  advanceType: "percent",
  advanceValue: 20,
  blocks: [],
};

export const offers: Offer[] = [
  {
    id: "welcome",
    title: "Welcome to DivaÉ",
    code: "WELCOME10",
    type: "percent",
    value: 10,
    validFrom: "2026-01-01",
    validTo: "2027-12-31",
    active: true,
  },
  {
    id: "festive",
    title: "Festive Glow",
    code: "GLOW500",
    type: "fixed",
    value: 500,
    validFrom: "2026-10-01",
    validTo: "2027-03-31",
    active: true,
  },
];

export const seedDb: Db = {
  categories,
  services,
  packages,
  staff,
  appointments: [],
  settings,
  offers,
};
