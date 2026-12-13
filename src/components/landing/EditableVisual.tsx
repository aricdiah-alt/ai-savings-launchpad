import {
  ArrowUpRight,
  BookOpenCheck,
  Headphones,
  Users,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Gift,
  Check,
  Clock3,
  BadgeCheck,
  ArrowRight,
  MessageCircle,
  Heart,
  Star,
  Globe,
  Camera,
  ShoppingBag,
  Zap,
  Rocket,
  Award,
  Music,
  Palette,
  Briefcase,
  Calendar,
  Mail,
  Phone,
  Smile,
  type LucideIcon,
} from "lucide-react";
import { siWhatsapp } from "simple-icons";

export const TEMPLATE_ICONS: Record<string, LucideIcon> = {
  ArrowUpRight,
  BookOpenCheck,
  Headphones,
  Users,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Gift,
  Check,
  Clock3,
  BadgeCheck,
  ArrowRight,
  MessageCircle,
  Heart,
  Star,
  Globe,
  Camera,
  ShoppingBag,
  Zap,
  Rocket,
  Award,
  Music,
  Palette,
  Briefcase,
  Calendar,
  Mail,
  Phone,
  Smile,
};

export function EditableVisual({
  value,
  fallback = "Sparkles",
  className = "size-6",
  alt = "",
}: {
  value?: string | undefined;
  fallback?: string;
  className?: string;
  alt?: string;
}) {
  if (value === "whatsapp")
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
        <path d={siWhatsapp.path} />
      </svg>
    );
  if (value && !value.startsWith("icon:"))
    return <img src={value} alt={alt} className={`${className} object-contain`} loading="lazy" />;
  const Icon = TEMPLATE_ICONS[value?.replace("icon:", "") || fallback] || Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
