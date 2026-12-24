import type { BriefRequest, BriefView } from '@engine'
import { useEffect, useState } from 'react'
import { loadBrief, loadDirectory } from '@/engine/client'
import { indexDirectory, type IndexedDirectory } from '@/engine/names'

type Loaded<Value> = { value?: Value; error?: string }

export const useDirectory = () => {
  const [state, setState] = useState<Loaded<IndexedDirectory>>({})
  useEffect(() => {
    let current = true
    loadDirectory().then(
      (directory) => current && setState({ value: indexDirectory(directory) }),
      (error: Error) => current && setState({ error: error.message }),
    )
    return () => void (current = false)
  }, [])
  return state
}

const recent = new Map<string, BriefView>()
const KEPT = 24

const remember = (key: string, brief: BriefView) => {
  recent.set(key, brief)
  if (recent.size > KEPT) recent.delete(recent.keys().next().value!)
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
