import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { clearSession, getSession } from "@/features/auth/session"
import { customerApi } from "@/features/customer/api"
import { useI18n } from "@/features/preferences/i18n-provider"
import { apiUrl, getApiErrorMessage } from "@/lib/api"
import type { UserProfile } from "@/lib/types"
import { useNavigate } from "@tanstack/react-router"
import { LoaderCircle, UserRoundCheck } from "lucide-react"
import { useEffect, useState, type FormEvent } from "react"

/**
 * Blocking popup for customers who have no agent yet (e.g. signed up with
 * Google/Telegram, or registered before agents existed).
 */
export function AgentCodeGate() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [needsAgent, setNeedsAgent] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void customerApi
      .profile()
      .then((profile: UserProfile) => {
        if (cancelled) return
        const isCustomer = !profile.role || profile.role.slug === "customer"
        // `undefined` means an older API without agents: never block.
        setNeedsAgent(isCustomer && profile.agent === null)
      })
      .catch(() => {
        // Screens surface their own load errors.
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = String(new FormData(event.currentTarget).get("agentCode") ?? "").trim()
    if (!code) {
      setError(t("auth.enterAgentCode"))
      return
    }
    setPending(true)
    setError(null)
    try {
      await customerApi.setAgent(code)
      setNeedsAgent(false)
    } catch (cause) {
      setError(getApiErrorMessage(cause, t("agents.gateInvalid")))
    } finally {
      setPending(false)
    }
  }

  async function signOut() {
    const refreshToken = getSession()?.refreshToken
    clearSession()
    if (refreshToken) {
      try {
        await fetch(apiUrl("/api/v1/auth/logout"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        })
      } catch {
        // ignore
      }
    }
    await navigate({ to: "/login" })
  }

  return (
    <Dialog open={needsAgent} disablePointerDismissal>
      <DialogContent showCloseButton={false} className="rounded-3xl">
        <DialogHeader className="items-center text-center">
          <span className="mb-1 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRoundCheck className="size-6" />
          </span>
          <DialogTitle className="normal-case tracking-normal">{t("agents.gateTitle")}</DialogTitle>
          <DialogDescription>{t("agents.gateBody")}</DialogDescription>
        </DialogHeader>
        <form className="grid gap-3" onSubmit={(event) => void submit(event)}>
          <Input
            name="agentCode"
            autoComplete="off"
            autoCapitalize="characters"
            placeholder={t("auth.agentCodePlaceholder")}
            required
            disabled={pending}
            maxLength={32}
            className="h-12 rounded-xl text-center text-base uppercase placeholder:normal-case"
          />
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
            disabled={pending}
            className="h-12 w-full rounded-xl text-sm font-medium tracking-normal normal-case"
          >
            {pending ? (
              <>
                <LoaderCircle className="animate-spin" />
                {t("agents.gateSubmitting")}
              </>
            ) : (
              t("agents.gateSubmit")
            )}
          </Button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            {t("agents.gateSignOut")}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
