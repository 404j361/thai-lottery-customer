import { useI18n } from "@/features/preferences/i18n-provider"
import { formatDay } from "@/lib/format"
import type { TicketOffer } from "@/lib/types"
import { cn } from "@/lib/utils"

const DIGIT_WORDS = ["ZER", "ONE", "TWO", "THR", "FOU", "FIV", "SIX", "SEV", "EIG", "NIN"] as const

/**
 * Buy-flow ticket summary styled like a physical e-ticket
 * (brand panel + perforation + digit strip + draw date + stub).
 */
export function TicketOfferPreview({
  ticket,
  priceLabel,
  showStock = true,
}: {
  ticket: TicketOffer
  priceLabel?: string
  showStock?: boolean
}) {
  const { t, locale, dateLocale } = useI18n()
  const tallScript = locale === "my" || locale === "th"
  const digits = ticket.number.replace(/\D/g, "").padStart(6, "0").slice(0, 6).split("")
  const stubLabel = t(ticket.packSize === 1 ? "tickets.stubOne" : "tickets.stubMany", {
    count: String(ticket.packSize),
  })
  const drawDate = ticket.draw?.drawDate
    ? formatDay(ticket.draw.drawDate, dateLocale).toUpperCase()
    : (ticket.draw?.name ?? "—")

  return (
    <article className="ticket-offer-preview" aria-label={ticket.number}>
      <div className="ticket-offer-preview-brand">
        <div className="ticket-offer-preview-brand-top">
          <img src="/brand/pyit-tine-htaung.png" alt="" className="ticket-offer-preview-logo" />
          <p className={cn("ticket-offer-preview-brand-name", tallScript && "normal-case tracking-normal")}>
            {t("appName")}
          </p>
        </div>
        {priceLabel ? <p className="ticket-offer-preview-price">{priceLabel}</p> : null}
      </div>

      <div className="ticket-offer-preview-perforation" aria-hidden>
        {Array.from({ length: 10 }).map((_, index) => (
          <span key={index} className="ticket-offer-preview-hole" />
        ))}
      </div>

      <div className="ticket-offer-preview-body">
        <div className="ticket-offer-preview-digits">
          {digits.map((digit, index) => {
            const word = DIGIT_WORDS[Number(digit)] ?? ""
            return (
              <span key={`${ticket.id}-d-${index}`} className="ticket-offer-preview-digit">
                <span className="ticket-offer-preview-digit-num">{digit}</span>
                {!tallScript && word ? <span className="ticket-offer-preview-digit-word">{word}</span> : null}
              </span>
            )
          })}
        </div>

        <p className={cn("ticket-offer-preview-date", tallScript && "tracking-normal")}>{drawDate}</p>

        <div className="ticket-offer-preview-meta">
          <span className="ticket-offer-preview-chip">
            <span>{t("tickets.packSize")}</span>
            <strong>{ticket.packSize}</strong>
          </span>
          {showStock ? (
            <span className="ticket-offer-preview-chip">
              <span>{t("tickets.stock")}</span>
              <strong>{ticket.quantity}</strong>
            </span>
          ) : null}
        </div>
      </div>

      <div className="ticket-offer-preview-stub" aria-hidden>
        <span className={cn("ticket-offer-preview-stub-text", tallScript && "normal-case tracking-normal")}>
          {stubLabel}
        </span>
      </div>
    </article>
  )
}
