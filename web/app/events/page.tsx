import { getEvents } from '@/utils/content';
import EventsClient from './EventsClient';

import { getStateSections } from '@/utils/state-content';

export default async function EventsPage() {
  const states = new Set((await getStateSections()).map(s => s.slug));
  const events = getEvents().filter(event => !event.state || states.has(event.state));
  return <EventsClient events={events} />;
}
