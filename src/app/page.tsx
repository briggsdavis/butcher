import { fetchQuery } from "convex/nextjs"
import { ArrowRight } from "lucide-react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { DecorTilt } from "~/components/decor-tilt"
import { EqualWidthStack } from "~/components/equal-width-stack"
import { FaqList } from "~/components/faq-list"
import { FeaturedReviews } from "~/components/featured-reviews"
import { FramedImage } from "~/components/framed-image"
// import { HeroCarousel } from "~/components/hero-carousel"
import { HeroVideo } from "~/components/hero-video"
import { InfiniteCarousel } from "~/components/infinite-carousel"
import { JsonLd } from "~/components/json-ld"
import { OpenTableWidget } from "~/components/opentable-widget"
import { RestaurantGroupSection } from "~/components/restaurant-group-section"
import { SectionDivider } from "~/components/section-divider"
import { TiltCard } from "~/components/tilt-card"
import { HOME_FAQS } from "~/data/faqs"
import { createRestaurantJsonLd } from "~/data/restaurant"
import { resolveCommonValues } from "~/lib/common-values"
import { pageMetadata } from "~/lib/seo"
import { requireBackendImage, resolveSiteContent } from "~/lib/site-content"
import { api } from "../../convex/_generated/api"

export const metadata: Metadata = pageMetadata({
  title: "Butcher and the Rye | Whiskey Bar & Restaurant in Downtown Pittsburgh",
  description:
    "Whiskey bar and rustic American restaurant in Downtown Pittsburgh's Cultural District, with 600+ bottles, dry-aged steak, and craft cocktails. Reserve a table.",
  path: "/",
})

const FRAME_META = [
  {
    key: "gallery.frame.1",
    variant: "two",
    alt: "Salmon baked in pastry with asparagus and cream sauce",
    rotate: -2.5,
    delay: "130",
  },
  {
    key: "gallery.frame.2",
    variant: "one",
    alt: "Grilled bone-in cut with mushroom sauce and a stuffed baked potato",
    rotate: 1.5,
    delay: "285",
  },
  {
    key: "gallery.frame.3",
    variant: "three",
    alt: "Plated dish in white cream sauce with chopped green herbs",
    rotate: -1.0,
    delay: "440",
  },
  {
    key: "gallery.frame.4",
    variant: "four",
    alt: "Seared steak topped with charred shallots, with tomato herb relish",
    rotate: 2.5,
    delay: "365",
  },
] as const

