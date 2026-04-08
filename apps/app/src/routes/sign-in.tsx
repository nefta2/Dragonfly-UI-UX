import { createFileRoute } from "@tanstack/react-router"
import { SignInForm } from "../components/auth/sign-in-form"

export const Route = createFileRoute("/sign-in")({ component: SignInPage })

function SignInPage() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background">
      <SignInForm />
    </div>
  )
}
