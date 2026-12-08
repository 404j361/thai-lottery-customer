import type { ContactChannelId } from "@/features/contact/channels"
import { CONTACT_ICONS } from "@/features/contact/channels"
import { cn } from "@/lib/utils"

export function ContactChannelIcon({
  id,
  className,
  alt = "",
}: {
  id: ContactChannelId
  className?: string
  alt?: string
}) {
  return (
    <img
      src={CONTACT_ICONS[id]}
      alt={alt}
      draggable={false}
      className={cn("size-5 shrink-0 object-contain", className)}
    />
  )
}
