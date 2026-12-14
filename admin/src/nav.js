import { FolderKanban, House, Image, Inbox, Info, Mail, Users, Wrench } from "lucide-react";

// Single source of truth for the sidebar and the dashboard tiles.
export const PAGE_NAV = [
  { path: "/home", label: "Home", icon: House },
  { path: "/about", label: "About", icon: Info },
  { path: "/projects", label: "Projects", icon: FolderKanban },
  { path: "/services", label: "Services", icon: Wrench },
  { path: "/public-images", label: "Public Images", icon: Image },
  { path: "/team", label: "Team", icon: Users },
  { path: "/contact", label: "Contact", icon: Mail },
  { path: "/inbox", label: "Inbox", icon: Inbox },
];
