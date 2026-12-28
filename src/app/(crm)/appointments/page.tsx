import { AppointmentsPage, type AppointmentType } from '@/modules/appointments';

const TYPES: readonly AppointmentType[] = ['test_drive', 'showroom_visit', 'finance', 'delivery'];

export default async function Page({ searchParams }: PageProps<'/appointments'>) {
  const { type } = await searchParams;
  return <AppointmentsPage initialType={TYPES.find((value) => value === type)} />;
}
