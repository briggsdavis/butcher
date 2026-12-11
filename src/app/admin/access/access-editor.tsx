"use client"

import { useMutation, useQuery } from "convex/react"
import { Trash2 } from "lucide-react"
import { useState } from "react"
import { api } from "../../../../convex/_generated/api"

type Role = "super" | "admin"

const ROLE_LABEL: Record<Role, string> = { super: "Super admin", admin: "Admin" }
const INPUT =
  "w-full border border-amber/40 bg-transparent px-4 py-3 text-cream outline-none transition-colors focus:border-amber"

export function AccessEditor() {
  const me = useQuery(api.access.me)
  const rows = useQuery(api.access.list)
  const add = useMutation(api.access.add)
  const remove = useMutation(api.access.remove)
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<Role>("admin")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(fn: () => Promise<unknown>) {
    setPending(true)
    setError(null)
    try {
      await fn()
      return true
    } catch (err) {
      const data = (err as { data?: unknown }).data
      setError(typeof data === "string" ? data : "Something went wrong. Try again.")
      return false
    } finally {
      setPending(false)
    }
  }

  if (me === undefined || rows === undefined) {
    return (
      <main className="min-h-screen px-8 py-12 md:px-12">
        <p className="text-sm text-tan/60">Loading...</p>
      </main>
    )
  }

  if (!me || me.role === "admin") {
    return (
      <main className="min-h-screen px-8 py-12 md:px-12">
        <p className="text-sm text-tan/70">You don&apos;t have access to this page.</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen px-8 py-12 md:px-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="heading-emboss font-display text-5xl text-cream md:text-6xl">Access</h1>
        <p className="mt-4 text-sm text-tan/70">
          Approve an email so that person can create an admin account. Super admins can also approve
          other admins.
        </p>

        <form
          className="mt-10 flex flex-col gap-4 border border-amber/25 p-6 md:flex-row md:items-end"
          onSubmit={async (e) => {
            e.preventDefault()
            if (await run(() => add({ email, role }))) setEmail("")
          }}
        >
          <label className="flex flex-1 flex-col gap-2">
            <span className="text-xs text-tan/60 uppercase">Email</span>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-xs text-tan/60 uppercase">Role</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className={`${INPUT} bg-oxblood`}
            >
              <option value="admin">Admin</option>
              <option value="super">Super admin</option>
            </select>
          </label>
          <button
            type="submit"
            disabled={pending || !email}
            className="border border-amber px-6 py-3 text-xs text-amber uppercase transition-colors hover:border-cream hover:text-cream disabled:opacity-50"
          >
            Add access
          </button>
        </form>
        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}

        {rows.length === 0 ? (
          <p className="mt-10 border border-dashed border-amber/25 p-8 text-center text-sm text-tan/60">
            {me.role === "master" ? "No one has access yet." : "You haven't added anyone yet."}
          </p>
        ) : (
          <ul className="mt-10 divide-y divide-amber/15 border border-amber/25">
            {rows.map((row) => (
              <li key={row._id} className="flex items-center gap-4 px-6 py-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-cream">{row.email}</p>
                  {me.role === "master" && (
                    <p className="truncate text-xs text-tan/50">Added by {row.addedBy}</p>
                  )}
                </div>
                <span
                  className={`border px-3 py-1 text-xs uppercase ${
                    row.role === "super" ? "border-amber text-amber" : "border-tan/30 text-tan/70"
                  }`}
                >
                  {ROLE_LABEL[row.role]}
                </span>
                {row.canRemove ? (
                  <button
                    type="button"
                    aria-label="Remove access"
                    title="Remove access"
                    disabled={pending}
                    onClick={() => {
                      if (
                        window.confirm(`Remove access for ${row.email}? They'll be signed out.`)
                      ) {
                        void run(() => remove({ id: row._id }))
                      }
                    }}
                    className="flex size-9 items-center justify-center text-tan/60 transition-colors hover:text-amber disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : (
                  <span className="size-9" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
