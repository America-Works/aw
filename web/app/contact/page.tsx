import { getOffices } from '@/utils/content';
import ContactClient from './ContactClient';

type Props = { searchParams: Promise<{ state?: string | string[] }> };

export default async function ContactPage({ searchParams }: Props) {
  const offices = getOffices({ includeDirectoryOnly: true });
  const { state } = await searchParams;
  const query = typeof state === 'string' ? state.trim().toUpperCase() : '';
  const selected = query && offices.find(o =>
    o.stateCode?.toUpperCase() === query || o.state.toUpperCase() === query
  );
  return <ContactClient offices={offices} activeState={selected ? selected.state : 'all'} />;
}
