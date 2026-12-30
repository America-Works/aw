import { makeRouteHandler } from '@keystatic/next/route-handler'
import config from '../../../../keystatic.config'
import { keystaticMode } from '@/lib/keystatic-storage'

const handlers = makeRouteHandler({ config })
const off = () => new Response('Not found', { status: 404 })

export const GET = (req: Request) => (['off', 'cloud'].includes(keystaticMode()) ? off() : handlers.GET(req))
export const POST = (req: Request) => (['off', 'cloud'].includes(keystaticMode()) ? off() : handlers.POST(req))
