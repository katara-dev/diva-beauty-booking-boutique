// AI-generated sample photography for the demo. Replace with the salon's own images.
import bridal from "@/assets/bridal.jpg";
import bridalDetail from "@/assets/bridal-detail.jpg";
import draping from "@/assets/draping.jpg";
import engagement from "@/assets/engagement.jpg";
import flatlay from "@/assets/flatlay.jpg";
import hair from "@/assets/hair.jpg";
import hero from "@/assets/hero.jpg";
import makeup from "@/assets/makeup.jpg";
import nails from "@/assets/nails.jpg";
import salon from "@/assets/salon.jpg";
import skin from "@/assets/skin.jpg";
import emblemAsset from "@/assets/divae-emblem.png.asset.json";
import logoWallAsset from "@/assets/divae-logo-wall.webp.asset.json";

// The official DivaÉ logo: the emblem cut from the signage photo, and the photo itself.
export const brand = { emblem: emblemAsset.url, logoWall: logoWallAsset.url };

export const images = {
  hero,
  bridal,
  bridalDetail,
  draping,
  engagement,
  flatlay,
  hair,
  makeup,
  nails,
  salon,
  skin,
};

export interface GalleryImage {
  src: string;
  alt: string;
  tag: "Bridal" | "Makeup" | "Hair" | "Skin" | "Nails" | "Studio";
  shape: "portrait" | "square" | "wide";
}

export const gallery: GalleryImage[] = [
  { src: bridal, alt: "Bride in blush and ivory with soft-glam bridal makeup", tag: "Bridal", shape: "portrait" },
  { src: nails, alt: "Nude-blush manicure with a fine gold ring", tag: "Nails", shape: "square" },
  { src: hair, alt: "Long glossy waves finished by a stylist", tag: "Hair", shape: "portrait" },
  { src: makeup, alt: "Artist applying rose-gold eyeshadow", tag: "Makeup", shape: "portrait" },
  { src: flatlay, alt: "Gold-handled brushes and a blush rose on linen", tag: "Studio", shape: "square" },
  { src: skin, alt: "Facial treatment with a therapist's gentle touch", tag: "Skin", shape: "portrait" },
  { src: bridalDetail, alt: "Bridal profile with a fine gold nose ring", tag: "Bridal", shape: "square" },
  { src: engagement, alt: "Engagement look with romantic waves", tag: "Makeup", shape: "portrait" },
  { src: draping, alt: "Stylist pinning an embroidered dupatta", tag: "Bridal", shape: "portrait" },
  { src: salon, alt: "The DivaÉ studio interior with arched mirrors", tag: "Studio", shape: "wide" },
  { src: hero, alt: "Editorial portrait with sculpted, luminous makeup", tag: "Makeup", shape: "portrait" },
];
