"use client"

import { useEffect, useState } from "react"

const STORAGE_KEY = "checkout1-timer-start"

/** Segundos que faltam para o fim da contagem. A contagem começa na primeira visita e reinicia ao chegar a zero. */
const readRemaining = (totalSeconds: number) => {
  try {
    const now = Date.now()
    const stored = Number(sessionStorage.getItem(STORAGE_KEY))
    let start = stored
    if (!stored || now - stored >= totalSeconds * 1000) {
      start = now
      sessionStorage.setItem(STORAGE_KEY, String(start))
    }
    return Math.max(0, totalSeconds - Math.floor((now - start) / 1000))
  } catch {
    // Sem sessionStorage (navegador bloqueado): conta a partir de agora, sem memória.
    return totalSeconds
  }
}

const pad = (n: number) => String(n).padStart(2, "0")

/**
 * Cronômetro de escassez do checkout. Só mostra o tempo; o início fica guardado na sessão
 * para que recarregar a página não zere a contagem.
 */
const CountdownBar = ({
  minutes,
  text,
  bg,
  color,
}: {
  minutes: number
  text: string
  bg: string
  color: string
}) => {
  const total = Math.max(1, minutes) * 60
  // Primeira renderização usa o total para não divergir do servidor; a contagem real começa depois.
  const [remaining, setRemaining] = useState(total)

  useEffect(() => {
    const tick = () => setRemaining(readRemaining(total))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [total])

  const h = Math.floor(remaining / 3600)
  const m = Math.floor((remaining % 3600) / 60)
  const s = remaining % 60

  return (
    <div
      className="flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-medium"
      style={{ background: bg, color }}
      role="timer"
      aria-live="off"
      data-testid="checkout-countdown"
    >
      <span>{text}</span>
      <span className="font-bold tabular-nums">
        {h > 0 ? `${pad(h)}:` : ""}
        {pad(m)}:{pad(s)}
      </span>
    </div>
  )
}

export default CountdownBar
