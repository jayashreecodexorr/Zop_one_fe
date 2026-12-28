import type { MessageTemplate } from '@/modules/conversations';

export const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: 'template-1',
    name: 'First reply',
    text: 'Hi {firstName}, this is {agentName}. Thanks for your interest! When is a good time to talk?',
  },
  {
    id: 'template-2',
    name: 'Book a test drive',
    text: 'Hi {firstName}, the vehicle is ready for a test drive. Would today or tomorrow work for you?',
  },
  {
    id: 'template-3',
    name: 'Appointment reminder',
    text: 'Hi {firstName}, a reminder of your visit with us. Reply YES to confirm. – {agentName}',
  },
  {
    id: 'template-4',
    name: 'Documents needed',
    text: "Hi {firstName}, please send your driver's licence and proof of insurance so we can get started.",
  },
];
