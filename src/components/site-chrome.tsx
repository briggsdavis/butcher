"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { CustomCursor } from "~/components/custom-cursor"
import { Footer } from "~/components/footer"
import { Nav } from "~/components/nav"
import { PageEffects } from "~/components/page-effects"
import { PageTransition } from "~/components/page-transition"
import { SitePopup } from "~/components/site-popup"
import { SmoothScroll } from "~/components/smooth-scroll"
import type { StoredCommonValues } from "~/lib/common-values"

export function SiteChrome({
  children,
  commonValues,
}: {
  children: ReactNode
  commonValues: StoredCommonValues
}) {
  const pathname = usePathname()

  if (pathname.startsWith("/admin")) {
    return <div data-admin>{children}</div>
  }

  return (
    <div className="relative">
      <CustomCursor />
      <SmoothScroll />
      <PageEffects />
      <Nav initialValues={commonValues} />
      <PageTransition>{children}</PageTransition>
      <Footer initialValues={commonValues} />
      <SitePopup />
    </div>
  )
}
