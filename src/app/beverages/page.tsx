import { fetchQuery } from "convex/nextjs"
import { Metadata } from "next"
import { JsonLd } from "~/components/json-ld"
import { MenuList } from "~/components/menu-list"
import { createMenuJsonLd } from "~/data/menu-json-ld"
import { pageMetadata } from "~/lib/seo"
import { api } from "../../../convex/_generated/api"

export const metadata: Metadata = pageMetadata({
  title: "Cocktail Menu | Butcher and the Rye, Pittsburgh",
  description:
    "See the drinks menu at Butcher and the Rye in Downtown Pittsburgh: rye and bourbon cocktails, a Sazerac, beer, and non-alcoholic options, with prices.",
  path: "/beverages",
})

const CATEGORY_LABELS: Record<string, string> = {
  Cocktails: "Crafted",
  "Red Wine": "The Cellar",
  "White & Sparkling": "Light & Bright",
  "Non-Alcoholic": "Zero Proof",
}

export default async function Beverages() {
  // Server-render the menu (see food/page.tsx) to avoid the post-hydration
  // content pop-in that was causing layout shift.
  const [items, menuPdfUrl] = await Promise.all([
    fetchQuery(api.menu.list, { kind: "beverage" }),
    fetchQuery(api.site.getMenuPdfUrl, { kind: "beverage" }),
  ])
  return (
    <>
      <JsonLd data={createMenuJsonLd("Beverage Menu", "/beverages", items)} />
      <MenuList
        heading="Cocktail and Drinks Menu at Butcher and the Rye in Downtown Pittsburgh"
        basePath="/beverages"
        categoryLabels={CATEGORY_LABELS}
        inlinePdf
        items={items}
        menuPdfUrl={menuPdfUrl}
        showItemImages={false}
      />
    </>
  )
}
