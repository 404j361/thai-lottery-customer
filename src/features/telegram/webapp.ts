export type TelegramWebAppUser = {
  id: number
  first_name?: string
  last_name?: string
  username?: string
  language_code?: string
  photo_url?: string
}

export type TelegramWebApp = {
  initData: string
  initDataUnsafe: {
    user?: TelegramWebAppUser
    auth_date?: number
    hash?: string
    start_param?: string
  }
  ready: () => void
  expand: () => void
  close?: () => void
  setHeaderColor?: (color: string) => void
  setBackgroundColor?: (color: string) => void
  themeParams?: Record<string, string>
  colorScheme?: "light" | "dark"
  platform?: string
  version?: string
  isExpanded?: boolean
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp
    }
  }
}

export function getTelegramWebApp(): TelegramWebApp | null {
  if (typeof window === "undefined") return null
  const webApp = window.Telegram?.WebApp
  if (!webApp?.initData) return null
  return webApp
}

export function isTelegramMiniApp(): boolean {
  return Boolean(getTelegramWebApp())
}

export const TELEGRAM_BOT_USERNAME = String(
  import.meta.env.VITE_TELEGRAM_BOT_USERNAME ?? "",
).replace(/^@/, "")

export const TELEGRAM_MINI_APP_SHORT_NAME = String(
  import.meta.env.VITE_TELEGRAM_MINI_APP_SHORT_NAME ?? "PyitTineHtaung",
)

export function telegramMiniAppUrl(): string | null {
  if (!TELEGRAM_BOT_USERNAME) return null
  return `https://t.me/${TELEGRAM_BOT_USERNAME}/${TELEGRAM_MINI_APP_SHORT_NAME}`
}
