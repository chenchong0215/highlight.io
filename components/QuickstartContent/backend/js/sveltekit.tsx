import { siteUrl } from '../../../../utils/urls'
import { QuickStartContent } from '../../QuickstartContent'
import { jsGetSnippet, verifyError } from './shared-snippets'

export const JSSvelteKitContent: QuickStartContent = {
  title: 'SvelteKit',
  subtitle: 'Learn how to set up highlight.io server-side error monitoring in SvelteKit.',
  logoUrl: siteUrl('/images/quickstart/sveltekit.svg'),
  entries: [
    jsGetSnippet(['node']),
    {
      title: 'Add the Highlight SDK to your hooks.server file.',
      content:
        'In SvelteKit, server-side hooks are defined in `src/hooks.server.ts`. ' +
        'Use `H.runWithHeaders` to wrap your request handler so that backend errors are linked to the frontend session that made the request. ' +
        'Make sure `tracingOrigins` is set in your `H.init()` call on the client (in `hooks.client.ts`) so the header linking works.',
      code: {
        text: `// src/hooks.server.ts
import { H } from '@highlight-run/node'
import { sequence } from '@sveltejs/kit/hooks'

const handleHighlight = async ({ event, resolve }) => {
  return await H.runWithHeaders(
    {
      headers: event.request.headers,
      projectID: '<YOUR_PROJECT_ID>',
    },
    () => resolve(event),
  )
}

export const handle = sequence(handleHighlight)`,
        language: 'js',
      },
    },
    {
      title: 'Report errors from server-side load functions.',
      content:
        'For errors thrown in `+page.server.ts` load functions, use `H.parseHeaders` and `H.consumeError` ' +
        'to link the error to the frontend session.',
      code: {
        text: `// +page.server.ts
import { H } from '@highlight-run/node'
import { error } from '@sveltejs/kit'

export async function load({ locals, request }) {
  try {
    const data = await fetchData()
    return { data }
  } catch (e) {
    const parsed = H.parseHeaders(request.headers)
    H.consumeError(e as Error, parsed?.secureSessionId, parsed?.requestId)
    throw error(500, 'Internal server error')
  }
}`,
        language: 'js',
      },
    },
    verifyError(
      'SvelteKit server',
      `// src/hooks.server.ts
import { H } from '@highlight-run/node'

const handleHighlight = async ({ event, resolve }) => {
  return await H.runWithHeaders(
    { headers: event.request.headers, projectID: '<YOUR_PROJECT_ID>' },
    () => {
      throw new Error('sample error!')
      return resolve(event)
    },
  )
}

export const handle = sequence(handleHighlight)`,
    ),
  ],
}
