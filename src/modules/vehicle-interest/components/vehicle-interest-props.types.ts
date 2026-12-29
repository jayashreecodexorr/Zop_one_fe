import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type {
  InterestLevel,
  InterestStatus,
  InterestVehicle,
  LinkedTrade,
} from '../vehicle-interest.types';

export interface VehiclesTabProps {
  leadId: string;
}

export interface InterestSectionProps {
  vehicle: InterestVehicle;
}

export interface LinkedTradeProps {
  leadId: string;
  trade: LinkedTrade;
}

export interface InterestDialogProps extends InterestSectionProps {
  onClose: () => void;
}

export interface EditInterestDialogProps extends InterestDialogProps {
  /** A status picked in the pill that needs more, such as not_interested. */
  status?: InterestStatus;
}

export interface InterestForm {
  status: InterestStatus;
  interest_level: InterestLevel | '';
  feedback: string;
  end_reason: string;
}

export interface VehiclePickerProps {
  leadId: string;
  vehicles: readonly InterestVehicle[];
  value: string;
  onChange: (id: string) => void;
}

export interface PanelSectionProps {
  /** Lines the content up with the title instead of the icon. */
  isIndented?: boolean;
  icon: LucideIcon;
  title: string;
  /** Small text below the title. */
  subtitle?: string;
  /** Next to the title, for example a count. */
  badge?: ReactNode;
  /** On the right of the title row. */
  action?: ReactNode;
  children?: ReactNode;
}

export interface PhotosDialogProps {
  photos: readonly string[];
  /** Index of the photo shown first. */
  start: number;
  onClose: () => void;
}
