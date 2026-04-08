import { useState } from "react"
import { createFileRoute, redirect } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { auth } from "@clerk/tanstack-react-start/server"
import { useSignIn, useSignUp } from "@clerk/tanstack-react-start"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@workspace/ui/components/input-otp"

const redirectIfAuthed = createServerFn({ method: "GET" }).handler(async () => {
  const { userId } = await auth()
  if (userId) {
    throw redirect({ to: "/" })
  }
})

type VerifyMode = "signup" | "signin"

interface VerifySearch {
  mode?: VerifyMode
}

export const Route = createFileRoute("/verify")({
  validateSearch: (search: Record<string, unknown>): VerifySearch => ({
    mode: search.mode === "signin" ? "signin" : "signup",
  }),
  beforeLoad: () => redirectIfAuthed(),
  component: VerifyPage,
})

function VerifyPage() {
  const { mode } = Route.useSearch()
  const isSignIn = mode === "signin"

  const { signUp } = useSignUp()
  const { signIn } = useSignIn()

  const [code, setCode] = useState("")
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const emailAddress = isSignIn ? signIn?.identifier : signUp?.emailAddress

  const finalizeNavigate = {
    navigate: ({ decorateUrl }: { decorateUrl: (url: string) => string }) => {
      window.location.href = decorateUrl("/")
    },
  }

  const handleVerify = async () => {
    if (code.length !== 6) return

    setIsVerifying(true)
    try {
      if (isSignIn) {
        if (!signIn) return
        const { error } = await signIn.mfa.verifyEmailCode({ code })
        if (error) {
          toast.error(error.longMessage ?? error.message)
          return
        }
        if (signIn.status === "complete") {
          toast.success("Signed in successfully!")
          await signIn.finalize(finalizeNavigate)
        } else {
          toast.error("Verification incomplete. Please try again.")
        }
      } else {
        if (!signUp) return
        const { error } = await signUp.verifications.verifyEmailCode({ code })
        if (error) {
          toast.error(error.longMessage ?? error.message)
          return
        }
        if (signUp.status === "complete") {
          toast.success("Email verified! Welcome.")
          await signUp.finalize(finalizeNavigate)
        } else {
          toast.error("Verification incomplete. Please try again.")
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Verification failed"
      toast.error(message)
    } finally {
      setIsVerifying(false)
    }
  }

  const handleResend = async () => {
    setIsResending(true)
    try {
      const { error } = isSignIn
        ? await signIn!.mfa.sendEmailCode()
        : await signUp!.verifications.sendEmailCode()

      if (error) {
        toast.error(error.longMessage ?? error.message)
      } else {
        toast.success("Verification code resent")
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to resend code"
      toast.error(message)
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{isSignIn ? "Check your email" : "Verify your email"}</CardTitle>
          <CardDescription>
            {emailAddress
              ? `We sent a 6-digit code to ${emailAddress}`
              : "Enter the 6-digit code sent to your email"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleVerify()
            }}
            className="flex flex-col items-center gap-6"
          >
            <InputOTP
              maxLength={6}
              pattern="^[0-9]+$"
              value={code}
              onChange={setCode}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>

            <Button
              type="submit"
              disabled={isVerifying || code.length !== 6}
              className="w-full"
            >
              {isVerifying ? "Verifying…" : "Verify"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          Didn&apos;t receive a code?&nbsp;
          <Button
            variant="link"
            className="h-auto p-0 text-sm"
            disabled={isResending}
            onClick={handleResend}
          >
            {isResending ? "Sending…" : "Resend code"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
