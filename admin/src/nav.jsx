import { FolderKanban, House, Image, Info, Mail, Users, Wrench } from "lucide-react";

// Website pages — Manage Pages par yehi list dikhti hai.
export const PAGE_NAV = [
  { path: "/home", label: "Manage Home Page Text", icon: House },
  { path: "/about", label: "Manage About Page Text", icon: Info },
  { path: "/services", label: "Services", icon: Wrench },
  { path: "/projects", label: "Projects", icon: FolderKanban },
  { path: "/team", label: "Team", icon: Users },
  { path: "/public-images", label: "Images", icon: Image },
  { path: "/contact", label: "Manage Contact Page Text", icon: Mail },
];
