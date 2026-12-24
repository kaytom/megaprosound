import {
  AudioWaveform,
  Briefcase,
  Building2,
  Cable,
  CalendarCheck,
  Church,
  Clock,
  Disc3,
  Drum,
  Guitar,
  Headphones,
  Heart,
  Lightbulb,
  Mic,
  Music,
  Package,
  PartyPopper,
  Piano,
  Radio,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Speaker,
  Truck,
  Wrench,
  Zap,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { IconName } from '@/types/api';

// Maps the icon names used in API payloads to icon components, so content
// editors choose icons by name without touching code.
const ICONS: Record<IconName, ComponentType<LucideProps>> = {
  speaker: Speaker,
  sliders: SlidersHorizontal,
  mic: Mic,
  music: Music,
  drum: Drum,
  guitar: Guitar,
  piano: Piano,
  lightbulb: Lightbulb,
  zap: Zap,
  cable: Cable,
  truck: Truck,
  wrench: Wrench,
  'shopping-bag': ShoppingBag,
  disc: Disc3,
  headphones: Headphones,
  calendar: CalendarCheck,
  building: Building2,
  party: PartyPopper,
  church: Church,
  heart: Heart,
  briefcase: Briefcase,
  shield: ShieldCheck,
  clock: Clock,
  package: Package,
  waveform: AudioWaveform,
  radio: Radio,
};

export function Icon({ name, ...props }: { name: IconName | string } & LucideProps) {
  const Cmp = ICONS[name as IconName] ?? Package;
  return <Cmp aria-hidden="true" strokeWidth={1.75} {...props} />;
}
