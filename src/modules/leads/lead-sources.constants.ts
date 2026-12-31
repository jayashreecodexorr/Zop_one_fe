import {
  BadgeDollarSign,
  CarFront,
  Footprints,
  Globe,
  Mail,
  Megaphone,
  MessageSquareText,
  Phone,
  Search,
  Tag,
  UsersRound,
} from 'lucide-react';
import { BRAND_PATHS } from '@/shared/constants/brand-paths.constants';
import type { SourceIconConfig } from './lead-source.types';

/** The picture of each source; a source the dealership added has a plain tag. */
export const SOURCE_ICONS: Readonly<Partial<Record<string, SourceIconConfig>>> = {
  whatsapp: { path: BRAND_PATHS.whatsapp, className: 'bg-source-whatsapp' },
  instagram: { path: BRAND_PATHS.instagram, className: 'bg-source-instagram' },
  facebook: { path: BRAND_PATHS.facebook, className: 'bg-source-facebook' },
  meta_ads: { icon: Megaphone, className: 'bg-source-facebook' },
  google_ads: { icon: Search, className: 'bg-source-search' },
  email: { icon: Mail, className: 'bg-source-email' },
  text_message: { icon: MessageSquareText, className: 'bg-source-text' },
  website: { icon: Globe, className: 'bg-source-website' },
  walk_in: { icon: Footprints, className: 'bg-source-walk-in' },
  autotrader: { icon: CarFront, className: 'bg-source-listing' },
  cargurus: { icon: BadgeDollarSign, className: 'bg-source-listing' },
  referral: { icon: UsersRound, className: 'bg-source-referral' },
  phone_up: { icon: Phone, className: 'bg-source-phone' },
};

export const OTHER_SOURCE_ICON: SourceIconConfig = { icon: Tag, className: 'bg-source-email' };
