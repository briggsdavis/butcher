import { fetchQuery } from "convex/nextjs"
import { Metadata } from "next"
import { JsonLd } from "~/components/json-ld"
import { MenuList } from "~/components/menu-list"
import { createMenuJsonLd } from "~/data/menu-json-ld"
import { pageMetadata } from "~/lib/seo"
import { api } from "../../../convex/_generated/api"

export const metadata: Metadata = pageMetadata({
  title: "Dinner Menu: Dry-Aged Steak & Rustic American | Butcher and the Rye",
  description:
    "See the dinner menu at Butcher and the Rye in Downtown Pittsburgh: dry-aged NY strip, beef tartare, scallops, pasta, and shareable sides, with prices.",
  path: "/food",
})

const CATEGORY_LABELS: Record<string, string> = {
  Starters: "To Begin",
  Entrees: "From the Fire",
  Sides: "Alongside",
  Desserts: "To Finish",
}

export default async function Food() {
  // Fetch on the server so the menu is server-rendered into the HTML instead of
  // popping in after hydration — the previous client-only useQuery left the page
  // nearly empty until Convex responded, which caused a large layout shift (CLS).
  const [items, menuPdfUrl] = await Promise.all([
    fetchQuery(api.menu.list, { kind: "food" }),
    fetchQuery(api.site.getMenuPdfUrl, { kind: "food" }),
  ])
  return (
    <>
      <JsonLd data={createMenuJsonLd("Food Menu", "/food", items)} />
      <MenuList
        heading="Dinner Menu at Butcher and the Rye in Downtown Pittsburgh"
        basePath="/food"
        categoryLabels={CATEGORY_LABELS}
        inlinePdf
        items={items}
        menuPdfUrl={menuPdfUrl}
      />
    </>
  )
}
