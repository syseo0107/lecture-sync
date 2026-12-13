// 슬라이드 데이터에서 icon: '이름' 으로 고를 수 있는 아이콘 (Lucide, https://lucide.dev/icons).
// 새 아이콘을 쓰려면 lucide-react 에서 가져와 아래 목록에 이름을 더한다.
import {
  BookOpen,
  Trophy,
  Laptop,
  ConciergeBell,
  Code,
  Clapperboard,
  Award,
  Bot,
  Briefcase,
  Building2,
  CalendarCheck,
  CircleAlert,
  Clock,
  FileSearch,
  FileText,
  Flag,
  Grid2x2,
  Headset,
  Lightbulb,
  ListChecks,
  Lock,
  Map,
  MapPin,
  Megaphone,
  MessageCircleQuestion,
  MessageSquare,
  Mic,
  Mountain,
  Package,
  PenLine,
  Search,
  SearchCheck,
  Sheet,
  Snowflake,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Timer,
  TrendingUp,
  Type,
  UserRound,
} from 'lucide-react'

const ICONS = {
  BookOpen,
  Trophy,
  Laptop,
  ConciergeBell,
  Code,
  Clapperboard,
  Award,
  Bot,
  Briefcase,
  Building2,
  CalendarCheck,
  CircleAlert,
  Clock,
  FileSearch,
  FileText,
  Flag,
  Grid2x2,
  Headset,
  Lightbulb,
  ListChecks,
  Lock,
  Map,
  MapPin,
  Megaphone,
  MessageCircleQuestion,
  MessageSquare,
  Mic,
  Mountain,
  Package,
  PenLine,
  Search,
  SearchCheck,
  Sheet,
  Snowflake,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Timer,
  TrendingUp,
  Type,
  UserRound,
}

/** 연한 파란 네모 안에 아이콘을 그린다. size 는 무대 너비 기준(cqw) 숫자다. */
export function IconBadge({ name, size = 4.2, tone = 'soft', className = '' }) {
  const Icon = ICONS[name]
  if (!Icon) return null
  const tones = {
    soft: 'bg-accent-soft text-accent',
    solid: 'bg-accent text-white',
    muted: 'bg-line/60 text-sub',
    onAccent: 'bg-white/20 text-white',
  }
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center ${tones[tone]} ${className}`}
      style={{ width: `${size}cqw`, height: `${size}cqw`, borderRadius: `${size * 0.28}cqw` }}
    >
      <Icon strokeWidth={2} style={{ width: '55%', height: '55%' }} />
    </span>
  )
}
