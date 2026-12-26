import type { Metadata } from "next"

const SITE_NAME = "Butcher and the Rye"
const SHARE_IMAGE = { url: "/warm-dining-room.jpg", alt: "Butcher and the Rye dining room" }

// A page's openGraph replaces the layout's instead of merging with it, so the
// site name and share image are repeated for every page here.
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: string
}): Metadata {
  return {
    // `absolute` skips the layout's "%s · Butcher and the Rye" template.
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: SITE_NAME,
      url: path,
      images: [SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
  }
}

type MenuItemMeta = { name: string; description: string }

export function menuItemMetadata(item: MenuItemMeta | null, path: string, menuName: string) {
  if (!item) return {}
  const details = item.description ? `: ${item.description}` : ""
  return pageMetadata({
    title: `${item.name} · ${SITE_NAME}`,
    description: `${item.name}${details}. On the ${menuName} menu at Butcher and the Rye in Downtown Pittsburgh.`,
    path,
  })
}
