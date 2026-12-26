import { fetchQuery } from "convex/nextjs"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"
import { MenuDetail } from "~/components/menu-detail"
import { menuItemMetadata } from "~/lib/seo"
import { api } from "../../../../convex/_generated/api"

// cache() lets the metadata and the page share one lookup per request.
const getItem = cache((slug: string) => fetchQuery(api.menu.getBySlug, { kind: "spirit", slug }))

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  return menuItemMetadata(await getItem(slug), `/spirits/${slug}`, "spirits")
}

export default async function SpiritDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  // Fetch on the server so the item renders in the initial HTML (no
  // post-hydration content swap → no layout shift, faster LCP).
  const [item, allItems, savedValues] = await Promise.all([
    getItem(slug),
    fetchQuery(api.menu.list, { kind: "spirit" }),
    fetchQuery(api.site.getCommonValues, {}),
  ])
  if (item === null) notFound()
  return (
    <MenuDetail
      slug={slug}
      basePath="/spirits"
      backLabel="Back to spirits"
      priceLabel="Pour"
      notePlaceholder="Leave a review about this pour…"
      item={item}
      allItems={allItems}
      savedValues={savedValues}
    />
  )
}
