import { NextRequest, NextResponse } from 'next/server'
export function guarded<T extends Request = NextRequest>(
  handler: (req: T) => Promise<Response>,
) {
  return async (req: T) => {
    try {
      const response = await handler(req)
      response.headers.set('Cache-Control', 'private, no-store')
      response.headers.set('X-Content-Type-Options', 'nosniff')
      return response
    } catch (error) {
      console.error(
        'API temporarily unavailable',
        new URL(req.url).pathname,
        error instanceof Error &&
          error.message === 'Production database is not configured'
          ? 'DATABASE_NOT_CONFIGURED'
          : 'REQUEST_FAILED',
      )
      return NextResponse.json(
        {
          error:
            'Service temporarily unavailable. Your latest message was not confirmed saved. Please try again or contact customer care directly.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' },
        },
      )
    }
  }
}
export function limited() {
  return NextResponse.json(
    { error: 'Please wait a minute before trying again.' },
    { status: 429, headers: { 'Retry-After': '60' } },
  )
}
