import { ConvexCredentials } from "@convex-dev/auth/providers/ConvexCredentials"
import {
  convexAuth,
  createAccount,
  modifyAccountCredentials,
  retrieveAccount,
} from "@convex-dev/auth/server"
import { ConvexError } from "convex/values"
import { internal } from "./_generated/api"
import type { DataModel, Id } from "./_generated/dataModel"
import { type MutationCtx, type QueryCtx } from "./_generated/server"
import { normalizeEmail, requireAccess, roleForEmail } from "./access"
import { hashPassword, isCurrentHash, verifyPassword } from "./password"

const NOT_APPROVED = {
  code: "UNAUTHORIZED_ADMIN_EMAIL",
  message: "This email is not approved for admin access.",
}

const PROVIDER = "password"

// Same flows as the library's Password provider, except that sign-in checks
// the password here in the action, not inside the one-second auth:store
// mutation, which the hash check was running past (see password.ts).
const AdminPassword = ConvexCredentials<DataModel>({
  id: PROVIDER,
  crypto: { hashSecret: hashPassword, verifySecret: verifyPassword },
  authorize: async (params, ctx) => {
    if (typeof params.email !== "string") throw new ConvexError("Email is required.")
    const email = normalizeEmail(params.email)
    const password = params.password
    if (typeof password !== "string") throw new Error("Missing password")

    if (params.flow === "signUp") {
      if (password.length < 8) throw new Error("Invalid password")
      const { user } = await createAccount(ctx, {
        provider: PROVIDER,
        account: { id: email, secret: password },
        profile: { email },
      })
      return { userId: user._id }
    }

    if (params.flow !== "signIn") throw new Error("Unsupported sign-in flow")

    // Without a secret, retrieveAccount only looks the account up.
    const { account, user } = await retrieveAccount(ctx, {
      provider: PROVIDER,
      account: { id: email },
    })
    const accountId = account._id as Id<"authAccounts">
    const secret = account.secret as string | undefined
    if (await ctx.runQuery(internal.password.isLocked, { accountId })) {
      throw new Error("TooManyFailedAttempts")
    }
    const valid = secret ? await verifyPassword(password, secret) : false
    await ctx.runMutation(internal.password.recordAttempt, { accountId, success: valid })
    if (!valid) throw new Error("Invalid credentials")

    // Re-save an old scrypt hash in the new format. This hashes inside a
    // mutation, so it's best-effort: a slow run must not fail the sign-in.
    if (!isCurrentHash(secret!)) {
      try {
        await modifyAccountCredentials(ctx, {
          provider: PROVIDER,
          account: { id: email, secret: password },
        })
      } catch (error) {
        console.warn("Could not upgrade password hash", error)
      }
    }
    return { userId: user._id as Id<"users"> }
  },
})

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [AdminPassword],
  callbacks: {
    async afterUserCreatedOrUpdated(ctx, { profile }) {
      if (!(await roleForEmail(ctx as unknown as QueryCtx, profile.email))) {
        throw new ConvexError(NOT_APPROVED)
      }
    },
    async beforeSessionCreation(ctx, { userId }) {
      const queryCtx = ctx as unknown as QueryCtx
      const user = await queryCtx.db.get("users", userId)
      if (!(await roleForEmail(queryCtx, user?.email))) {
        throw new ConvexError(NOT_APPROVED)
      }
    },
  },
})

export async function assertAdmin(ctx: QueryCtx | MutationCtx) {
  return (await requireAccess(ctx)).user._id
}
