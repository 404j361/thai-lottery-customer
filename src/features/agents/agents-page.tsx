import { customerApi } from "@/features/customer/api"
import { useI18n } from "@/features/preferences/i18n-provider"
import { getApiErrorMessage } from "@/lib/api"
import type { Agent, UserProfile } from "@/lib/types"
import { Phone, Send, UserRound, Users } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

function facebookHref(value: string | null | undefined): string | null {
  if (!value?.trim()) return null
  const raw = value.trim()
  if (/^https?:\/\//i.test(raw)) return raw
  const path = raw.replace(/^@/, "").replace(/^(?:www\.)?facebook\.com\//i, "").replace(/^\//, "")
  return path ? `https://facebook.com/${path}` : null
}

export function AgentsPage() {
  const { t } = useI18n()
  const [agents, setAgents] = useState<Agent[]>([])
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [list, me] = await Promise.all([customerApi.agents(), customerApi.profile()])
      setAgents(list)
      setProfile(me)
    } catch (cause) {
      setError(getApiErrorMessage(cause, t("somethingWrong")))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    void load()
  }, [load])

  const mine = profile?.agent ?? null
  const others = agents.filter((agent) => agent.id !== mine?.id)

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Users className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("agents.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("agents.subtitle")}</p>
        </div>
      </header>

      {error ? (
        <div role="alert" className="rounded-3xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {loading ? <p className="text-sm text-muted-foreground">{t("loading")}</p> : null}

      {mine ? (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground">{t("agents.yourAgent")}</h2>
          <AgentCard agent={mine} highlight />
        </section>
      ) : null}

      {!loading && agents.length === 0 && !mine ? (
        <p className="rounded-3xl border border-border/80 bg-card/95 p-6 text-center text-sm text-muted-foreground">
          {t("agents.empty")}
        </p>
      ) : null}

      {others.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground">{t("agents.allAgents")}</h2>
          <div className="grid gap-3">
            {others.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

function AgentCard({ agent, highlight = false }: { agent: Agent; highlight?: boolean }) {
  const { t } = useI18n()
  const phoneHref = agent.phone ? `tel:${agent.phone.replace(/\s+/g, "")}` : null
  const telegramHref = agent.telegram ? `https://t.me/${agent.telegram.replace(/^@/, "")}` : null
  const fbHref = facebookHref(agent.facebook)

  return (
    <article
      className={`rounded-[1.6rem] border bg-card/95 p-4 shadow-sm backdrop-blur ${
        highlight ? "border-primary/50 ring-1 ring-primary/20" : "border-border/80"
      }`}
    >
      <div className="flex items-center gap-3">
        {agent.imageUrl ? (
          <img src={agent.imageUrl} alt="" className="size-14 shrink-0 rounded-full border border-border/80 object-cover" />
        ) : (
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound className="size-6" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold leading-snug">{agent.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("agents.code")}: <span className="font-mono font-semibold text-foreground">{agent.code}</span>
          </p>
        </div>
      </div>
      {agent.note ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{agent.note}</p> : null}
      {phoneHref || telegramHref || fbHref ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {phoneHref ? (
            <a
              href={phoneHref}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3 py-1.5 text-sm font-medium"
            >
              <Phone className="size-4" />
              {agent.phone}
            </a>
          ) : null}
          {telegramHref ? (
            <a
              href={telegramHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3 py-1.5 text-sm font-medium"
            >
              <Send className="size-4" />
              {t("agents.telegram")}
            </a>
          ) : null}
          {fbHref ? (
            <a
              href={fbHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3 py-1.5 text-sm font-medium"
            >
              <img src="/contact/facebook.svg" alt="" className="size-4" />
              {t("agents.facebook")}
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}
