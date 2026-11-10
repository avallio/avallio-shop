"use client"

import { useEffect, useState } from "react"
import ThemaLink from "./thema-link"

type Item = { id: string; text: string; link: string }

/** Faixa de avisos do tema. Com mais de um aviso, troca sozinha no intervalo da seção. */
export default function AnnouncementBar({
  items,
  interval,
  bg,
  color,
}: {
  items: Item[]
  interval: number
  bg?: string
  color?: string
}) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (items.length < 2) {
      return
    }
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), Math.max(2, interval) * 1000)
    return () => clearInterval(timer)
  }, [items.length, interval])

  const item = items[Math.min(index, items.length - 1)]
  if (!item) {
    return null
  }

  return (
    <div className="txt-compact-small py-2 text-center" style={{ backgroundColor: bg, color }} aria-live="polite">
      {item.link ? <ThemaLink href={item.link}>{item.text}</ThemaLink> : item.text}
    </div>
  )
}
