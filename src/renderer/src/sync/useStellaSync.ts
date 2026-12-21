import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { SyncProgress, SyncReport, SyncSettings, SyncStatus } from '../../../shared/api'
import { messageFromError, type Message } from '../../../shared/messages'

// StellaSync nell'app per computer: stato, sincronizzazioni automatiche e a richiesta.
// Le automatiche partono solo senza modifiche da salvare: quello che arriva da Drive va sul disco e il
// progetto si ricarica, quindi niente lavoro in sospeso da perdere.

export interface StellaSync {
  status: SyncStatus | null
  settings: SyncSettings | null
  busy: boolean
  progress: SyncProgress | null
  report: SyncReport | null
  error: Message | null
  /** sincronizza il progetto aperto (già salvato) */
  run(): Promise<void>
  /** il progetto aperto comincia a sincronizzarsi */
  attach(name: string): Promise<void>
  refresh(): Promise<void>
  saveSettings(s: SyncSettings): Promise<void>
  clearReport(): void
  /** l'app per tablet va in secondo piano, appena salvato: sincronizza se l'impostazione lo chiede */
  background(): Promise<void>
}

const AFTER_SAVE_DELAY = 10_000

export function useStellaSync(opts: {
  folder: string | null
  dirty: boolean
  /** un'IA lavora sul progetto con il comando stella (begin … end): niente automatiche */
  locked?: boolean
  reload(folder: string): void
}): StellaSync | null {
  const api = window.api.sync
  const [status, setStatus] = useState<SyncStatus | null>(null)
  const [settings, setSettings] = useState<SyncSettings | null>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<SyncProgress | null>(null)
  const [report, setReport] = useState<SyncReport | null>(null)
  const [error, setError] = useState<Message | null>(null)
  const dirty = useRef(opts.dirty)
  const locked = useRef(!!opts.locked)
  const busyRef = useRef(false)
  const folderRef = useRef(opts.folder)
  const reload = useRef(opts.reload)
  useLayoutEffect(() => {
    dirty.current = opts.dirty
    locked.current = !!opts.locked
    folderRef.current = opts.folder
    reload.current = opts.reload
  })

  const refresh = useCallback(async () => {
    if (!api) return
    const [s, st] = await Promise.all([api.status(), api.settings()])
    setStatus(s)
    setSettings(st)
  }, [api])

  useEffect(() => (api ? api.onProgress(setProgress) : undefined), [api])

  const go = useCallback(
    async (work: () => Promise<SyncReport>) => {
      if (busyRef.current) return
      busyRef.current = true
      setBusy(true)
      setError(null)
      const folder = folderRef.current
      try {
        const r = await work()
        setReport(r)
        if (r.changedLocal && folder && folder === folderRef.current && !dirty.current)
          reload.current(folder)
      } catch (e) {
        setError(messageFromError(e))
      } finally {
        busyRef.current = false
        setBusy(false)
        setProgress(null)
        await refresh().catch(() => undefined)
      }
    },
    [refresh]
  )

  const run = useCallback(async () => {
    if (api) await go(() => api.run())
  }, [api, go])

  const attach = useCallback(
    async (name: string) => {
      if (api) await go(() => api.attach(name))
    },
    [api, go]
  )

  /** automatica: solo se il progetto si sincronizza, l'account è collegato e tutto è salvato */
  const auto = useCallback(async () => {
    if (!api || dirty.current || locked.current || busyRef.current || !folderRef.current) return
    const s = await api.status()
    if (s.signedIn && s.project) await run()
  }, [api, run])

  // a ogni progetto aperto: stato e, se richiesto, sincronizzazione
  useEffect(() => {
    if (!api) return
    void (async () => {
      setReport(null)
      setError(null)
      await refresh().catch(() => undefined)
      if (opts.folder && (await api.settings()).onOpen) await auto()
    })()
  }, [api, opts.folder, refresh, auto])

  // poco dopo un salvataggio (le modifiche da salvare spariscono)
  const wasDirty = useRef(false)
  useEffect(() => {
    const saved = wasDirty.current && !opts.dirty
    wasDirty.current = opts.dirty
    if (!saved || !settings?.afterSave) return
    const timer = setTimeout(() => void auto(), AFTER_SAVE_DELAY)
    return () => clearTimeout(timer)
  }, [opts.dirty, settings?.afterSave, auto])

  // quando un'IA finisce di lavorare (stella end) l'app ricarica il progetto: le sue modifiche
  // sono salvate sul disco e partono come dopo un salvataggio
  const wasLocked = useRef(false)
  useEffect(() => {
    const ended = wasLocked.current && !opts.locked
    wasLocked.current = !!opts.locked
    if (!ended || !settings?.afterSave) return
    const timer = setTimeout(() => void auto(), AFTER_SAVE_DELAY)
    return () => clearTimeout(timer)
  }, [opts.locked, settings?.afterSave, auto])

  // ogni N minuti
  useEffect(() => {
    const n = settings?.everyMinutes ?? 0
    if (!n || !opts.folder) return
    const timer = setInterval(() => void auto(), n * 60_000)
    return () => clearInterval(timer)
  }, [settings?.everyMinutes, opts.folder, auto])

  // app per tablet e telefono: quando torna in primo piano, come all'apertura
  useEffect(() => {
    if (!api || !window.api.mobileApp) return
    const onShow = (): void => {
      if (document.visibilityState === 'visible' && settings?.onOpen) void auto()
    }
    document.addEventListener('visibilitychange', onShow)
    return () => document.removeEventListener('visibilitychange', onShow)
  }, [api, settings?.onOpen, auto])

  const background = useCallback(async () => {
    if (!api || busyRef.current || !folderRef.current || !settings?.onClose) return
    const s = await api.status()
    if (s.signedIn && s.project) await run()
  }, [api, settings?.onClose, run])

  const saveSettings = useCallback(
    async (s: SyncSettings) => {
      if (!api) return
      setSettings(s)
      await api.saveSettings(s)
    },
    [api]
  )

  if (!api) return null
  return {
    status,
    settings,
    busy,
    progress,
    report,
    error,
    run,
    attach,
    refresh,
    saveSettings,
    background,
    clearReport: () => {
      setReport(null)
      setError(null)
    }
  }
}
