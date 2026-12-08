/**
 * LLM view tab plugin contributing one entry to the conversation view strip.
 * Registers the 'llm' tab alongside trajectory and chat.
 * @module dsh-client-ui-llm/client
 */
import type { Context } from '@ohamlab/cordis'
import type { SessionId } from '@ohamlab/dsh-client-runtime/client'
// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@ohamlab/dsh-client-locale/client'
// Type-only: the 'conversation.view' SlotMap row (declared by the slot's
// owning package) must be in the program for the register calls to type.
import type {} from '@ohamlab/dsh-client-ui-conversation/client'
// Required services: the conversation slot, conversation views, sessions, and locale.
export const inject = ['slots', 'conversationViews', 'sessions', 'locale']

import { en, NS, zh } from './locales.ts'
import { registerLlmView } from './llm-contract.ts'
import { LlmView } from './llm-view.tsx'

/** Client plugin body: register the LLM view tab. The registration
 * rides the slot service's effect wrapper, so plugin unload removes the tab.
 * @param ctx - client root context.
 */
export function apply(ctx: Context): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-llm: dictionaries')
  // Register the LLM view definition with the conversation views service.
  registerLlmView(ctx)
  // Registration-time text (the view tab label) reads through the bound
  // translate as a thunk, so it follows the active locale without
  // re-registration.
  const t = ctx.locale.bind(NS)
  ctx.slots.inject('conversation.view', () => ctx.slots.register({
    name: 'conversation.view',
    id: 'llm',
    order: 20,
    locale: NS,
    label: () => t('view.llm'),
    inject: (sessionId: SessionId): {} => ({
      // No additional injected props needed beyond the standard kit.
    }),
  }, LlmView))
}
