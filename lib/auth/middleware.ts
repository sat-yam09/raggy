import NextAuth from "next-auth"
import Google from "next-auth/providers/google"

export const { auth } = NextAuth({
  providers: [Google],
  pages: { signIn: "/login" },
})
