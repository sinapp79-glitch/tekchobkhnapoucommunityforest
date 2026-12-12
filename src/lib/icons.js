import {
  Footprints,
  Binoculars,
  Users,
  TentTree,
  Leaf,
  Bird,
  Mountain,
  Waves,
  Camera,
  Compass,
  ShieldCheck,
  Heart,
  Globe2,
  Sprout,
  Trees,
  MapPin,
} from "lucide-react";

export const ICON_CHOICES = [
  "Footprints",
  "Binoculars",
  "Users",
  "TentTree",
  "Leaf",
  "Bird",
  "Mountain",
  "Waves",
  "Camera",
  "Compass",
  "ShieldCheck",
  "Heart",
  "Globe2",
  "Sprout",
  "Trees",
  "MapPin",
];

export const EXPERIENCE_ICONS = {
  Footprints,
  Binoculars,
  Users,
  TentTree,
  Leaf,
  Bird,
  Mountain,
  Waves,
  Camera,
  Compass,
  ShieldCheck,
  Heart,
  Globe2,
  Sprout,
  Trees,
  MapPin,
};

export function experienceIcon(name) {
  return EXPERIENCE_ICONS[name] || Leaf;
}
