import type { Context } from '@ohamlab/cordis'
import type { SessionId } from '@ohamlab/dsh-client-runtime/client'
import type {} from '@ohamlab/dsh-client-locale/client'
import type {} from '@ohamlab/dsh-client-ui-conversation/client'

import { en, NS, zh } from './locales.ts'
import { LlmView } from './llm-view.tsx'

export const inject = ['slots', 'sessions', 'locale']

export function apply(ctx: Context): void {
  ctx.effect(
    () => ctx.locale.register(NS, { zh, en }),
    'ui-llm: dictionaries',
  )

  const t = ctx.locale.bind(NS)

  ctx.slots.inject('conversation.view', () =>
    ctx.slots.register({
      name: 'conversation.view',
      id: 'llm',
      order: 20,
      locale: NS,
      label: () => t('view.llm'),
      inject: (sessionId: SessionId) => ({
        loadOlder: async () => {
          await ctx.sessions.binding(sessionId)?.session.loadOlder()
        },
      }),
    }, LlmView),
  )
}
