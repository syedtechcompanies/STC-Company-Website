import {
  Blocks,
  Brush,
  Code2,
  Database,
  Globe,
  Layers,
  Megaphone,
  Monitor,
  Palette,
  PenTool,
  ShoppingCart,
  Smartphone,
  Sparkles,
} from "lucide-react";

const ICONS = {
  Code2,
  Smartphone,
  Palette,
  ShoppingCart,
  Monitor,
  Layers,
  Sparkles,
  Globe,
  Database,
  Megaphone,
  Brush,
  PenTool,
  Blocks,
};

const DEFAULT_ICONS = [Code2, Smartphone, Palette, ShoppingCart];

export function getServiceCategoryIcon(category, index = 0) {
  if (ICONS[category?.iconName]) return ICONS[category.iconName];

  const key = `${category?.slug || ""} ${category?.name || ""}`.toLowerCase();
  if (key.includes("mobile") || key.includes("app")) return Smartphone;
  if (key.includes("design") || key.includes("brand")) return Palette;
  if (key.includes("commerce") || key.includes("shop") || key.includes("store")) return ShoppingCart;
  if (key.includes("web") || key.includes("software")) return Code2;
  return DEFAULT_ICONS[index % DEFAULT_ICONS.length];
}

export default function ServiceCategoryIcon({ category, index = 0, className = "", strokeWidth = 1.8 }) {
  const Icon = getServiceCategoryIcon(category, index);
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
