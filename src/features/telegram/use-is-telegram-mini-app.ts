import { waitForTelegramWebApp } from "@/features/telegram/wait-for-webapp"
import { useEffect, useState } from "react"

/** Client-only; false during SSR and outside Telegram. */
export function useIsTelegramMiniApp() {
  const [isMiniApp, setIsMiniApp] = useState(false)

  useEffect(() => {
    let cancelled = false
    void waitForTelegramWebApp(1500).then((webApp) => {
      if (!cancelled) setIsMiniApp(Boolean(webApp?.initData))
    })
    return () => {
      cancelled = true
    }
  }, [])

  return isMiniApp
}