export default async function Home() {
  const [savedContent, savedCommonValues, featuredReviews] = await Promise.all([
    fetchQuery(api.site.getPage, { key: "home" }),
    fetchQuery(api.site.getCommonValues, {}),
    fetchQuery(api.menu.listFeaturedReviews, {}),
  ])
  const content = resolveSiteContent("home", savedContent)
  const common = resolveCommonValues(savedCommonValues)
  const f = content.fields
  const img = content.images
  const reservationHref = common["reservation.href"]
  const eventsHref = common["events.href"]
  // const heroImages = [
  //   { src: img["hero.image.1"], alt: "Butcher and the Rye dining room" },
  //   { src: img["hero.image.2"], alt: "Butcher and the Rye" },
  //   { src: img["hero.image.3"], alt: "Butcher and the Rye" },
  // ]
  const cocktails = [1, 2, 3].map((n) => ({
    name: f[`cocktail.${n}.name`],
    description: f[`cocktail.${n}.description`],
  }))
  const storyInsetImage = requireBackendImage(savedContent, "story.image.2")
  const frames = FRAME_META.map((frame) => {
    return { ...frame, imageSrc: requireBackendImage(savedContent, frame.key) }
  })
  // Descriptive, non-redundant alt text per carousel scene — avoids the word
  // "image"/"photo" which trips Lighthouse's redundant-alt accessibility audit.
  const carouselAlts = [
    "Beef tartare over creamy dip, served with a large potato chip",
    "Tomato salad with arugula and shaved cheese",
    "Close-up of a folded, crispy potato chip",
    "Seared zucchini with parsley and shaved vegetables",
    "Beef tartare with chives over creamy dip",
    "Cucumber and radish salad with shallots",
    "Hand holding a slice of toast topped with meat, chives, and radish",
    "Shrimp cocktail with cocktail sauce and lemon",
    "Toast topped with meat, chives, and radish on an oval plate",
    "Braised meat stew with dumplings, carrots, and peas",
  ]
  const carouselImages = Array.from({ length: 10 }, (_, index) => {
    const n = index + 1
    return {
      src: img[`carousel.image.${n}`],
      alt: carouselAlts[index] ?? "Butcher and the Rye",
    }
  })

  return (
    <>
      <JsonLd data={createRestaurantJsonLd(common)} />
      <h1 className="sr-only">
        Butcher and the Rye: Whiskey Bar and Restaurant in Downtown Pittsburgh
      </h1>
      {/* ── Hero ── */}
      <section className="hero-section relative flex h-[70svh] items-end justify-center overflow-hidden bg-oxblood md:h-screen">
        {/* <HeroCarousel images={heroImages} /> */}
        <HeroVideo />
        {/* Top vignette — darkens top half for atmosphere */}
        {/* <div className="absolute inset-0 bg-gradient-to-b from-charcoal/50 via-charcoal/10 to-transparent" /> */}
        {/* Bottom gradient — fades into the next section */}
        {/* <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/65 to-transparent" /> */}
        {/* Watermark logo */}
        {/* Faint decorative watermark. It must NOT preload/eager-load: doing so
            competes with the hero LCP image for bandwidth on slow connections.
            At 5% opacity a heavily-compressed, lazily-loaded copy is invisible.
            `sizes` deliberately under-requests (≈40% of the rendered box): at 5%
            opacity mix-blend-screen the softness is imperceptible, but it keeps
            the fetched file well under Lighthouse's "displayed dimensions"
            threshold (was serving a 750px/44 KiB copy for a ~720px box). */}
        {/* <Image
          aria-hidden="true"
          src="/logo.png"
          alt=""
          width={1200}
          height={1200}
          quality={30}
          loading="lazy"
          sizes="40vmin"
          className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[100vmin] w-[100vmin] -translate-x-1/2 -translate-y-1/2 opacity-[0.05] mix-blend-screen"
        /> */}
        <div className="relative z-10 flex flex-col items-center px-8 pb-16 text-center md:px-16 md:pb-24">
          <div className="fade-in-up-3 relative isolate flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 -z-10 rounded-full bg-black/30 blur-xl"
            />
            <Link
              href={reservationHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-plaque btn-plaque-cream-hover inline-block px-10 py-4 font-display text-lg uppercase"
            >
              {f["hero.reserveLabel"]}
            </Link>
            <div className="flex items-center gap-4 sm:contents">
              <Link
                href="/food"
                className="btn-plaque btn-plaque-cream-hover inline-block px-8 py-4 font-display text-lg uppercase sm:px-10"
              >
                {f["hero.menuLabel"]}
              </Link>
              <Link
                href="/beverages"
                className="btn-plaque btn-plaque-cream-hover hidden px-8 py-4 font-display text-lg uppercase max-sm:inline-block"
              >
                {f["hero.beveragesLabel"]}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── OpenTable Reservation Form ── */}
      <section className="bg-oxblood px-8 py-10 md:px-16 md:py-12">
        <div className="mx-auto max-w-5xl">
          <OpenTableWidget />
        </div>
      </section>

      {/* ── Cocktails & Spirits ── */}
      <section data-wipe className="relative overflow-hidden bg-oxblood py-20 md:py-48">
        {/* Ambient glow blob — lower-left, warm */}
        <div
          aria-hidden="true"
          className="glow-amber pointer-events-none absolute -bottom-32 -left-32 h-[550px] w-[550px] rounded-full opacity-[0.07]"
        />
        <div className="mx-auto grid max-w-7xl gap-16 px-8 md:grid-cols-2 md:px-16">
          <div data-animate="">
            <TiltCard
              initialRotate={-2}
              maxTilt={7}
              className="mx-auto w-3/4 self-center bg-cream p-4 pb-0 shadow-2xl md:p-6 md:pb-0"
            >
              <div className="img-inset-shadow relative aspect-[3/4] overflow-hidden">
                <Image
                  src={img["cocktails.image"]}
                  alt="Iced cocktail in a cut-glass tumbler with a green leaf garnish"
                  fill
                  sizes="(min-width: 768px) 38vw, 75vw"
                  className="img-zoom object-cover"
                />
              </div>
              <div className="flex h-16 items-center justify-center md:h-24">
                <p className="font-handwritten text-3xl text-charcoal md:text-4xl">
                  {f["cocktails.caption"]}
                </p>
              </div>
            </TiltCard>
          </div>
          <div className="flex flex-col justify-center">
            <div data-animate="" className="flex items-center gap-4">
              <span className="block h-px w-10 shrink-0 bg-amber/50" />
              <span className="text-sm text-amber uppercase">{f["cocktails.eyebrow"]}</span>
            </div>
            <h2
              data-animate=""
              data-delay="130"
              className="heading-emboss mt-4 font-display text-5xl text-cream md:text-7xl"
            >
              <EqualWidthStack className="inline-block text-center">
                <span className="invisible block">
                  <span data-equal-word="" className="inline-block">
                    {f["cocktails.titleTop"]}
                  </span>
                </span>{" "}
                <span className="-mt-[0.4em] -mb-[0.65em] block font-cursive text-amber">
                  {f["cocktails.titleScript"]}
                </span>{" "}
                <span className="invisible block text-cream">
                  <span data-equal-word="" className="inline-block">
                    {f["cocktails.titleBottom"]}
                  </span>
                </span>
              </EqualWidthStack>
            </h2>
            <div className="mt-16 space-y-10">
              {cocktails.map((drink, i) => (
                <div key={drink.name} data-animate="" data-delay={String(260 + i * 130)}>
                  <h3 className="font-subhead text-2xl text-cream">{drink.name}</h3>
                  <p className="mt-2 text-tan">{drink.description}</p>
                </div>
              ))}
            </div>

            <SectionDivider className="my-4" />

            {/* Hiding beverages/spirits links for now */}
            {/* <div data-animate="" data-delay="715" className="flex gap-6">
              <Link
                href="/beverages"
                className="border border-amber px-8 py-4 text-xs text-amber uppercase transition-all duration-500 hover:-translate-y-0.5 hover:border-cream hover:text-cream hover:shadow-[0_4px_24px_rgba(213,137,54,0.35)]"
              >
                Beverages
              </Link>
              <Link
                href="/spirits"
                className="border border-amber px-8 py-4 text-xs text-amber uppercase transition-all duration-500 hover:-translate-y-0.5 hover:border-cream hover:text-cream hover:shadow-[0_4px_24px_rgba(213,137,54,0.35)]"
              >
                Spirits
              </Link>
            </div> */}
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <section data-wipe className="relative overflow-hidden bg-charcoal py-32 md:py-48">
        {/* Ambient glow blob */}
        <div
          aria-hidden="true"
          className="glow-amber-wide pointer-events-none absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full opacity-[0.06]"
        />
        <div
          data-parallax="content"
          data-parallax-speed="0.06"
          className="mx-auto grid max-w-7xl items-center gap-16 px-8 md:grid-cols-2 md:px-16"
        >
          {/* Left: copy */}
          <div className="flex flex-col justify-center">
            <div data-animate="" className="flex items-center gap-4">
              <span className="block h-px w-10 shrink-0 bg-amber/50" />
              <span className="text-sm text-amber uppercase">{f["story.eyebrow"]}</span>
            </div>
            <h2
              data-animate=""
              data-delay="130"
              className="heading-emboss mt-4 font-display text-5xl text-cream md:text-7xl"
            >
              {f["story.heading.1"]} <br />
              {f["story.heading.2"]} <br />
              <span className="text-tan italic">{f["story.heading.3"]}</span>
            </h2>
            <p data-animate="" data-delay="260" className="mt-8 text-lg text-tan">
              {f["story.body.1"]}
            </p>
            <p data-animate="" data-delay="390" className="mt-6 text-lg text-tan">
              {f["story.body.2"]}
            </p>
            <span data-animate="" data-delay="520" className="mt-10 inline-block">
              <Link
                href="/about"
                aria-label="Read our story about Butcher and the Rye"
                className="group inline-flex items-center gap-3 text-base text-amber uppercase transition-colors duration-500 hover:text-cream"
              >
                {f["story.linkLabel"]}
                <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1.5" />
              </Link>
            </span>
          </div>

          {/* Right: tilted image collage */}
          <div className="relative mt-8 md:mt-0">
            <div
              data-animate=""
              data-delay="195"
              className="img-inset-shadow relative h-[26rem] rotate-[-1.2deg] overflow-hidden shadow-2xl"
            >
              <Image
                src={img["story.image.1"]}
                alt="Framed vintage ski poster under crystal wall lights"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="img-zoom object-cover"
              />
            </div>
            <TiltCard
              data-animate=""
              data-delay="365"
              initialRotate={2}
              maxTilt={5}
              className="absolute -right-6 -bottom-8 z-10 shadow-2xl md:-right-10"
            >
              <FramedImage
                src={storyInsetImage}
                alt="Pendant lights made from bowler and top hats"
                variant="one"
                quality={30}
                sizes="(min-width: 768px) 112px, 88px"
                frameSizes="(min-width: 768px) 166px, 140px"
                className="h-44 md:h-52"
              />
            </TiltCard>
            {/* Spinning text ring */}
            <div
              data-animate=""
              data-delay="495"
              className="spin-slow absolute -bottom-14 left-0 z-10 h-28 w-28 text-amber/20 md:h-32 md:w-32"
              aria-hidden="true"
            >
              <svg viewBox="0 0 100 100" className="h-full w-full">
                <path
                  id="aboutRing"
                  d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                  fill="none"
                />
                <text fontSize="8.5" fill="currentColor" letterSpacing="3.2">
                  <textPath href="#aboutRing">BUTCHER &amp; THE RYE · EST 2013 ·</textPath>
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ── Menu Highlights ── */}
      <section data-wipe className="bg-oxblood py-32 md:py-48">
        <div
          data-parallax="content"
          data-parallax-speed="0.05"
          className="mx-auto max-w-7xl px-8 md:px-16"
        >
          <div className="grid gap-x-8 gap-y-10 lg:grid-cols-3 lg:items-start">
            <div className="flex flex-col gap-10">
              <div>
                <div data-animate="" className="flex items-center gap-4">
                  <span className="block h-px w-10 shrink-0 bg-amber/50" />
                  <span className="text-sm text-amber uppercase">{f["menu.eyebrow"]}</span>
                </div>
                <h2
                  data-animate=""
                  data-delay="130"
                  className="heading-emboss mt-4 font-display text-5xl text-cream md:text-7xl"
                >
                  {f["menu.heading"]}
                </h2>
                <span data-animate="" data-delay="220" className="mt-8 inline-block">
                  <Link
                    href="/food"
                    className="btn-plaque inline-block px-10 py-4 text-xs uppercase"
                  >
                    {f["menu.buttonLabel"]}
                  </Link>
                </span>
              </div>
              <div
                data-animate=""
                data-delay="220"
                className="img-inset-shadow relative aspect-[5/4] w-full overflow-hidden shadow-xl"
              >
                <Image
                  src={img["menu.image.1"]}
                  alt="Salmon baked in pastry with asparagus and cream sauce"
                  fill
                  sizes="(min-width: 1024px) 380px, 100vw"
                  className="img-zoom object-cover"
                />
              </div>
            </div>

            <div
              data-animate=""
              data-delay="340"
              className="img-inset-shadow relative aspect-[3/4] w-full overflow-hidden shadow-xl"
            >
              <Image
                src={img["menu.image.2"]}
                alt="Roasted chicken with peas and mushrooms in cream sauce"
                fill
                sizes="(min-width: 1024px) 380px, 100vw"
                className="img-zoom object-cover"
              />
            </div>

            <div className="lg:mt-16">
              <div
                data-animate=""
                data-delay="460"
                className="img-inset-shadow relative aspect-[5/4] w-full overflow-hidden shadow-xl"
              >
                <Image
                  src={img["menu.image.3"]}
                  alt="Three glazed stuffed mushrooms topped with crispy crumbs"
                  fill
                  sizes="(min-width: 1024px) 380px, 100vw"
                  className="img-zoom object-cover"
                />
              </div>
              <div data-animate="" data-delay="560" className="mt-8">
                <p className="max-w-xs text-sm text-tan">{f["menu.body"]}</p>
              </div>
            </div>
          </div>
        </div>
        <DecorTilt
          src="/old.png"
          width={590}
          height={982}
          baseRotate={7}
          tiltMax={11}
          className="right-2 bottom-4 md:right-10 md:bottom-8"
          imgClassName="h-[190px] w-auto opacity-90 md:h-[300px]"
        />
      </section>

      <FeaturedReviews reviews={featuredReviews} />

      {/* ── Parallax Banner ── */}
      <section
        data-wipe
        className="relative flex h-[50vh] min-h-80 items-center justify-center overflow-hidden"
      >
        <div
          data-parallax="content"
          data-parallax-speed="0.2"
          className="absolute inset-x-0 top-[-20%] bottom-[-20%]"
        >
          <Image
            src={img["quote.image"]}
            alt="Vintage hand mirrors and a cherub candelabra on dark damask wallpaper"
            fill
            className="object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-charcoal/65" />
        <blockquote data-animate="" className="relative z-10 max-w-2xl px-8 text-center">
          <p className="heading-emboss font-display text-2xl text-cream md:text-4xl">
            &ldquo;{f["quote.text"]}&rdquo;
          </p>
          <cite className="mt-6 block text-xs text-tan/70 uppercase not-italic">
            {f["quote.cite"]}
          </cite>
        </blockquote>
      </section>

      {/* ── Framed Gallery ── */}
      <section data-wipe className="overflow-hidden bg-charcoal py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-8 md:px-16">
          <div data-animate="" className="mb-14 flex items-center gap-6">
            <span className="block h-px flex-1 bg-amber/25" />
            <span className="shrink-0 text-sm text-amber uppercase">{f["gallery.eyebrow"]}</span>
            <span className="block h-px flex-1 bg-amber/25" />
          </div>
          <div className="flex flex-wrap items-end justify-center gap-8 md:gap-12">
            {frames.map((frame) => (
              <TiltCard
                key={frame.key}
                data-animate=""
                data-delay={frame.delay}
                initialRotate={frame.rotate}
                className="frame-tilt drop-shadow-2xl"
                subtle
              >
                <FramedImage
                  src={frame.imageSrc}
                  alt={frame.alt}
                  variant={frame.variant}
                  sizes="(min-width: 768px) 208px, 144px"
                  frameSizes="(min-width: 768px) 288px, 208px"
                  className="h-52 md:h-72"
                />
              </TiltCard>
            ))}
          </div>
          <SectionDivider className="mt-14 md:mt-16" />
        </div>
        <DecorTilt
          src="/bottle.png"
          width={429}
          height={844}
          baseRotate={-6}
          tiltMax={12}
          className="bottom-0 left-2 md:bottom-2 md:left-10"
          imgClassName="h-[200px] w-auto opacity-90 md:h-[300px]"
        />
        <DecorTilt
          src="/glass.png"
          width={423}
          height={781}
          baseRotate={6}
          tiltMax={12}
          className="right-2 bottom-0 md:right-10 md:bottom-2"
          imgClassName="h-[190px] w-auto opacity-90 md:h-[290px]"
        />
      </section>

      {/* ── Infinite Carousel ── */}
      <InfiniteCarousel images={carouselImages} eyebrow={f["carousel.eyebrow"]} />

      {/* ── Reservations ── */}
      <section
        id="reservations"
        data-wipe
        className="relative flex items-center justify-center overflow-hidden bg-charcoal py-32 md:py-48"
      >
        {/* Ambient glow blob — centred radial */}
        <div
          aria-hidden="true"
          className="glow-oxblood pointer-events-none absolute inset-0 opacity-[0.08]"
        />
        <div className="relative z-10 text-center">
          <div data-animate="" className="flex items-center justify-center gap-6">
            <span className="block h-px w-12 shrink-0 bg-amber/30" />
            <span className="text-sm text-amber uppercase">{f["reservations.eyebrow"]}</span>
            <span className="block h-px w-12 shrink-0 bg-amber/30" />
          </div>
          <h2
            data-animate=""
            data-delay="130"
            className="heading-emboss mt-4 font-display text-5xl text-cream md:text-8xl"
          >
            {f["reservations.heading.1"]} <br />
            <span className="text-tan italic">{f["reservations.heading.2"]}</span>
          </h2>
          <p data-animate="" data-delay="285" className="mx-auto mt-8 max-w-md text-lg text-tan">
            {f["reservations.body"]}
          </p>

          <SectionDivider className="my-4" />

          <span data-animate="" data-delay="470" className="mt-4 inline-block">
            <Link
              href={reservationHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-plaque inline-block px-12 py-5 text-xs font-medium uppercase"
            >
              {f["reservations.buttonLabel"]}
            </Link>
          </span>

          <div data-animate="" data-delay="600" className="mt-10 border-t border-cream/15 pt-8">
            <h3 className="font-display text-2xl text-cream uppercase">{f["events.heading"]}</h3>
            <Link
              href={eventsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-3 text-sm text-amber uppercase transition-colors duration-500 hover:text-cream"
            >
              {f["events.buttonLabel"]}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
        <DecorTilt
          src="/pipe.png"
          width={488}
          height={961}
          baseRotate={-8}
          tiltMax={12}
          className="bottom-0 left-0 md:bottom-6 md:left-16"
          imgClassName="h-[230px] w-auto opacity-90 md:h-[480px]"
        />
      </section>

      {/* ── FAQ Teaser ── */}
      <section data-wipe className="relative overflow-hidden bg-oxblood py-24 md:py-32">
        <div
          aria-hidden="true"
          className="glow-amber-wide pointer-events-none absolute -top-48 -right-48 h-[600px] w-[600px] rounded-full opacity-[0.05]"
        />
        <div className="relative mx-auto max-w-5xl px-8 md:px-16">
          <div data-animate="" className="text-center">
            <div className="flex items-center justify-center gap-6">
              <span className="block h-px w-12 shrink-0 bg-amber/30" />
              <span className="text-sm text-amber uppercase">Butcher and the Rye</span>
              <span className="block h-px w-12 shrink-0 bg-amber/30" />
            </div>
            <h2 className="heading-emboss mt-4 font-display text-5xl text-cream md:text-7xl">
              A Few Things <br />
              <span className="text-tan italic">To Know</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-tan">
              Whiskey Bar &amp; Rustic Americana · Downtown Pittsburgh
            </p>
          </div>

          <div className="mt-14">
            <FaqList faqs={HOME_FAQS} />
          </div>

          <div data-animate="" className="mt-12 text-center">
            <Link
              href="/contact#faq"
              className="group inline-flex items-center gap-3 text-sm text-amber uppercase transition-colors duration-500 hover:text-cream"
            >
              See All Frequently Asked Questions
              <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1.5" />
            </Link>
          </div>
        </div>
      </section>

      <RestaurantGroupSection />
    </>
  )
}
