import { createFileRoute } from "@tanstack/react-router"
import { SignUpForm } from "../components/auth/sign-up-form"

export const Route = createFileRoute("/sign-up")({ component: SignUpPage })

function SignUpPage() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background">
      <SignUpForm />
    </div>
  )
}
