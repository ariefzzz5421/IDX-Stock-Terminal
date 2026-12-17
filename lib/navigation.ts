import { BrainCircuit, Flame, Globe, Globe2, Landmark, LayoutDashboard, ListOrdered, MapPinned, Newspaper, Rocket, Star, TrendingUp, UserRound, Layers3, UsersRound, Network, ChartNoAxesCombined, Puzzle, BookOpenText, MessageSquareText, Building2, PauseCircle, Trash2, CircleHelp, BellRing, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; shortLabel?: string; icon: LucideIcon };

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/watchlist", label: "Watchlist", icon: Star },
  { href: "/top10", label: "Top 10", icon: ListOrdered },
  // Foreign Flow is hidden from the frontend for now (page + data kept).
  { href: "/hot", label: "Hot", icon: Flame },
  { href: "/market", label: "Market", icon: Globe2 },
  { href: "/global", label: "Global", icon: Globe },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/gdp", label: "GDP", icon: Landmark },
  { href: "/e-ipo", label: "E-IPO", shortLabel: "IPO", icon: Rocket },
  { href: "/overview", label: "Overview", shortLabel: "Overview", icon: Network },
  { href: "/free-float", label: "Free Float", shortLabel: "Float", icon: ChartNoAxesCombined },
  { href: "/sector", label: "Sector", icon: Layers3 },
  { href: "/konglo", label: "Konglo", icon: UsersRound },
  { href: "/lokasi-bisnis", label: "Lokasi Bisnis", shortLabel: "Lokasi", icon: MapPinned },
  { href: "/ai-analyst", label: "AI Analyst", shortLabel: "AI", icon: BrainCircuit },
  { href: "/alert", label: "Alert", icon: BellRing },
  { href: "/extension", label: "Extension", shortLabel: "Ext", icon: Puzzle },
  { href: "/bei", label: "BEI", icon: Building2 },
  { href: "/sejarah", label: "History", shortLabel: "Sejarah", icon: Landmark },
  { href: "/delisting", label: "Delisting", icon: Trash2 },
  { href: "/suspensi", label: "Suspension", shortLabel: "Suspend", icon: PauseCircle },
  { href: "/panduan", label: "Panduan", icon: CircleHelp },
  { href: "/research", label: "Research", shortLabel: "Riset", icon: BookOpenText },
  { href: "/stream", label: "Stream", icon: MessageSquareText },
  { href: "/account", label: "Profile", icon: UserRound },
];
