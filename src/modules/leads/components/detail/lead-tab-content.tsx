import { InquiriesTab } from './inquiries-tab';
import type { TabContentProps } from './lead-detail.types';
import { JourneyTab } from './journey-tab';
import { LogCard } from './log-card';
import { NotesTab } from './notes-tab';
import { VehiclesTab } from './vehicles-tab';

/** The open tab of a lead, on the lead page and in the inbox. */
export function LeadTabContent({ tab, lead, conversation, tasks }: TabContentProps) {
  switch (tab) {
    case 'conversation':
      return conversation;
    case 'tasks':
      return tasks;
    case 'journey':
      return <JourneyTab lead={lead} />;
    case 'inquiries':
      return <InquiriesTab lead={lead} />;
    case 'notes':
      return <NotesTab lead={lead} />;
    // The inbox keeps the short list; the lead page shows its own tab across the whole width
    case 'vehicles':
      return <VehiclesTab lead={lead} />;
    // The lead page shows these across the whole width
    case 'credit':
    case 'appraisals':
      return null;
    case 'activity':
      return (
        <div className="h-full overflow-y-auto p-2">
          <LogCard log={lead.log} />
        </div>
      );
  }
}
