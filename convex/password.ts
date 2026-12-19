import { v } from "convex/values"
import { Scrypt } from "lucia"
import { internalMutation, internalQuery } from "./_generated/server"

// Convex mutations are cut off after one second, and the auth library checks
// passwords inside one. Its pure-JS scrypt began running past that limit, so
// sign-in now checks the password in the sign-in action instead (see auth.ts),
// and new hashes use PBKDF2 from the runtime's native Web Crypto. Older scrypt
// hashes are still accepted and replaced after the next successful sign-in.

const PREFIX = "pbkdf2-sha512"
const ITERATIONS = 210_000
const encoder = new TextEncoder()

function toBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0))
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-512", salt, iterations },
    key,
    512,
  )
  return new Uint8Array(bits)
}

function equal(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!
  return diff === 0
}

export function isCurrentHash(stored: string) {
  return stored.startsWith(`${PREFIX}$`)
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await derive(password, salt, ITERATIONS)
  return `${PREFIX}$${ITERATIONS}$${toBase64(salt)}$${toBase64(hash)}`
}

export async function verifyPassword(password: string, stored: string) {
  if (!isCurrentHash(stored)) return await new Scrypt().verify(stored, password)
  const [, iterations, salt, hash] = stored.split("$")
  if (!iterations || !salt || !hash) return false
  const actual = await derive(password, fromBase64(salt), Number(iterations))
  return equal(actual, fromBase64(hash))
}

// Failed sign-in limit, kept in the library's authRateLimits table with the
// same rule it uses: 10 failures, refilling evenly over an hour.

const MAX_FAILURES_PER_HOUR = 10
const HOUR_MS = 60 * 60 * 1000

function attemptsLeft(row: { attemptsLeft: number; lastAttemptTime: number }) {
  const refilled = ((Date.now() - row.lastAttemptTime) * MAX_FAILURES_PER_HOUR) / HOUR_MS
  return Math.min(MAX_FAILURES_PER_HOUR, row.attemptsLeft + refilled)
}

export const isLocked = internalQuery({
  args: { accountId: v.id("authAccounts") },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("authRateLimits")
      .withIndex("identifier", (q) => q.eq("identifier", args.accountId))
      .unique()
    return row !== null && attemptsLeft(row) < 1
  },
})

export const recordAttempt = internalMutation({
  args: { accountId: v.id("authAccounts"), success: v.boolean() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("authRateLimits")
      .withIndex("identifier", (q) => q.eq("identifier", args.accountId))
      .unique()
    if (args.success) {
      if (row) await ctx.db.delete("authRateLimits", row._id)
    } else if (row) {
      await ctx.db.patch("authRateLimits", row._id, {
        attemptsLeft: attemptsLeft(row) - 1,
        lastAttemptTime: Date.now(),
      })
    } else {
      await ctx.db.insert("authRateLimits", {
        identifier: args.accountId,
        attemptsLeft: MAX_FAILURES_PER_HOUR - 1,
        lastAttemptTime: Date.now(),
      })
    }
    return null
  },
})
