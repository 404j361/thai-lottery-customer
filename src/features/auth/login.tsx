import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthShell } from "@/features/auth/auth-shell"
import { useI18n } from "@/features/preferences/i18n-provider"
import { loginWithTelegramInitData } from "@/features/telegram/login"
import { telegramMiniAppUrl } from "@/features/telegram/webapp"
import { apiUrl } from "@/lib/api"
import { Link, useNavigate } from "@tanstack/react-router"
import { LoaderCircle } from "lucide-react"
import { useState } from "react"
import { useLogin } from "./use-login"

export function LoginPage() {
  const { login, pending, error } = useLogin()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [googlePending, setGooglePending] = useState(false)
  const [telegramPending, setTelegramPending] = useState(false)
  const [telegramError, setTelegramError] = useState<string | null>(null)

  function startGoogleLogin() {
    setGooglePending(true)
    window.location.assign(apiUrl("/api/v1/auth/google?app=shop"))
  }

  async function startTelegramLogin() {
    setTelegramError(null)
    setTelegramPending(true)
    try {
      const result = await loginWithTelegramInitData()
      if (result.status === "ok") {
        await navigate({ to: result.next, replace: true })
        return
      }
      if (result.status === "error") {
        setTelegramError(result.message)
        return
      }
      // Regular browser: hand off to the Telegram bot Mini App.
      const botUrl = telegramMiniAppUrl()
      if (!botUrl) {
        setTelegramError(t("auth.telegramUnavailable"))
        return
      }
      window.location.assign(botUrl)
    } finally {
      setTelegramPending(false)
    }
  }

  const busy = pending || googlePending || telegramPending

  return (
    <AuthShell
      eyebrow={t("auth.signInWallet")}
      title={t("auth.welcomeBack")}
      subtitle={t("auth.loginHint")}
      panelTitle={t("auth.panelLoginTitle")}
      panelBody={t("auth.panelLoginBody")}
      footer={
        <>
          {t("auth.newHere")}{" "}
          <Link to="/register" className="font-semibold text-sky-700 underline-offset-4 hover:underline">
            {t("auth.createAccount")}
          </Link>
        </>
      }
    >
      <Button
        type="button"
        variant="outline"
        className="h-12 w-full rounded-xl text-sm font-medium tracking-normal normal-case"
        disabled={busy}
        onClick={startGoogleLogin}
      >
        {googlePending ? <LoaderCircle className="animate-spin" /> : <GoogleMark />}
        {t("auth.continueGoogle")}
      </Button>

      <Button
        type="button"
        variant="outline"
        className="mt-3 h-12 w-full rounded-xl text-sm font-medium tracking-normal normal-case"
        disabled={busy}
        onClick={() => void startTelegramLogin()}
      >
        {telegramPending ? <LoaderCircle className="animate-spin" /> : <TelegramMark />}
        {t("auth.continueTelegram")}
      </Button>
      {telegramError ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {telegramError}
        </p>
      ) : null}

      <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        {t("auth.orEmail")}
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          void login(new FormData(event.currentTarget))
        }}
      >
        <label className="grid gap-2 text-sm font-medium text-slate-800">
          {t("auth.email")}
          <Input
            type="email"
            name="email"
            autoComplete="email"
            placeholder={t("auth.emailPlaceholder")}
            required
            disabled={pending}
            className="rounded-xl"
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-slate-800">
          {t("auth.password")}
          <Input
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder={t("auth.passwordPlaceholder")}
            required
            disabled={pending}
            className="rounded-xl"
          />
        </label>
        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          className="h-12 w-full rounded-xl text-sm font-medium tracking-normal normal-case"
          disabled={pending}
        >
          {pending ? (
            <>
              <LoaderCircle className="animate-spin" />
              {t("auth.sendingCode")}
            </>
          ) : (
            t("auth.sendCode")
          )}
        </Button>
      </form>
    </AuthShell>
  )
}

function TelegramMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#229ED9" />
      <path
        fill="#fff"
        d="M5.43 11.87c3.5-1.52 5.83-2.53 7-3.01 3.33-1.39 4.02-1.63 4.47-1.64.1 0 .32.02.46.14.12.1.15.23.17.33.02.1.04.31.02.48-.18 1.9-.96 6.5-1.36 8.63-.17.9-.5 1.2-.82 1.23-.7.06-1.23-.46-1.9-.9-1.06-.69-1.66-1.12-2.69-1.8-1.19-.78-.42-1.21.26-1.91.18-.18 3.25-2.98 3.31-3.23.01-.03.01-.15-.06-.21-.07-.06-.17-.04-.25-.02-.11.02-1.8 1.14-5.08 3.35-.48.33-.91.49-1.3.48-.43-.01-1.25-.24-1.86-.44-.75-.24-1.35-.37-1.3-.78.03-.21.32-.43.89-.66Z"
      />
    </svg>
  )
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09A6.97 6.97 0 0 1 5.48 12c0-.72.12-1.43.36-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
      />
    </svg>
  )
}
