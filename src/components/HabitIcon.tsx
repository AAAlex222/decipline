import {
  BookOpen, Dumbbell, Droplets, Moon, Apple, Music, Pen, Video,
  Heart, Code, Camera, Globe, Star, Leaf, Smile, Zap, Trophy, Flame,
  type LucideProps,
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<LucideProps>> = {
  BookOpen,
  Dumbbell,
  Droplets,
  Moon,
  Apple,
  Music,
  Pen,
  Video,
  Heart,
  Code,
  Camera,
  Globe,
  Star,
  Leaf,
  Smile,
  Zap,
  Trophy,
  Running: Flame, // fallback
};

interface HabitIconProps {
  iconKey?: string;
  size?: number;
  color?: string;
  className?: string;
}

export default function HabitIcon({
  iconKey = 'Star',
  size = 20,
  color = '#F98B39',
  className = '',
}: HabitIconProps) {
  const IconComp = ICON_MAP[iconKey] || Star;
  return (
    <span data-cmp="HabitIcon" className={className}>
      <IconComp size={size} color={color} strokeWidth={2} />
    </span>
  );
}
