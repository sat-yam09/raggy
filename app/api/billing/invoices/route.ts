import { getAuthUser, unauthorized, ok } from "@/lib/api/helpers"

export async function GET() {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  return ok([])
}
