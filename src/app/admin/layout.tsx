import type { Metadata } from "next"
import type { ReactNode } from "react"
import { AdminFrame } from "./admin-frame"

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminFrame>{children}</AdminFrame>
}
