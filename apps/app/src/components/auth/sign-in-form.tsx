import { useSignIn } from "@clerk/tanstack-react-start"
import { useForm } from "@tanstack/react-form"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { z } from "zod"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

const signInSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

export function SignInForm() {
  const { signIn } = useSignIn()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: signInSchema },
    onSubmit: async ({ value }) => {
      setIsLoading(true)
      try {
        const { error: createError } = await signIn.create({
          identifier: value.email,
        })
        if (createError) {
          toast.error(createError.longMessage ?? createError.message)
          return
        }

        const { error: passwordError } = await signIn.password({
          password: value.password,
        })
        if (passwordError) {
          toast.error(passwordError.longMessage ?? passwordError.message)
          return
        }

        if (signIn.status === "complete") {
          await signIn.finalize({
            navigate: ({ decorateUrl }) => {
              window.location.href = decorateUrl("/")
            },
          })
        } else if (
          signIn.status === "needs_second_factor" ||
          signIn.status === "needs_client_trust"
        ) {
          const { error: mfaError } = await signIn.mfa.sendEmailCode()
          if (mfaError) {
            toast.error(mfaError.longMessage ?? mfaError.message)
            return
          }
          toast.success("Check your email for a verification code")
          navigate({ to: "/verify", search: { mode: "signin" } })
        } else {
          toast.error("Sign in could not be completed. Please try again.")
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Sign in failed"
        toast.error(message)
      } finally {
        setIsLoading(false)
      }
    },
  })

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>
          Enter your email and password to access your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
          className="flex flex-col gap-4"
        >
          <form.Field name="email">
            {(field) => (
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={field.state.meta.errors.length > 0}
                />
                <FieldError
                  errors={
                    field.state.meta.errors as Array<{ message?: string }>
                  }
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="password">
            {(field) => (
              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={field.state.meta.errors.length > 0}
                />
                <FieldError
                  errors={
                    field.state.meta.errors as Array<{ message?: string }>
                  }
                />
              </Field>
            )}
          </form.Field>

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        Don&apos;t have an account?&nbsp;
        <Button
          variant="link"
          className="h-auto p-0 text-sm"
          onClick={() => navigate({ to: "/sign-up" })}
        >
          Sign up
        </Button>
      </CardFooter>
    </Card>
  )
}
