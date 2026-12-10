import { resolvePostAuthPath } from "@/features/auth/profile"
import { completeOAuthSession } from "@/features/auth/session"
import { waitForTelegramWebApp } from "@/features/telegram/wait-for-webapp"
import { apiRequest } from "@/lib/api"

type AuthTokens = {
  accessToken: string
  refreshToken: string
  expiresIn: number
  tokenType?: string
}

export type TelegramLoginResult =
  | { status: "no-webapp" }
  | { status: "ok"; next: "/home" | "/onboarding" }
  | { status: "error"; message: string }

/**
 * Exchange Telegram Mini App initData for a session.
 * Only call this from an explicit user action (e.g. "Continue with Telegram").
 */
export async function loginWithTelegramInitData(): Promise<TelegramLoginResult> {
  const webApp = await waitForTelegramWebApp()
  if (!webApp) return { status: "no-webapp" }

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
    const message = cause instanceof Error ? cause.message : "Telegram login failed"
    return { status: "error", message }
  }
}
