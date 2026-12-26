import { RESTAURANT_FACTS } from "~/data/restaurant"

type MenuItem = { name: string; description: string; price: string; category: string }

// Prices are free text in the admin. "15" gives one offer, and "13 / 50" gives
// two. Text with no number gives none.
function createOffers(price: string) {
  return price.split("/").flatMap((part) => {
    const amount = part.match(/\d+(?:\.\d{1,2})?/)?.[0]
    return amount ? [{ "@type": "Offer", price: amount, priceCurrency: "USD" }] : []
  })
}

export function createMenuJsonLd(name: string, path: string, items: readonly MenuItem[]) {
  const url = `${RESTAURANT_FACTS.siteUrl}${path}`
  const categories = [...new Set(items.map((item) => item.category))]
  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    "@id": `${url}#menu`,
    name,
    url,
    inLanguage: "en",
    hasMenuSection: categories.map((category) => ({
      "@type": "MenuSection",
      name: category,
      hasMenuItem: items
        .filter((item) => item.category === category)
        .map((item) => {
          const offers = createOffers(item.price)
          return {
            "@type": "MenuItem",
            name: item.name,
            description: item.description || undefined,
            offers: offers.length ? offers : undefined,
          }
        }),
    })),
  }
}
