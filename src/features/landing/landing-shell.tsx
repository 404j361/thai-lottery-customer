import { Link, useRouterState } from "@tanstack/react-router"
import type { ReactNode } from "react"

import { CountryFlag } from "@/components/flags"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getSession } from "@/features/auth/session"
import { ContactChannels } from "@/features/contact/contact-channels"
import { useBrand } from "@/features/preferences/brand-provider"
import { brandPalettes, isBrandPalette, type BrandPalette } from "@/features/preferences/brand-themes"
import { useI18n } from "@/features/preferences/i18n-provider"
import { useIsTelegramMiniApp } from "@/features/telegram/use-is-telegram-mini-app"
import { isLocale, languages, type Locale } from "@/i18n/languages"
import { cn } from "@/lib/utils"
import { Droplets, Leaf, Waves } from "lucide-react"

const brandIcons: Record<BrandPalette, typeof Waves> = {
  ocean: Waves,
  blood: Droplets,
  green: Leaf,
}

const NAV = [
  { to: "/" as const, labelKey: "landing.navHome" as const },
  { to: "/buy" as const, labelKey: "landing.navBuy" as const },
  { to: "/check" as const, labelKey: "landing.navCheck" as const },
  { to: "/draw-results" as const, labelKey: "landing.navResults" as const },
]

export function LandingShell({ children }: { children: ReactNode }) {
  const { t, locale, setLocale } = useI18n()
  const { brand, setBrand } = useBrand()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const isMiniApp = useIsTelegramMiniApp()
  const session = typeof window === "undefined" ? null : getSession()
  const signedIn = Boolean(session?.accessToken)
  const languageItems = languages.map((item) => ({ label: item.nativeName, value: item.code }))
  const brandItems = brandPalettes.map((item) => ({ label: t(item.labelKey), value: item.id }))

  return (
    <div
      className={cn(
        "landing-page flex min-h-dvh flex-col text-slate-900",
        isMiniApp && "telegram-mini-app"
      )}
    >
      <header className="landing-chrome sticky top-0 z-40 border-b border-white/10 backdrop-blur-md">
        <div
          className={cn(
            "mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5 lg:px-8",
            isMiniApp ? "min-h-14 py-2" : "h-16"
          )}
        >
          <Link to="/" className="flex min-w-0 items-center gap-1.5 text-white">
            <img src="/brand/pyit-tine-htaung.png" alt="" className="h-9 w-9 shrink-0 rounded-full sm:h-10 sm:w-10" />
            <span className="font-heading truncate text-base font-semibold tracking-tight sm:text-lg">
              {t("appName")}
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn("landing-nav-link", active && "bg-white/15 text-white")}
                >
                  {t(item.labelKey)}
                </Link>
              )
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            {!isMiniApp ? (
              <Select
                items={brandItems}
                value={brand}
                onValueChange={(value) => {
                  if (isBrandPalette(value)) setBrand(value)
                }}
              >
                <SelectTrigger
                  size="sm"
                  aria-label={t("preferences.brand")}
                  className="h-auto min-h-9 min-w-10 rounded-lg border-white/20 bg-white/10 px-2.5 py-1.5 text-white hover:bg-white/15"
                >
                  <SelectValue>
                    {(value: BrandPalette) => {
                      const selected = brandPalettes.find((item) => item.id === value) ?? brandPalettes[0]
                      const Icon = brandIcons[selected.id]
                      return (
                        <>
                          <Icon className="size-3.5 shrink-0" />
                          <span className="hidden sm:inline">{t(selected.labelKey)}</span>
                        </>
                      )
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} align="end" className="min-w-44">
                  <SelectGroup>
                    {brandPalettes.map(({ id, labelKey }) => {
                      const Icon = brandIcons[id]
                      return (
                        <SelectItem key={id} value={id}>
                          <Icon className="size-3.5" />
                          {t(labelKey)}
                        </SelectItem>
                      )
                    })}
                  </SelectGroup>
                </SelectContent>
              </Select>
            ) : null}

            <Select
              items={languageItems}
              value={locale}
              onValueChange={(value) => {
                if (isLocale(value)) setLocale(value)
              }}
            >
              <SelectTrigger
                size="sm"
                aria-label={t("preferences.language")}
                className="h-auto min-h-9 min-w-11 rounded-lg border-white/20 bg-white/10 px-2.5 py-1.5 text-white hover:bg-white/15"
              >
                <SelectValue>
                  {(value: Locale) => {
                    const selected = languages.find((item) => item.code === value) ?? languages[0]
                    return (
                      <>
                        <CountryFlag code={selected.flag} className="h-3.5 w-5 shrink-0 rounded-[2px]" />
                        <span className="hidden sm:inline">{selected.nativeName}</span>
                      </>
                    )
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false} align="end" className="min-w-40">
                <SelectGroup>
                  {languages.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      <CountryFlag code={item.flag} className="h-3.5 w-5 shrink-0 rounded-[2px]" />
                      {item.nativeName}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            {signedIn ? (
              <Link
                to="/home"
                className="inline-flex min-h-9 items-center justify-center rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold leading-[1.55] text-slate-900 transition hover:bg-amber-300 sm:px-3.5"
              >
                {t("landing.openWallet")}
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex min-h-9 items-center justify-center rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-semibold leading-[1.55] text-slate-900 transition hover:bg-amber-300 sm:px-3.5"
              >
                {t("auth.signIn")}
              </Link>
            )}
          </div>
        </div>

        <nav className="landing-mobile-nav flex gap-1 overflow-x-auto border-t border-white/10 px-3 py-2 md:hidden">
          {NAV.map((item) => {
            const active = pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-2 text-xs font-medium leading-snug transition",
                  active ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
                )}
              >
                {t(item.labelKey)}
              </Link>
            )
          })}
        </nav>
      </header>

      <div className="flex flex-1 flex-col">{children}</div>

      <footer className="landing-chrome-solid border-t border-white/10 text-white/75">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-5 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-1.5">
              <img src="/brand/pyit-tine-htaung.png" alt="" className="h-8 w-8 rounded-full" />
              <span className="font-heading text-sm font-semibold text-white">{t("appName")}</span>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium leading-relaxed text-white/70 sm:text-right">
                {t("landing.footerContact")}
              </p>
              <ContactChannels variant="onDark" />
            </div>
          </div>
          <p className="text-xs leading-relaxed sm:text-sm">{t("landing.footerNote")}</p>
        </div>
      </footer>
    </div>
  )
}
