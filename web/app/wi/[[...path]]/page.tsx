import { notFound, redirect } from 'next/navigation'
import { getStateSection } from '@/utils/state-content'

export default async function WisconsinAlias({params}: {params: Promise<{path?: string[]}>}) {
  if (!await getStateSection('wisconsin')) notFound()
  const {path = []} = await params
  redirect(['/wisconsin', ...path.map(encodeURIComponent)].join('/'))
}
