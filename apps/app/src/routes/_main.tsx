import { Outlet, createFileRoute, redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { auth, clerkClient } from "@clerk/tanstack-react-start/server"

const authGuard = createServerFn({ method: "GET" }).handler(async () => {
  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated) {
    throw redirect({ to: "/sign-in" })
  }
  const user = await clerkClient().users.getUser(userId)
  return { fullName: user.fullName ?? null }
})

export const Route = createFileRoute("/_main")({
  beforeLoad: () => authGuard(),
  loader: ({ context }) => ({ fullName: (context as { fullName: string | null }).fullName }),
  component: RouteComponent,
})

function RouteComponent() {
  return <Outlet />
}
