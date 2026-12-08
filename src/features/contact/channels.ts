export type ContactChannelId = "facebook" | "messenger" | "telegram" | "tiktok" | "viber"

export type ContactChannel = {
  id: ContactChannelId
  labelKey: `contact.${ContactChannelId}`
  href: string
  iconSrc: string
}

export const CONTACT_ICONS: Record<ContactChannelId, string> = {
  facebook: "/contact/facebook.svg",
  messenger: "/contact/messenger.svg",
  telegram: "/contact/telegram.svg",
  tiktok: "/contact/tiktok.svg",
  viber: "/contact/viber.svg",
}

function channel(
  id: ContactChannelId,
  href: string | undefined
): ContactChannel | null {
  const trimmed = href?.trim()
  if (!trimmed) return null
  return {
    id,
    labelKey: `contact.${id}`,
    href: trimmed,
    iconSrc: CONTACT_ICONS[id],
  }
}

/** Empty VITE_CONTACT_* values hide that channel (e.g. no Viber yet). */
export const contactChannels: ContactChannel[] = [
  channel("facebook", import.meta.env.VITE_CONTACT_FACEBOOK),
  channel("messenger", import.meta.env.VITE_CONTACT_MESSENGER),
  channel("telegram", import.meta.env.VITE_CONTACT_TELEGRAM),
  channel("tiktok", import.meta.env.VITE_CONTACT_TIKTOK),
].filter((item): item is ContactChannel => item != null)

/** Left → up quarter-circle for the contact FAB fan. */
export function contactFanPositions(count: number, radius?: number) {
  if (count <= 0) return [] as { x: number; y: number }[]
  // Compact arc (icons only — no under-labels on the FAB fan).
  const r = radius ?? (count >= 4 ? 108 : count === 3 ? 96 : 84)
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const angle = Math.PI - (Math.PI / 2) * t
    return { x: Math.cos(angle) * r, y: -Math.sin(angle) * r }
  })
}
