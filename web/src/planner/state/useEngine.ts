import type { BriefRequest, BriefView, DirectoryView, ForecastView } from '@engine'
import { useEffect, useState } from 'react'
import { loadBrief, loadDirectory, loadForecast, onTeamsChange, refreshDirectory } from '@/engine/client'
import { indexDirectory, type IndexedDirectory } from '@/engine/names'

type Loaded<Value> = { value?: Value; error?: string }

export const useDirectory = () => {
  const [state, setState] = useState<Loaded<IndexedDirectory> & { checkedAt?: number }>({})
  useEffect(() => {
    let current = true
    const show = (directory: DirectoryView, checkedAt?: number) => current && setState({ value: indexDirectory(directory), checkedAt })
    loadDirectory().then(
      (known) => {
        show(known)
        refreshDirectory(known).then(
          ({ directory, checkedAt }) => {
            if (directory !== known) forget()
            show(directory, checkedAt)
          },
          () => undefined,
        )
      },
      (error: Error) => current && setState({ error: error.message }),
    )
    const stopListening = onTeamsChange((directory) => {
      forget()
      setState((before) => ({ ...before, value: indexDirectory(directory) }))
    })
    return () => {
      current = false
      stopListening()
    }
  }, [])
  return state
}

const recent = new Map<string, BriefView>()
const KEPT = 24

const remember = (key: string, brief: BriefView) => {
  recent.set(key, brief)
  if (recent.size > KEPT) recent.delete(recent.keys().next().value!)
}

const forecasts = new Map<string, ForecastView>()

const forget = () => {
  recent.clear()
  forecasts.clear()
}

export const useForecasts = (requests: BriefRequest[]) => {
  const [, setDone] = useState(0)
  useEffect(() => {
    let current = true
    const fill = async () => {
      for (const request of requests) {
        const key = JSON.stringify(request)
        if (!current) return
        if (forecasts.has(key)) continue
        forecasts.set(key, await loadForecast(request))
        setDone((done) => done + 1)
      }
    }
    fill().catch(() => undefined)
    return () => void (current = false)
  }, [requests])
  return requests.map((request) => forecasts.get(JSON.stringify(request)))
}

type Answer = { key: string; subject: string; brief?: BriefView; error?: string }

export const useBrief = (request: BriefRequest) => {
  const key = JSON.stringify(request)
  const subject = `${request.teams}-${request.beforeSeries}`
  const [answer, setAnswer] = useState<Answer>()

  useEffect(() => {
    if (recent.has(key)) return
    let current = true
    loadBrief(JSON.parse(key)).then(
      (brief) => {
        remember(key, brief)
        if (current) setAnswer({ key, subject, brief })
      },
      (error: Error) => current && setAnswer({ key, subject, error: error.message }),
    )
    return () => void (current = false)
  }, [key, subject])

  const cached = recent.get(key)
  if (cached) return { brief: cached, busy: false }
  const previous = answer?.subject === subject ? answer.brief : undefined
  return { brief: previous, busy: answer?.key !== key, error: answer?.key === key ? answer.error : undefined }
}
