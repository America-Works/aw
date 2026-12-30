import { getOffices } from '@/utils/content';
export const revalidate = 60
import ContactClient from './ContactClient';

export default function ContactPage() {
  const offices = getOffices({ includeDirectoryOnly: true });
  return <ContactClient offices={offices} />;
}
