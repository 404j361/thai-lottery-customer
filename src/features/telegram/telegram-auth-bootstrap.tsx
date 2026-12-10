import { waitForTelegramWebApp } from "@/features/telegram/wait-for-webapp"
import { useEffect } from "react"

/**
 * Client-only: when opened inside Telegram, prepare the WebView (expand, theme colors).
 * Does NOT sign anyone in — users choose "Continue with Telegram" on the login page.
 */
export function TelegramAuthBootstrap() {
  useEffect(() => {
    void (async () => {
      const webApp = await waitForTelegramWebApp(1500)
      if (!webApp) return
      try {
        webApp.ready()
        webApp.expand()
        webApp.setHeaderColor?.("#6b1d1d")
        webApp.setBackgroundColor?.("#6b1d1d")
      } catch {
        // Older Telegram clients may lack some helpers.
      }
    })()
  }, [])

  return null
}
