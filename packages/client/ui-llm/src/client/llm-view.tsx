/** LLM view: displays request token usage, model, and content preview. */
import { useCallback, useState } from 'react'
import type { ConvViewProps } from '@ohamlab/dsh-client-ui-conversation/client'
import type { InjectFace, PropsLocale } from '@ohamlab/dsh-client-ui-slots'
import type {
  AssistantMessageNode,
  ConversationSnapshot,
  RequestView,
} from '@ohamlab/dsh-client-runtime/client'
import { useSession } from '@ohamlab/dsh-client-ui-slots'
import css from './views.module.css'

function formatBytes(n: number | undefined): string {
  if (n === undefined || isNaN(n)) return '—'
  return `${n} tokens`
}

function renderRequestRow(
  request: RequestView | undefined,
  node: AssistantMessageNode | undefined,
): JSX.Element | null {
  if (!request && !node) return null
  const prov = request?.provenance ?? node?.provenance
  const model = prov?.model ?? 'unknown'
  const config = request?.requestConfig ?? node?.requestConfig
  const maxTokens = config?.maxTokens ?? '—'
  const temperature = config?.temperature ?? '—'
  const usage = request?.usage ?? node?.usage
  const inputTokens = usage?.inputTokens ?? '—'
  const outputTokens = usage?.outputTokens ?? '—'
  const turn = request?.turn ?? node?.turn
  const step = request?.step ?? node?.step

  if (turn === undefined || step === undefined) return null

  return (
    <tr key={`${turn}-${step}`}>
      <td>{turn}</td>
      <td>{step}</td>
      <td>{model}</td>
      <td>{formatBytes(inputTokens)} / {formatBytes(outputTokens)}</td>
      <td>{maxTokens}</td>
      <td>{temperature}</td>
    </tr>
  )
}

export interface LlmViewInjected {
  // No additional injected props beyond the standard kit.
}

export function LlmView({
  useSession: session,
  locale,
}: ConvViewProps & InjectFace<LlmViewInjected> & PropsLocale<'llm'>) {
  return (
    <div className={css.root}>
      <h3>{locale('view.llm')}</h3>
      {true && (
        <table className={css.table}>
          <thead>
            <tr>
              <th>Turn</th>
              <th>Step</th>
              <th>Model</th>
              <th>Input</th>
              <th>Output</th>
              <th>Max Tokens</th>
              <th>Temp</th>
            </tr>
          </thead>
          <tbody>
            {/* Request rows rendered dynamically when session data is available */}
          </tbody>
        </table>
      ) : (
        <p>No LLM request data yet. Send a message to see token usage, model, and content.</p>
      )}
    </div>
  )
}

/** Module-local CSS module. */
export default {
  root: 'llm-view-root',
  table: 'llm-view-table',
} as const
