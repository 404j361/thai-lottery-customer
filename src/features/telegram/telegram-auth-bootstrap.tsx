import { loginWithTelegramInitData } from "@/features/telegram/login"
import { useNavigate, useRouterState } from "@tanstack/react-router"
import { useEffect, useRef } from "react"

/**
 * Client-only: when opened as a Telegram Mini App, auto-login via initData.
 */
export function TelegramAuthBootstrap() {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    void (async () => {
      const result = await loginWithTelegramInitData()
      if (result.status !== "ok") return
      if (pathname === result.next) return
      await navigate({ to: result.next, replace: true })
    })()
  }, [navigate, pathname])

  return null
}
