import { Password } from "@convex-dev/auth/providers/Password"
import { convexAuth } from "@convex-dev/auth/server"
import { ConvexError } from "convex/values"
import { type MutationCtx, type QueryCtx } from "./_generated/server"
import { normalizeEmail, requireAccess, roleForEmail } from "./access"

const NOT_APPROVED = {
  code: "UNAUTHORIZED_ADMIN_EMAIL",
  message: "This email is not approved for admin access.",
}

const AdminPassword = Password({
  profile(params) {
    const emailParam = params.email
    if (typeof emailParam !== "string") {
      throw new ConvexError("Email is required.")
    }
    return { email: normalizeEmail(emailParam) }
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
