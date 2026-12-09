import { resolvePostAuthPath } from "@/features/auth/profile"
import { completeOAuthSession, getSession } from "@/features/auth/session"
import { waitForTelegramWebApp } from "@/features/telegram/wait-for-webapp"
import { apiRequest } from "@/lib/api"

type AuthTokens = {
  accessToken: string
  refreshToken: string
  expiresIn: number
  tokenType?: string
}

export type TelegramLoginResult =
  | { status: "skip"; reason: "no-webapp" | "already-authed" }
  | { status: "ok"; next: "/home" | "/onboarding" }
  | { status: "error"; message: string }

/**
 * If running inside Telegram Mini App with initData, exchange for JWT and
 * persist the session. Safe to call on every boot (no-ops outside Telegram).
 */
export async function loginWithTelegramInitData(): Promise<TelegramLoginResult> {
  const webApp = await waitForTelegramWebApp()
  if (!webApp) return { status: "skip", reason: "no-webapp" }

  try {
    webApp.ready()
    webApp.expand()
    // Match brand chrome so Telegram's top bar doesn't clash with the red shell.
    webApp.setHeaderColor?.("#6b1d1d")
    webApp.setBackgroundColor?.("#6b1d1d")
  } catch {
    // Older clients may lack expand/theme helpers; ready() is enough to proceed.
  }

  if (getSession()?.accessToken) {
    return { status: "skip", reason: "already-authed" }
  }

  try {
    const tokens = await apiRequest<AuthTokens>("/api/v1/auth/telegram", {
      method: "POST",
      body: JSON.stringify({ initData: webApp.initData }),
    })
    if (!tokens.accessToken || !tokens.refreshToken) {
      return { status: "error", message: "Telegram login did not return tokens" }
    }
    completeOAuthSession(tokens.accessToken, tokens.refreshToken, tokens.expiresIn)
    const next = await resolvePostAuthPath()
    return { status: "ok", next }
  } catch (cause) {
    const message =
      cause instanceof Error ? cause.message : "Telegram login failed"
    return { status: "error", message }
  }
}
