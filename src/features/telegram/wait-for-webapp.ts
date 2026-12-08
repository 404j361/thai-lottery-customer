import type { TelegramWebApp } from "@/features/telegram/webapp"

/** Wait until telegram-web-app.js exposes WebApp (or timeout). */
export function waitForTelegramWebApp(timeoutMs = 2500): Promise<TelegramWebApp | null> {
  if (typeof window === "undefined") return Promise.resolve(null)

  const existing = window.Telegram?.WebApp
  if (existing?.initData) return Promise.resolve(existing)

  return new Promise((resolve) => {
    const started = Date.now()
    const tick = () => {
      const webApp = window.Telegram?.WebApp
      if (webApp?.initData) {
        resolve(webApp)
        return
      }
      if (Date.now() - started >= timeoutMs) {
        resolve(webApp?.initData ? webApp : null)
        return
      }
      window.setTimeout(tick, 50)
    }
    tick()
  })
}
