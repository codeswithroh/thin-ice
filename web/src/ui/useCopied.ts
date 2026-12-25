import { useEffect, useState } from 'react'

const COPIED_MS = 1600

export const useCopied = <Key extends string>() => {
  const [copied, setCopied] = useState<Key>()

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(undefined), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async (key: Key, data: string | ClipboardItem) => {
    await (typeof data === 'string' ? navigator.clipboard.writeText(data) : navigator.clipboard.write([data]))
    setCopied(key)
  }

  return { copied, copy }
}
