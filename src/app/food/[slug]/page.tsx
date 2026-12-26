import { fetchQuery } from "convex/nextjs"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"
import { MenuDetail } from "~/components/menu-detail"
import { menuItemMetadata } from "~/lib/seo"
import { api } from "../../../../convex/_generated/api"

// cache() lets the metadata and the page share one lookup per request.
const getItem = cache((slug: string) => fetchQuery(api.menu.getBySlug, { kind: "food", slug }))

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  return menuItemMetadata(await getItem(slug), `/food/${slug}`, "dinner")
}

export default async function FoodDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  // Fetch on the server so the item renders in the initial HTML (no
  // post-hydration content swap → no layout shift, faster LCP).
  const [item, allItems, savedValues] = await Promise.all([
    getItem(slug),
    fetchQuery(api.menu.list, { kind: "food" }),
    fetchQuery(api.site.getCommonValues, {}),
  ])
  if (item === null) notFound()
  return (
    <MenuDetail
      slug={slug}
      basePath="/food"
      backLabel="Back to food"
      notePlaceholder="Leave a review about this dish…"
      item={item}
      allItems={allItems}
      savedValues={savedValues}
    />
  )
}
