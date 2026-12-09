import { useState } from 'react'
import type { ConvViewProps } from '@ohamlab/dsh-client-ui-conversation/client'
import type { InjectFace, PropsLocale } from '@ohamlab/dsh-client-ui-slots'
import type {} from '@ohamlab/dsh-client-ui-trajectory/client'
import type { RequestView } from '@ohamlab/dsh-client-runtime/client'
import css from './views.module.css'

type Usage = Record<string, unknown>
function tokens(usage: unknown, key: string): number | undefined {
  if (!usage || typeof usage !== 'object') return undefined
  const value = (usage as Usage)[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}
function Json({ value }: { value: unknown }) {
  return <pre className={css.code}>{value == null ? 'Not recorded' : JSON.stringify(value, null, 2)}</pre>
}
interface LlmInjected { loadOlder: () => Promise<void> }
export function LlmView({ useSession, loadOlder, t }: ConvViewProps & InjectFace<LlmInjected> & PropsLocale<'llm'>) {
  const inspection = useSession(snapshot => snapshot.views.get('trajectory'))
  const hasMore = useSession(snapshot => snapshot.hasMore)
  const loading = useSession(snapshot => snapshot.loadingOlder || snapshot.openState === 'loading')
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')
  const requests = inspection?.requests ?? []
  const keys = ['inputTokens', 'outputTokens', 'cacheReadTokens', 'cacheWriteTokens', 'reasoningTokens']
  const labels = ['Input', 'Output', 'Cache read', 'Cache write', 'Reasoning']
  const model = (r: RequestView) => r.provenance?.model ?? r.requestConfig?.model ?? 'Unknown model'
  const visible = requests.filter(r => `${model(r)} ${r.status} ${r.purpose} ${r.turn} ${r.step}`.toLowerCase().includes(filter.toLowerCase()))
  return <section className={css.root}>
    <h3>{t('view.llm')} · Request inspector</h3>
    <p>Recorded session requests · {requests.length} loaded · {requests.filter(r => r.status === 'running').length} running</p>
    <div className={css.summary}>{keys.map((key, i) => {
      const values = requests.map(r => tokens(r.usage, key)).filter((n): n is number => n !== undefined)
      return <div key={key}><small>{labels[i]}</small><strong>{values.length ? values.reduce((a,b) => a+b,0).toLocaleString() : '—'}</strong></div>
    })}</div>
    <input aria-label="Filter requests" placeholder="Filter model, status, turn…" value={filter} onChange={e => setFilter(e.target.value)} />
    {hasMore && <button disabled={loading} onClick={() => { setError(''); void loadOlder().catch(e => setError(String(e))) }}>Load older requests</button>}
    {error && <p role="alert">{error}</p>}
    {loading && <p>Loading history…</p>}
    {!requests.length && !loading && <p>No recorded LLM requests yet. Send a message to begin.</p>}
    {requests.length > 0 && !visible.length && <p>No matching requests.</p>}
    {[...visible].reverse().map(r => {
      const node = inspection?.eventNodes.find(n => n.kind === 'assistant' && n.seq === r.resultSeq)
      const partial = inspection?.partial
      const output = r.purpose === 'compaction' ? r.rawOutput ?? r.summary : node?.kind === 'assistant' ? node.blocks : r.status === 'running' && partial?.turn === r.turn && partial.step === r.step ? partial.blocks : undefined
      const duration = r.completedAt === null ? undefined : Math.max(0, r.completedAt - r.startedAt)
      return <details className={css.request} key={r.startSeq}>
        <summary><strong>{model(r)}</strong> · {r.status} · {r.purpose} · Turn {r.turn ?? '—'} / Step {r.step} · {duration === undefined ? '—' : `${duration} ms`}<div className={css.metrics}>{keys.map((key,i) => <span key={key}>{labels[i]}: {tokens(r.usage,key)?.toLocaleString() ?? '—'}</span>)}</div></summary>
        <p>Provider: {r.provenance?.provider ?? r.requestConfig?.provider ?? '—'} · Started: {new Date(r.startedAt).toLocaleString()} · Sequence: {r.startSeq}</p>
        {r.error && <p role="alert">{r.error}</p>}
        <h4>Request configuration</h4><Json value={r.requestConfig} />
        <h4>Reported usage</h4><Json value={r.usage} />
        {r.purpose === 'assistant' && <><h4>System prompt</h4><pre className={css.code}>{r.prompt?.system ?? 'Not recorded'}</pre><h4>Tool schemas</h4><Json value={r.prompt?.tools} /><h4>Retry / prompt change</h4><Json value={{ retry: r.retry, maxRetries: r.maxRetries, retryDelayMs: r.retryDelayMs, promptChange: r.promptChange }} /></>}
        <h4>Recorded output / streaming blocks</h4><Json value={output} />
      </details>
    })}
    <p className={css.note}>Token totals include only loaded requests with reported usage. This inspector shows recorded session data, not raw HTTP payloads or unrecorded provider internals.</p>
  </section>
}
