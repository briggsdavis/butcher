import type { Metadata } from "next"
import { AccessEditor } from "./access-editor"

export const metadata: Metadata = { title: "Access · Admin" }

export default function AccessPage() {
  return <AccessEditor />
}
