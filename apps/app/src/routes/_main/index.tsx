import { useClerk } from "@clerk/tanstack-react-start"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Button } from "@workspace/ui/components/button"

export const Route = createFileRoute("/_main/")({ component: Home })

function Home() {
  const { fullName } = Route.useRouteContext()
  const { signOut } = useClerk()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-svh items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome{fullName ? `, ${fullName}` : ""}
          </h1>
          <p className="text-muted-foreground text-sm">You are signed in.</p>
        </div>
        <Button
          variant="outline"
          onClick={() => signOut(() => navigate({ to: "/sign-in" }))}
        >
          Sign out
        </Button>
      </div>
    </div>
  )
}
