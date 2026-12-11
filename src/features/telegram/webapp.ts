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

/** BotFather Mini App short_name: 3–30 chars, letters/digits/_ only. */
export function normalizeMiniAppShortName(value: string): string {
  return value
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\s+/g, "")
    .replace(/[^a-zA-Z0-9_]/g, "")
}

export const TELEGRAM_BOT_USERNAME = String(
  import.meta.env.VITE_TELEGRAM_BOT_USERNAME ?? "",
)
  .trim()
  .replace(/^@/, "")

export const TELEGRAM_MINI_APP_SHORT_NAME =
  normalizeMiniAppShortName(
    String(import.meta.env.VITE_TELEGRAM_MINI_APP_SHORT_NAME ?? "PyitTineHtaung"),
  ) || "PyitTineHtaung"

export function telegramMiniAppUrl(): string | null {
  if (!TELEGRAM_BOT_USERNAME || !TELEGRAM_MINI_APP_SHORT_NAME) return null
  return `https://t.me/${TELEGRAM_BOT_USERNAME}/${TELEGRAM_MINI_APP_SHORT_NAME}`
}
