import { useEffect, useMemo, useState } from 'react'

type IconName = 'monitor' | 'grid' | 'terminal' | 'activity' | 'file' | 'settings' | 'chevron' | 'arrow' | 'sun' | 'moon' | 'search' | 'download' | 'check' | 'code' | 'bolt' | 'clock' | 'context' | 'shield' | 'plus' | 'stop'
function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, React.ReactNode> = {
    monitor: <><rect x="2" y="3" width="20" height="14" rx="2.5" /><path d="M9 21h6m-3-4v4M5 10h3l2-4 3 8 2-4h4" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    terminal: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="m7 9 3 3-3 3m6 0h4" /></>,
    activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
    file: <><path d="M14 3H6v18h12V7zM14 3v5h4M9 12h6m-6 4h6" /></>,
    settings: <><path d="m9 3-1 3-3 1v3l-2 2 2 2v3l3 1 1 3h6l1-3 3-1v-3l2-2-2-2V7l-3-1-1-3z" /><circle cx="12" cy="12" r="3" /></>,
    chevron: <path d="m9 5 7 7-7 7" />,
    arrow: <path d="M5 16 16 5M5 5h11v11" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" /></>,
    moon: <path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z" />,
    search: <><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5" /></>,
    download: <path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5" />,
    check: <path d="m5 12 4 4L19 6" />,
    code: <path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18" />,
    bolt: <path d="m13 2-9 12h7l-1 8 10-13h-7z" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    context: <><path d="M8 3H4v5m12-5h4v5M4 16v5h4m12-5v5h-4" /><rect x="8" y="8" width="8" height="8" rx="2" /></>,
    shield: <><path d="m12 2 8 3v7c0 5-8 10-8 10S4 17 4 12V5z" /><path d="m8 12 3 3 5-6" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    stop: <rect x="5" y="5" width="14" height="14" rx="2" />,
  }
  return <svg className={`h-5 w-5 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

type Session = { id: string; title: string; project: string; status: string; tokens: number; context: number; reads: number; date: string; day: number; dateKey?: string }
type AuditEvent = { id: number; time: string; title: string; detail: string; icon: IconName }
const initialSessions: Session[] = [
  { id: 'S-024', title: 'Refatorar autenticação', project: 'sentinel-web', status: 'Concluída', tokens: 84520, context: 68, reads: 42, date: '30 jun., 14:32', day: 29 },
  { id: 'S-023', title: 'Adicionar testes de sessão', project: 'codex-adapter', status: 'Concluída', tokens: 62340, context: 42, reads: 28, date: '29 jun., 16:10', day: 28 },
  { id: 'S-022', title: 'Revisar camada de segurança', project: 'sentinel-web', status: 'Interrompida', tokens: 49280, context: 87, reads: 36, date: '27 jun., 10:45', day: 26 },
  { id: 'S-021', title: 'Documentar eventos JSON-RPC', project: 'codex-adapter', status: 'Concluída', tokens: 31260, context: 31, reads: 14, date: '25 jun., 09:18', day: 24 },
]
const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const shiftDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
const mondayOf = (date: Date) => shiftDays(date, -((date.getDay() + 6) % 7))
const number = new Intl.NumberFormat('pt-BR')
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
const sessionDate = (s: Session) => s.dateKey ?? `2025-06-${String(s.day + 1).padStart(2, '0')}`
function exampleSessions() {
  const tasks = ['Revisar código com IA', 'Gerar testes unitários', 'Documentar uma API', 'Investigar falhas com IA']
  return Array.from({ length: 26 }, (_, i): Session => {
    const date = shiftDays(new Date(2025, 11, 31), -Math.floor(i * 3.6))
    return { id: `AMOSTRA-${i + 1}`, title: tasks[i % tasks.length]!, project: i % 2 ? 'codex-adapter' : 'sentinel-web', status: i % 7 === 3 ? 'Interrompida' : 'Concluída', tokens: 18_400 + (i * 17_321) % 64_000, context: 32 + (i * 11) % 58, reads: 9 + (i * 7) % 45, date: shortDate.format(date), day: date.getDate() - 1, dateKey: localDateKey(date) }
  })
}
const demoPeriod = 'Outubro a dezembro de 2025'
const demoMonths = ['Out', 'Nov', 'Dez'].map((label, i) => ({ label, prefix: `2025-${i + 10}` }))
const initialEvents: AuditEvent[] = [
  { id: 4, time: '14:32:08', title: 'Tarefa concluída', detail: 'S-024 · Finalização confirmada no exemplo de sessão.', icon: 'check' },
  { id: 3, time: '14:31:54', title: 'Leitura de arquivo', detail: 'S-024 · src/components/auth-provider.tsx', icon: 'file' },
  { id: 2, time: '14:31:42', title: 'Comando aprovado manualmente', detail: 'S-024 · npm test · Decisão explícita do usuário.', icon: 'shield' },
  { id: 1, time: '14:31:20', title: 'Sessão iniciada pelo aplicativo', detail: 'S-024 · Projeto sentinel-web · Ambiente demonstrativo.', icon: 'terminal' },
]
const navigation: { label: string; icon: IconName }[] = [
  { label: 'Visão geral', icon: 'grid' }, { label: 'Sessões', icon: 'terminal' },
  { label: 'Trilha de auditoria', icon: 'activity' }, { label: 'Relatórios', icon: 'file' },
]
const compact = (n: number) => n >= 1000000 ? `${(n / 1000000).toFixed(2).replace('.', ',')}M` : n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')}k` : String(n)
const card = 'min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)]'
const field = 'min-h-11 border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[#2078cf]'
const secondary = 'flex min-h-11 items-center justify-center gap-2 border border-[var(--line)] px-3 text-sm font-medium transition-colors hover:bg-[var(--soft)] focus-visible:ring-2 focus-visible:ring-[#2078cf] disabled:cursor-not-allowed disabled:text-[var(--muted)]'
const primary = 'flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--bg)] transition-colors hover:brightness-110 disabled:cursor-not-allowed disabled:bg-[var(--soft)] disabled:text-[var(--muted)]'

function Badge({ status }: { status: string }) {
  const color = status === 'Concluída' ? 'bg-[var(--success-bg)] text-[var(--success)]' : status.includes('aprovação') || status.includes('Aguardando') ? 'bg-[var(--warning-bg)] text-[var(--warning)]' : 'bg-[var(--soft)] text-[var(--muted)]'
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs ${color}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>
}

export default function App() {
  const [dark, setDark] = useState(true)
  const [page, setPage] = useState('Visão geral')
  const [period, setPeriod] = useState(demoPeriod)
  const [project, setProject] = useState('Todos os projetos')
  const [query, setQuery] = useState('')
  const [sessions, setSessions] = useState(() => [...exampleSessions(), ...initialSessions])
  const [events, setEvents] = useState(initialEvents)
  const [selected, setSelected] = useState<string | null>(null)
  const [day, setDay] = useState<string | null>(null)
  const [path, setPath] = useState('')
  const [task, setTask] = useState('')
  const [agent, setAgent] = useState('')
  const [sessionAgent, setSessionAgent] = useState('')
  const [authorized, setAuthorized] = useState(false)
  const [error, setError] = useState('')
  const [active, setActive] = useState<string | null>(null)
  const [status, setStatus] = useState('Pronta para simular')
  useEffect(() => { document.title = 'Agent Sentinel · Sessões de IA' }, [])
  const go = (next: string) => { setPage(next); setQuery(''); setSelected(null); setDay(null) }
  const calendarSessions = useMemo(() => sessions.filter(s => (period !== demoPeriod || demoMonths.some(m => sessionDate(s).startsWith(m.prefix))) && (period !== 'Junho 2025' || initialSessions.some(i => i.id === s.id)) && (period !== 'Sessão atual' || s.id === active) && (project === 'Todos os projetos' || s.project === project) && `${s.title} ${s.project} ${s.id}`.toLowerCase().includes(query.toLowerCase())), [sessions, period, active, project, query])
  const visible = calendarSessions.filter(s => day === null || sessionDate(s) === day)
  const totalTokens = visible.reduce((n, s) => n + s.tokens, 0)
  const totalReads = visible.reduce((n, s) => n + s.reads, 0)
  const avgContext = visible.length ? Math.round(visible.reduce((n, s) => n + s.context, 0) / visible.length) : 0
  const selectedSession = sessions.find(s => s.id === selected)
  const filteredEvents = events.filter(e => `${e.title} ${e.detail}`.toLowerCase().includes(query.toLowerCase()))
  const log = (title: string, detail: string, icon: IconName) => setEvents(prev => [{ id: Date.now(), time: new Date().toLocaleTimeString('pt-BR'), title, detail, icon }, ...prev])
  const updateStatus = (next: string) => {
    setStatus(next)
    setSessions(prev => prev.map(s => s.id === active ? { ...s, status: next } : s))
  }
  const startDemo = (e: React.FormEvent) => {
    e.preventDefault()
    const normalized = path.trim()
    if (!(/^(\/|[A-Za-z]:[\\/])/.test(normalized)) || /^(\/+|[A-Za-z]:[\\/]?)$/.test(normalized) || normalized.split(/[\\/]/).includes('..')) {
      setError('Informe um caminho absoluto de projeto, sem usar a raiz ou segmentos “..”.'); return
    }
    if (!agent.trim() || !authorized || !task.trim()) { setError('Informe o agente, descreva a tarefa e autorize o diretório.'); return }
    if (active && !['Concluída', 'Interrompida', 'Falhou'].includes(status)) return
    const id = `DEMO-${Date.now().toString().slice(-6)}`
    const now = new Date()
    setSessions(prev => [{ id, title: task.trim(), project: normalized.split(/[\\/]/).filter(Boolean).pop() || 'projeto-local', status: 'Em execução', tokens: 0, context: 0, reads: 0, date: now.toLocaleString('pt-BR'), day: now.getDate() - 1, dateKey: localDateKey(now) }, ...prev])
    setActive(id); setStatus('Em execução'); setError(''); setTask(''); setAuthorized(false); setPeriod('Todas as sessões')
    setSessionAgent(agent.trim())
    log('Simulação iniciada', `${id} · Agente: ${agent.trim()} · Nenhum comando foi executado.`, 'terminal')
  }
  const decide = (approved: boolean) => {
    updateStatus('Em execução')
    log(approved ? 'Aprovação concedida na simulação' : 'Comando recusado na simulação', `${active} · npm test · Decisão manual; nada enviado ao Codex.`, 'shield')
  }
  const exportReport = () => {
    const csv = '\uFEFFSessão,Tarefa,Projeto,Status,Tokens,Contexto (%),Leituras\n' + visible.map(s => [s.id, s.title, s.project, s.status, s.tokens, s.context, s.reads].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a'); link.href = url; link.download = 'agent-sentinel-demonstracao.csv'; link.click(); URL.revokeObjectURL(url)
  }
  const busy = active !== null && !['Concluída', 'Interrompida', 'Falhou'].includes(status)
  const palette = dark ? {
    '--bg': '#191918', '--surface': '#222220', '--soft': '#30302c', '--line': '#3b3a35', '--text': '#f3f0e9', '--muted': '#b9b6ad',
    '--accent': '#c6d5aa', '--active': '#30362a', '--success': '#c6d5aa', '--success-bg': '#30362a', '--warning': '#f2ce87', '--warning-bg': '#332b1c',
  } : {
    '--bg': '#f4f2ed', '--surface': '#fffdfa', '--soft': '#eeece5', '--line': '#dedbd2', '--text': '#282922', '--muted': '#5e6054',
    '--accent': '#40542f', '--active': '#e8edde', '--success': '#40542f', '--success-bg': '#e8edde', '--warning': '#825b15', '--warning-bg': '#fff3da',
  }
  return (
    <div style={palette as React.CSSProperties} className="min-h-screen overflow-x-hidden bg-[var(--bg)] font-sans text-[var(--text)]">
      <aside className="fixed inset-y-0 z-20 hidden w-[232px] flex-col border-r border-[var(--line)] bg-[var(--bg)] lg:flex">
        <button onClick={() => go('Visão geral')} aria-label="Agent Sentinel início" className="flex min-h-[96px] items-center gap-3 px-6 text-left focus-visible:ring-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--active)] text-[var(--accent)]"><Icon name="monitor" className="!h-6 !w-6" /></span>
          <span className="text-base font-semibold tracking-tight">Agent Sentinel</span>
        </button>
        <button onClick={() => go('Sessões')} className="mx-5 mb-7 flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] text-sm font-semibold hover:bg-[var(--soft)]"><Icon name="plus" className="text-[var(--accent)]" />Nova tarefa</button>
        <nav aria-label="Navegação principal" className="space-y-1 px-3">{navigation.map(n => <button key={n.label} aria-current={page === n.label ? 'page' : undefined} onClick={() => go(n.label)} className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-4 text-sm ${page === n.label ? 'bg-[var(--active)] font-semibold text-[var(--accent)]' : 'text-[var(--muted)] hover:bg-[var(--soft)]'}`}><Icon name={n.icon} />{n.label}</button>)}</nav>
        <div className="mt-auto p-4">
          <button onClick={() => go('Configurações')} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm text-[var(--muted)] hover:bg-[var(--soft)]"><Icon name="settings" />Configurações</button>
          <div className="mt-3 flex items-center gap-3 border-t border-[var(--line)] pt-5"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--soft)] text-[var(--accent)]"><Icon name="code" /></span><div><p className="text-sm font-medium">Workspace local</p><p className="text-xs text-[var(--muted)]">MVP · v0.1.0</p></div><button aria-label="Alternar tema" aria-pressed={dark} onClick={() => setDark(!dark)} className="ml-auto flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-[var(--soft)]"><Icon name={dark ? 'sun' : 'moon'} /></button></div>
        </div>
      </aside>
      <div className="lg:ml-[232px]">
        <header className="flex min-h-[73px] items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-5 md:px-8">
          <div className="flex items-center gap-3 text-sm"><Icon name="monitor" className="text-[var(--accent)] lg:hidden" /><span className="hidden text-[var(--muted)] sm:inline">Agent Sentinel</span><Icon name="chevron" className="hidden !h-3 !w-3 text-[var(--muted)] sm:block" /><span>{page}</span></div>
          <div className="flex items-center gap-4"><span className="flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--muted)]"><span className="h-1.5 w-1.5 rounded-full bg-[#5caaff]" />Modo demonstração</span><button onClick={() => setDark(!dark)} aria-label={dark ? 'Ativar tema claro' : 'Ativar tema escuro'} aria-pressed={dark} className="flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-[var(--soft)]"><Icon name={dark ? 'sun' : 'moon'} /></button></div>
        </header>
        <nav aria-label="Navegação móvel" className="flex gap-2 overflow-x-auto border-b border-[var(--line)] px-4 lg:hidden">{[...navigation.map(n => n.label), 'Configurações'].map(n => <button key={n} onClick={() => go(n)} className={`min-h-11 whitespace-nowrap px-3 text-sm ${n === page ? 'font-semibold text-[var(--accent)]' : 'text-[var(--muted)]'}`}>{n}</button>)}</nav>
        <main className="mx-auto max-w-[1350px] px-5 py-8 md:px-10">
          <section className="mb-7 flex items-center justify-between gap-8 border-b border-[var(--line)] pb-7">
            <div>
              <h1 className="text-3xl font-bold leading-[1.1] tracking-[-0.04em] md:text-5xl">{page === 'Visão geral' ? 'Explore suas sessões' : page}</h1>
              <p className="mt-4 max-w-lg text-sm leading-7 text-[var(--muted)] md:text-base">Acompanhe o consumo de tokens, revise aprovações e entenda o que aconteceu em cada sessão.</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {page !== 'Sessões' && <button onClick={() => go('Sessões')} className={`${primary} !rounded-full`}><Icon name="plus" className="!h-4 !w-4" />Nova tarefa</button>}
                <span className="inline-flex items-center gap-2 text-sm text-[var(--muted)]"><span className="size-2 rounded-full bg-[var(--muted)]" />Demonstração · Nenhum agente conectado</span>
              </div>
            </div>
            {page === 'Visão geral' && <OverviewArtwork />}
          </section>
          {page === 'Visão geral' && <Telemetry sessions={visible} referenceDate={period === demoPeriod ? new Date(2025, 11, 31) : period === 'Junho 2025' ? new Date(2025, 5, 30) : new Date()} onNavigate={() => go('Sessões')} />}

          {page === 'Configurações' ? (
            <div className="grid gap-5 xl:grid-cols-2">
              <section className={`${card} p-6`}>
                <h2 className="flex items-center gap-2 text-lg font-semibold"><Icon name="terminal" className="text-[var(--accent)]" />Conexão com agentes</h2>
                <p className="mt-4"><Badge status="Nenhum agente conectado" /></p>
                <p className="mt-4 text-sm leading-7 text-[var(--muted)]">Esta prévia funciona apenas no navegador. Uma conexão real exigiria um serviço na máquina do projeto e um conector compatível com o agente escolhido.</p>
                <button onClick={() => go('Sessões')} className={`${secondary} mt-4 rounded-lg`}>Explorar a simulação</button>
              </section>
              <section className={`${card} p-6`}><h2 className="flex items-center gap-2 text-lg font-semibold"><Icon name="shield" className="text-[var(--accent)]" />Segurança e limites do MVP</h2><ul className="mt-5 space-y-4 text-sm leading-6 text-[var(--muted)]">{['Uma sessão por vez; estado somente em memória.', 'Não lê sessões abertas no VS Code ou no ChatGPT.', 'Aprovações nunca são concedidas automaticamente.', 'O frontend não executa comandos nem acessa arquivos locais.', 'Sem persistência de tarefas, telemetria ou logs de prompts.', 'No app completo, sandbox e permissões seguem a configuração do Codex.'].map(t => <li key={t} className="flex gap-3"><Icon name="check" className="mt-0.5 !h-4 !w-4 text-[var(--accent)]" />{t}</li>)}</ul><div className="mt-6 border-t border-[var(--line)] pt-5"><p className="text-sm font-medium">Agent Sentinel · v0.1.0</p><p className="mt-2 text-sm leading-6 text-[var(--muted)]">MVP em validação. Produto independente, não oficial da OpenAI. Software proprietário, sem licença pública adicionada.</p></div></section>
            </div>
          ) : page === 'Sessões' ? (
            <>
              <section className={`${card} mb-6 p-6`}>
                <h2 className="text-lg font-semibold">Como funciona</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">O agente trabalha na máquina anfitriã. O navegador acompanha a sessão e reúne as decisões em um só lugar.</p>
                <ol className="mt-5 grid gap-4 md:grid-cols-3">
                  {[
                    ['Prepare o anfitrião', 'Na máquina do projeto, escolha o agente que você já usa. Uma conexão real precisaria de um conector compatível com ele.'],
                    ['Autorize a sessão', 'Indique o diretório e a tarefa. No fluxo proposto, a máquina anfitriã confirma o pareamento antes de liberar o acesso.'],
                    ['Acompanhe pelo navegador', 'Veja o andamento da tarefa, revise pedidos de aprovação e solicite uma interrupção quando precisar.'],
                  ].map(([title, detail], i) => <li key={title} className="rounded-lg bg-[var(--bg)] p-4"><h3 className="text-sm font-semibold"><span className="mr-2 text-[var(--accent)]">{i + 1}.</span>{title}</h3><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{detail}</p></li>)}
                </ol>
                <p className="mt-4 text-sm text-[var(--muted)]">Nesta demonstração, não há pareamento real nem acesso à máquina ou ao agente.</p>
              </section>
              <div className="mb-6 grid items-start gap-5 xl:grid-cols-[1fr_1fr]">
                <form onSubmit={startDemo} className={`${card} p-6`}>
                  <h2 className="font-semibold">Simular uma sessão</h2><p className="mt-2 text-sm leading-6 text-[var(--muted)]">Escolha um agente de exemplo ou digite outro nome. Nenhum projeto será acessado.</p>
                  <label htmlFor="agent" className="mb-2 mt-5 block text-sm font-medium">Agente de IA</label><input id="agent" list="agent-options" required value={agent} onChange={e => setAgent(e.target.value)} placeholder="Ex.: Claude Code" className={`${field} w-full`} disabled={busy} /><datalist id="agent-options">{['Claude Code', 'Codex', 'Gemini CLI', 'Cursor'].map(name => <option key={name} value={name} />)}</datalist>
                  <label htmlFor="project-path" className="mb-2 mt-5 block text-sm font-medium">Diretório absoluto do projeto</label><input id="project-path" required value={path} onChange={e => setPath(e.target.value)} placeholder="/workspace/meu-projeto" className={`${field} w-full font-mono`} disabled={busy} /><p className="mt-2 text-xs text-[var(--muted)]">A existência e as permissões só podem ser validadas pelo backend.</p>
                  <label htmlFor="task" className="mb-2 mt-5 block text-sm font-medium">O que o agente deve fazer?</label><textarea id="task" required value={task} onChange={e => setTask(e.target.value)} placeholder="Ex.: revisar os testes do projeto" rows={3} className={`${field} w-full resize-y py-3`} disabled={busy} />
                  <label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-6 text-[var(--muted)]"><input type="checkbox" checked={authorized} disabled={busy} onChange={e => setAuthorized(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#2078cf]" />Autorizo o uso deste diretório no fluxo demonstrativo. No aplicativo real, a autorização será exigida novamente.</label>
                  {error && <p role="alert" className="mt-3 text-sm text-[var(--warning)]">{error}</p>}<button disabled={busy || !authorized || !task.trim() || !path.trim()} className={`${primary} mt-5 w-full`}><Icon name="terminal" className="!h-4 !w-4" />{busy ? 'Uma sessão já está em andamento' : 'Iniciar simulação de tarefa'}</button>
                </form>
                <section className={`${card} p-6`} aria-live="polite"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Controle da sessão</h2><Badge status={status} /></div><p className="mt-3 text-sm leading-6 text-[var(--muted)]">{active ? `${active} · Sessão de demonstração, sem execução real.` : 'Inicie uma simulação para explorar aprovações e estados da sessão.'}</p>
                  <div className="mt-6 rounded-lg border border-dashed border-[var(--line)] bg-[var(--bg)] p-5"><Icon name="monitor" className="mb-3 !h-8 !w-8 text-[var(--accent)]" /><h3 className="break-words text-sm font-medium">{sessionAgent ? `Agente simulado: ${sessionAgent}` : 'Aprovações sob seu controle'}</h3><p className="mt-2 text-sm leading-6 text-[var(--muted)]">Os controles abaixo simulam eventos da sessão. Nada é enviado ao agente.</p></div>
                  {status === 'Em execução' && <div className="mt-5 flex flex-wrap gap-2"><button className={secondary} onClick={() => { updateStatus('Aguardando aprovação'); log('Aprovação solicitada na simulação', `${active} · Solicitação de execução de npm test.`, 'shield') }}>Simular pedido de aprovação</button><button className={secondary} onClick={() => { updateStatus('Concluída'); log('Conclusão confirmada na simulação', `${active} · Evento de término simulado.`, 'check') }}>Simular conclusão</button><button className={secondary} onClick={() => { updateStatus('Falhou'); log('Conexão perdida na simulação', `${active} · A sessão falhou; não foi concluída.`, 'bolt') }}>Simular perda de conexão</button></div>}
                  {status === 'Aguardando aprovação' && <div className="mt-5 rounded-lg border border-[var(--warning)] bg-[var(--warning-bg)] p-4"><p className="flex items-center gap-2 text-sm font-semibold text-[var(--warning)]"><Icon name="shield" />Sua aprovação é necessária</p><code className="my-4 block text-sm">npm test</code><p className="mb-4 text-sm leading-6 text-[var(--muted)]">Apenas este comando. Aprovações para toda a sessão e solicitações MCP não são suportadas neste MVP.</p><div className="flex gap-3"><button onClick={() => decide(true)} className={primary}>Aprovar uma vez</button><button onClick={() => decide(false)} className={secondary}>Recusar</button></div></div>}
                  {busy && status !== 'Aguardando confirmação' && <button className={`${secondary} mt-4 w-full`} onClick={() => { updateStatus('Aguardando confirmação'); log('Interrupção solicitada na simulação', `${active} · turn/interrupt · Aguardando confirmação simulada.`, 'stop') }}><Icon name="stop" className="!h-4 !w-4" />Solicitar interrupção simulada</button>}
                  {status === 'Aguardando confirmação' && <div className="mt-5"><p className="mb-3 text-sm leading-6 text-[var(--warning)]">A sessão só é marcada como interrompida depois da confirmação do agente.</p><button className={secondary} onClick={() => { updateStatus('Interrompida'); log('Interrupção confirmada na simulação', `${active} · Confirmação recebida no fluxo demonstrativo.`, 'stop') }}>Simular confirmação do agente</button></div>}
                </section>
              </div>
              <SessionTable sessions={visible} selected={selected} onSelect={id => setSelected(selected === id ? null : id)} />
            </>
          ) : (
            <>
              {page !== 'Trilha de auditoria' && <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-2"><select aria-label="Período de demonstração" value={period} onChange={e => { setPeriod(e.target.value); setDay(null) }} className={field}>{[demoPeriod, 'Junho 2025', 'Todas as sessões', 'Sessão atual'].map(p => <option key={p}>{p}</option>)}</select><select aria-label="Filtrar projeto" value={project} onChange={e => setProject(e.target.value)} className={field}>{['Todos os projetos', ...Array.from(new Set(sessions.map(s => s.project)))].map(p => <option key={p}>{p}</option>)}</select></div><span className="flex items-center gap-2 text-sm text-[var(--muted)]"><Icon name="clock" className="!h-3.5 !w-3.5" />Dados fictícios de uso de IA</span></div>}
              {page !== 'Trilha de auditoria' && <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
                { label: 'Tokens consumidos', value: compact(totalTokens), note: 'entrada + saída', icon: 'bolt' as IconName, metric: (s: Session[]) => s.reduce((n, x) => n + x.tokens, 0), unit: ' tokens' },
                { label: 'Leituras observadas', value: String(totalReads), note: 'arquivos referenciados', icon: 'file' as IconName, metric: (s: Session[]) => s.reduce((n, x) => n + x.reads, 0), unit: ' leituras' },
                { label: 'Contexto médio', value: `${avgContext}%`, note: 'ocupação demonstrativa', icon: 'context' as IconName, metric: (s: Session[]) => s.length ? Math.round(s.reduce((n, x) => n + x.context, 0) / s.length) : 0, unit: '% de contexto médio' },
                { label: 'Sessões auditadas', value: String(visible.length), note: 'iniciadas pelo aplicativo', icon: 'activity' as IconName, metric: (s: Session[]) => s.length, unit: ' sessões' },
              ].map(k => {
                const months = demoMonths.map(m => ({ ...m, value: k.metric(visible.filter(s => sessionDate(s).startsWith(m.prefix))) }))
                const max = Math.max(1, ...months.map(m => m.value))
                return <section key={k.label} className={`${card} p-5`}><div className="flex items-center justify-between gap-2 text-sm text-[var(--muted)]">{k.label}<Icon name={k.icon} className="!h-4 !w-4 text-[var(--accent)]" /></div><p className="mt-5 text-[32px] font-semibold leading-none tracking-[-1px]">{k.value}</p><p className="mt-2 text-sm text-[var(--muted)]">{k.note}</p>
                  <div className="mt-3 grid grid-cols-3 gap-1" role="group" aria-label={`${k.label} por mês, 2025`}>
                    {months.map((m, i) => <ChartBar key={m.prefix} label={m.label} detail={`${m.label} 2025 · ${number.format(m.value)}${k.unit}`} height={m.value / max * 100} align={i === 0 ? 'left' : i === 2 ? 'right' : 'center'} />)}
                  </div>
                </section>
              })}</div>}
              {page === 'Visão geral' && <div className="mb-6 grid gap-5 xl:grid-cols-[1fr_290px]">
                <SessionHeatmap sessions={calendarSessions} sessionDate={sessionDate} selected={day} onSelect={setDay} dark={dark} historical={period === 'Junho 2025'} />
                <section className={`${card} flex flex-col p-6`}>
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[var(--accent)]" /><h2 className="font-semibold">Saúde do contexto</h2></div>
                  <div className="relative mx-auto my-4 h-[150px] w-[190px] max-w-full">
                    <svg viewBox="0 0 190 150" className="h-full w-full" role="img" aria-label={`${avgContext}% de utilização média do contexto nas sessões filtradas`}>
                      <path d="M24 115a71 71 0 1 1 142 0" pathLength="100" stroke="var(--soft)" strokeWidth="12" fill="none" strokeLinecap="round" />
                      <path d="M24 115a71 71 0 1 1 142 0" pathLength="100" stroke="var(--accent)" strokeDasharray={`${avgContext} 100`} strokeWidth="12" fill="none" strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-x-0 bottom-6 text-center"><p className="text-[38px] font-semibold tracking-[-1px]">{avgContext}<span className="text-lg text-[var(--muted)]">%</span></p><p className="text-sm text-[var(--muted)]">utilização média</p></div>
                  </div>
                  <TokenLimits />
                  <p className="mt-4 flex items-center gap-2 border-t border-[var(--line)] pt-3 text-sm text-[var(--muted)]"><Icon name="shield" className="!h-4 !w-4 text-[var(--accent)]" />{visible.filter(s => s.context < 80).length} de {visible.length} sessões abaixo de 80%</p>
                </section>
              </div>}
              {page !== 'Trilha de auditoria' && <section className="mb-6"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{page === 'Relatórios' ? 'Relatório de sessões' : 'Sessões recentes'}</h2><button className={`${secondary} border-transparent`} onClick={exportReport}><Icon name="download" className="!h-4 !w-4" />Exportar CSV</button></div><SessionTable sessions={visible} selected={selected} onSelect={id => setSelected(selected === id ? null : id)} /></section>}
            </>
          )}
          {selectedSession && page !== 'Configurações' && <section className={`${card} mb-6 p-6`}><div className="flex items-center justify-between"><h2 className="font-semibold">{selectedSession.id} · Auditoria detalhada</h2><button className={secondary} onClick={() => setSelected(null)}>Fechar</button></div><p className="mt-3 text-sm text-[var(--muted)]">{selectedSession.title} · {selectedSession.project}</p><div className="mt-5 grid gap-4 md:grid-cols-3">{[{ title: 'Leitura observada', value: `${selectedSession.reads} arquivos`, note: 'Contagem demonstrativa de referências.' }, { title: 'Consumo de tokens', value: compact(selectedSession.tokens), note: 'Total de entrada e saída do exemplo.' }, { title: 'Alcance do contexto', value: `${selectedSession.context}%`, note: 'Não equivale à compreensão de cada arquivo.' }].map(k => <div key={k.title} className="rounded-lg bg-[var(--bg)] p-4"><p className="text-sm text-[var(--muted)]">{k.title}</p><p className="mt-2 text-xl font-semibold">{k.value}</p><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{k.note}</p></div>)}</div></section>}
          {(page === 'Visão geral' || page === 'Trilha de auditoria' || page === 'Sessões') && <section className={`${card} overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"><div className="flex items-center gap-3"><h2 className="font-semibold">Trilha de auditoria</h2><span className="rounded-md bg-[var(--soft)] px-2 py-1 text-xs text-[var(--muted)]">Em memória</span></div>{page === 'Visão geral' ? <button className={`${secondary} border-transparent`} onClick={() => go('Trilha de auditoria')}>Explorar eventos<Icon name="chevron" className="!h-3 !w-3" /></button> : <label className={`${field} flex items-center gap-2`}><Icon name="search" className="!h-4 !w-4" /><input value={query} onChange={e => setQuery(e.target.value)} aria-label="Buscar eventos" placeholder="Buscar evento..." className="w-40 bg-transparent outline-none" /></label>}</div>
            {(page === 'Visão geral' ? filteredEvents.slice(0, 4) : filteredEvents).map(e => <div key={e.id} className="flex items-start gap-3 border-t border-[var(--line)] px-5 py-4 md:gap-4 md:px-6"><span className="pt-1.5 font-mono text-xs text-[var(--muted)]">{e.time}</span><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--soft)] text-[var(--accent)]"><Icon name={e.icon} className="!h-4 !w-4" /></span><div className="min-w-0"><p className="text-sm font-medium">{e.title}</p><p className="mt-1 break-words text-sm leading-6 text-[var(--muted)]">{e.detail}</p></div><span className="ml-auto hidden rounded border border-[var(--line)] px-2 py-1 text-xs text-[var(--muted)] md:block">demo</span></div>)}{filteredEvents.length === 0 && <p className="p-6 text-sm text-[var(--muted)]">Nenhum evento encontrado.</p>}
          </section>}
          {page === 'Relatórios' && <section className={`${card} p-6`}><h2 className="font-semibold">Transparência também nos dados.</h2><p className="mt-2 text-sm leading-6 text-[var(--muted)]">O CSV respeita os filtros selecionados. As sessões de exemplo não são medições reais do Codex. Simulações são descartadas ao recarregar a página.</p><button onClick={exportReport} className={`${primary} mt-5`}><Icon name="download" className="!h-4 !w-4" />Baixar relatório demonstrativo</button></section>}
          <footer className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5 text-xs text-[var(--muted)]"><span className="flex items-center gap-2"><Icon name="monitor" className="!h-4 !w-4 text-[var(--accent)]" />Agent Sentinel · v0.1.0 · MVP em validação</span><span>Independente e não oficial da OpenAI · Frontend demonstrativo</span></footer>
        </main>
      </div>
    </div>
  )
}

function OverviewArtwork() {
  return <svg viewBox="0 0 280 172" className="hidden w-64 shrink-0 text-[var(--accent)] md:block" aria-hidden="true">
    <path d="M26 127C-2 52 78 16 148 20c63 4 127 24 118 80-8 51-65 62-127 61-57 0-98 7-113-34Z" fill="var(--active)" />
    <rect x="53" y="35" width="166" height="109" rx="14" fill="var(--surface)" stroke="var(--line)" strokeWidth="2" />
    <path d="M53 62h166M74 123h123" stroke="var(--line)" strokeWidth="2" />
    {[71, 82, 93].map(x => <circle key={x} cx={x} cy="49" r="2.5" fill="currentColor" />)}
    <path d="M77 107h24l16-21 20 13 18-21 19 9 20-13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="215" cy="125" r="24" fill="var(--accent)" />
    <path d="m205 125 7 7 13-14" fill="none" stroke="var(--bg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M243 44v16m-8-8h16M34 89v12m-6-6h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
}

function ChartBar({ label, detail, height, align, tall = false }: { label: string; detail: string; height: number; align: 'left' | 'right' | 'center'; tall?: boolean }) {
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [tap, setTap] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const open = !dismissed && (hover || focus || tap)
  return <div className="relative min-w-0" onPointerEnter={e => { if (e.pointerType !== 'touch') { setHover(true); setDismissed(false) } }} onPointerLeave={() => setHover(false)}>
    <button type="button" aria-label={detail} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) { setFocus(true); setDismissed(false) } }} onBlur={() => { setFocus(false); setTap(false) }} onClick={() => { setTap(!tap); setDismissed(tap) }} onKeyDown={e => { if (e.key === 'Escape') { setDismissed(true); setTap(false) } }} className={`flex min-h-11 w-full flex-col items-center gap-1 rounded-lg p-1 text-sm hover:bg-[var(--soft)] ${open ? 'bg-[var(--active)] text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
      <span aria-hidden="true" className={`flex w-full items-end justify-center ${tall ? 'h-20' : 'h-9'}`}><span className="w-1/2 max-w-12 rounded-t-md bg-[var(--accent)]" style={{ height: `${Math.max(3, height)}%` }} /></span>
      <span className="tabular-nums">{label}</span>
    </button>
    {open && <span aria-hidden="true" className={`absolute bottom-full z-10 w-max max-w-[176px] rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm leading-5 text-[var(--text)] shadow-lg ${align === 'left' ? 'left-0' : align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>{detail}</span>}
  </div>
}

function Telemetry({ sessions, referenceDate: now, onNavigate }: { sessions: Session[]; referenceDate: Date; onNavigate: () => void }) {
  const monday = mondayOf(now)
  const weeks = Array.from({ length: 5 }, (_, i) => {
    const start = shiftDays(monday, (i - 4) * 7)
    const end = i === 4 ? now : shiftDays(start, 6)
    const matching = sessions.filter(s => sessionDate(s) >= localDateKey(start) && sessionDate(s) <= localDateKey(end))
    return { start, end, tokens: matching.reduce((sum, s) => sum + s.tokens, 0), reads: matching.reduce((sum, s) => sum + s.reads, 0), count: matching.length, completed: matching.filter(s => s.status === 'Concluída').length }
  })
  const max = Math.max(1, ...weeks.map(w => w.tokens))
  return <section className={`${card} mb-6`}>
    <div className="relative min-w-0 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-lg font-semibold">Últimas 5 semanas</h2><p className="mt-1 text-sm text-[var(--muted)]">Tokens por semana · até {shortDate.format(now)}/{now.getFullYear()}</p></div>
        <button onClick={onNavigate} className="flex min-h-11 items-center gap-2 text-sm text-[var(--accent)]">Ver sessões<Icon name="arrow" className="!h-4 !w-4" /></button>
      </div>
      <div className="mt-5 grid grid-cols-5 gap-1 sm:gap-3" role="group" aria-label="Uso por semana">
        {weeks.map((w, i) => <ChartBar key={localDateKey(w.start)} tall label={shortDate.format(w.start)} detail={`${shortDate.format(w.start)} a ${shortDate.format(w.end)} · ${number.format(w.tokens)} tokens · ${w.count} sessões (${w.completed} concluídas) · ${w.reads} leituras`} height={w.tokens / max * 100} align={i < 2 ? 'left' : i > 2 ? 'right' : 'center'} />)}
      </div>
    </div>
  </section>
}

function TokenLimits() {
  const now = new Date()
  const resetFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  const limits = [
    { label: 'Limite diário', tokens: 100_000, reset: shiftDays(now, 1) },
    { label: 'Limite semanal', tokens: 500_000, reset: shiftDays(mondayOf(now), 7) },
  ]
  return <section className="border-t border-[var(--line)] pt-3">
    <h3 className="text-sm font-semibold">Limites de tokens</h3>
    <p className="mt-1 text-sm text-[var(--muted)]">Valores de exemplo · horário local</p>
    <dl className="mt-4 space-y-3">
      {limits.map(limit => <div key={limit.label} className="border-t border-[var(--line)] pt-3">
        <dt className="text-sm text-[var(--muted)]">{limit.label}</dt>
        <dd className="mt-1 text-lg font-semibold tabular-nums text-[var(--accent)]">{number.format(limit.tokens)} tokens</dd>
        <dd className="mt-1 text-sm text-[var(--muted)]">Reinício: {resetFormat.format(limit.reset)}</dd>
      </div>)}
    </dl>
  </section>
}

function SessionHeatmap({ sessions, sessionDate, selected, onSelect, dark, historical }: {
  sessions: Session[]; sessionDate: (session: Session) => string; selected: string | null
  onSelect: (date: string | null) => void; dark: boolean; historical: boolean
}) {
  const colors = dark ? ['#30302c', '#424c38', '#657554', '#93a47b', '#c6d5aa'] : ['#eeece5', '#d7dfc8', '#a9ba91', '#74865d', '#40542f']
  const maxReads = Math.max(1, ...sessions.map(s => s.reads))
  const start = historical ? '2025-01-01' : '2025-10-01'
  const end = historical ? '2025-06-30' : '2025-12-31'
  const cells = Array.from({ length: historical ? 189 : 98 }, (_, i) => {
    const date = historical ? new Date(Date.UTC(2024, 11, 30 + i)) : new Date(Date.UTC(2025, 8, 29 + i))
    const key = date.toISOString().slice(0, 10)
    const matching = sessions.filter(s => sessionDate(s) === key)
    const reads = matching.reduce((sum, s) => sum + s.reads, 0)
    return { key, date, count: matching.length, reads, level: matching.length ? Math.max(1, Math.min(4, Math.ceil(reads / maxReads * 4))) : 0 }
  })
  const selectedCell = cells.find(c => c.key === selected)
  return (
    <section className={`${card} p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">O pulso das suas sessões</h2><span className="rounded-md bg-[var(--soft)] px-2 py-1 text-xs text-[var(--muted)]">{historical ? 'Jan — Jun' : 'Out — Dez'} 2025 · Exemplo</span></div>
      <p className="mt-2 text-sm text-[var(--muted)]">Cada quadrado representa um dia. A cor indica o volume de leituras.</p>
      <div className="mt-7 overflow-x-auto pb-2">
        <div className={historical ? 'min-w-[1360px]' : 'min-w-[722px]'}>
          <div className="mb-3 ml-9 flex justify-between pr-5 text-xs text-[var(--muted)]">{(historical ? ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'] : ['Out', 'Nov', 'Dez']).map(m => <span key={m}>{m}</span>)}</div>
          <div className="flex gap-3">
            <div className="flex w-6 shrink-0 flex-col justify-around text-xs text-[var(--muted)]"><span>Seg</span><span>Qua</span><span>Sex</span></div>
            <div className="grid min-w-0 flex-1 grid-flow-col grid-rows-7 gap-[5px]">
              {cells.map(c => {
                if (c.key < start || c.key > end) return <span key={c.key} aria-hidden="true" className="aspect-square" />
                const label = `${c.date.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}: ${c.count} sessões, ${c.reads} leituras demonstrativas`
                return <button key={c.key} aria-label={label} title={label} aria-pressed={selected === c.key} onClick={() => onSelect(selected === c.key ? null : c.key)} style={{ backgroundColor: colors[c.level] }} className={`aspect-square min-h-11 min-w-11 w-full border border-[var(--line)] transition-colors hover:brightness-150 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-[#70b7ff] ${selected === c.key ? 'ring-2 ring-[#70b7ff] ring-offset-2 ring-offset-[var(--surface)]' : ''}`} />
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)]">
        <span aria-live="polite">{selectedCell ? `${selectedCell.date.toLocaleDateString('pt-BR', { timeZone: 'UTC' })} · ${selectedCell.count} sessões · ${selectedCell.reads} leituras` : `${sessions.filter(s => sessionDate(s) >= start && sessionDate(s) <= end).length} sessões demonstrativas no período`}</span>
        <div className="flex items-center gap-1.5" aria-label="Escala de intensidade de leituras"><span className="mr-1">Menos</span>{colors.map(c => <span key={c} className="h-3 w-3 rounded-[2px]" style={{ backgroundColor: c }} />)}<span className="ml-1">Mais</span></div>
      </div>
      <button onClick={() => onSelect(null)} className="mt-2 min-h-11 text-sm text-[var(--accent)]">{selected ? 'Limpar seleção de dia' : 'Selecione um quadrado para filtrar as sessões'}</button>
    </section>
  )
}

function SessionTable({ sessions, selected, onSelect }: { sessions: Session[]; selected: string | null; onSelect: (id: string) => void }) {
  return <div className={`${card} overflow-hidden`}><div className="overflow-x-auto"><table className="w-full min-w-[790px] text-left text-sm"><thead className="border-b border-[var(--line)] bg-[var(--bg)] text-xs text-[var(--muted)]"><tr>{['Sessão / Projeto', 'Status', 'Tokens', 'Contexto', 'Leituras', 'Detalhes'].map(h => <th key={h} className="px-5 py-3.5 font-medium">{h}</th>)}</tr></thead><tbody>{sessions.map(s => <tr key={s.id} className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--bg)]"><td className="px-5 py-4"><button onClick={() => onSelect(s.id)} aria-expanded={selected === s.id} className="flex min-h-11 items-center gap-3 text-left focus-visible:ring-2 focus-visible:ring-[#2078cf]"><span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--soft)] text-[var(--accent)]"><Icon name="terminal" /></span><span><span className="block font-medium">{s.title}</span><span className="mt-1 block text-xs text-[var(--muted)]">{s.id} · {s.project}</span></span></button></td><td className="px-5"><Badge status={s.status} /></td><td className="px-5 font-mono">{compact(s.tokens)}</td><td className="px-5"><div className="flex items-center gap-3"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-[var(--soft)]"><div className={`h-full rounded-full ${s.context > 80 ? 'bg-[#d6ad63]' : 'bg-[#2078cf]'}`} style={{ width: `${s.context}%` }} /></div><span className="text-xs text-[var(--muted)]">{s.context}%</span></div></td><td className="px-5 text-[var(--muted)]">{s.reads}</td><td className="px-5"><button aria-label={`Detalhes da sessão ${s.id}`} aria-expanded={selected === s.id} onClick={() => onSelect(s.id)} className="flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-[var(--soft)] focus-visible:ring-2 focus-visible:ring-[#2078cf]"><Icon name="chevron" className={`!h-4 !w-4 ${selected === s.id ? 'rotate-90' : ''}`} /></button></td></tr>)}</tbody></table></div>{sessions.length === 0 && <p className="p-8 text-center text-sm text-[var(--muted)]">Nenhuma sessão neste filtro. Inicie uma simulação ou altere o período.</p>}</div>
}
