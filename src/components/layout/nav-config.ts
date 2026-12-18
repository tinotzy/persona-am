import {
  Bookmark,
  BookOpen,
  Clock,
  Crown,
  Download,
  Search,
  Settings,
  Star,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  /** Label pendek untuk bottom nav (mobile). */
  shortLabel?: string;
  icon: LucideIcon;
}

/** Navigasi utama — selalu tampil di bottom nav & bagian atas sidebar. */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/premium", label: "AM Premium", shortLabel: "Premium", icon: Crown },
  { href: "/finder", label: "AM Finder", shortLabel: "Finder", icon: Search },
  { href: "/activity", label: "Activity", shortLabel: "Activity", icon: Clock },
  { href: "/developer", label: "Developer", shortLabel: "Developer", icon: Terminal },
];

/** Navigasi koleksi & alat. */
export const TOOL_NAV: NavItem[] = [
  { href: "/downloader", label: "Downloader", icon: Download },
  { href: "/favorites", label: "Favorites", icon: Star },
  { href: "/library", label: "Preset Library", icon: Bookmark },
];

/** Navigasi sistem. */
export const SYSTEM_NAV: NavItem[] = [
  { href: "/guide", label: "Panduan", icon: BookOpen },
  { href: "/settings", label: "Pengaturan", icon: Settings },
];

export const ALL_NAV: NavItem[] = [...PRIMARY_NAV, ...TOOL_NAV, ...SYSTEM_NAV];
