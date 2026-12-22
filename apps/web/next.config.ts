import type { NextConfig } from 'next'
import { z } from 'zod'

const origin = z
  .url({ protocol: /^https?$/ })
  .parse(process.env.API_ORIGIN ?? 'http://127.0.0.1:3001')
const backend = new URL(origin)
if (
  backend.username ||
  backend.password ||
  backend.pathname !== '/' ||
  backend.search ||
  backend.hash
) {
  throw new Error(
    'API_ORIGIN must be an HTTP(S) origin without credentials or a path',
  )
}
if (process.env.VERCEL && !process.env.API_ORIGIN) {
  throw new Error('Configure API_ORIGIN for each Vercel environment')
}

const config: NextConfig = {
  poweredByHeader: false,
  ...(process.env.MMM_E2E === '1' && { distDir: '.next-e2e' }),
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: backend.origin + '/api/v1/:path*',
      },
    ]
  },
}

export default config
