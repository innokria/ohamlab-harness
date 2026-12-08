import type { ConversationViewDefinition, ConversationViewBuilder } from '@ohamlab/dsh-client-runtime/client'
import type { Context } from '@ohamlab/cordis'

/** Minimal snapshot shape for the LLM view. */
interface LlmSnapshot {
  eventNodes: readonly never[]
  eventLocations: Map<number, { turn?: number; step?: number }>
  requests: readonly never[]
  callSchemas: Map<string, never>
  partial: null
  runningCalls: readonly never[]
}

/** Empty snapshot returned until the session has LLM data. */
const EMPTY_LLM_SNALLOT: LlmSnapshot = {
  eventNodes: [],
  eventLocations: new Map(),
  requests: [],
  callSchemas: new Map(),
  partial: null,
  runningCalls: [],
}

/** Conversation view definition for the LLM tab. */
export const llmViewDefinition: ConversationViewDefinition<
  never,
  LlmSnapshot
> = {
  target: 'llm',
  create: () => ({
    nodes: new Map(),
    positions: new Map(),
    contributions: [],
    ...EMPTY_LLM_SNALLOT,
    rebuildContributions: () => {},
    replace: () => EMPTY_LLM_SNALLOT,
    apply: () => EMPTY_LLM_SNALLOT,
  }),
}

/** Register the LLM view definition with the conversation views service. */
export function registerLlmView(ctx: Context): void {
  ctx.conversationViews.register(llmViewDefinition)
}
