import type { JourneyStage } from './lead-journey.types';
import type { LeadMilestones } from './lead-profile.types';

/** When a step of the journey was reached first; null when not yet, or for a step ticked by hand. */
export const milestoneOf = (
  milestones: LeadMilestones | undefined,
  step: JourneyStage,
): string | null => {
  if (!milestones) return null;
  const dates: Readonly<Record<string, string | null>> = {
    created: milestones.created_at,
    contacted: milestones.first_contact_at,
    appointment: milestones.first_booking_at,
    visit: milestones.first_visit_at,
    test_drive: milestones.first_drive_at,
    numbers: milestones.first_quote_at,
    sold: milestones.sold_at,
  };
  return dates[step] ?? null;
};
