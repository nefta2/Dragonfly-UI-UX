import { ClerkProvider } from "@clerk/tanstack-react-start"
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { Toaster } from "@workspace/ui/components/sonner"

import appCss from "@workspace/ui/globals.css?url"

const fetchClerkPublishableKey = createServerFn({ method: "GET" }).handler(
  () => {
    const publishableKey = process.env.CLERK_PUBLISHABLE_KEY
    return publishableKey!
  }
)

export const Route = createRootRouteWithContext<{
  clerkPublishableKey: string
}>()({
  beforeLoad: async () => {
    const clerkPublishableKey = await fetchClerkPublishableKey()
    return { clerkPublishableKey }
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "App" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const { clerkPublishableKey } = Route.useRouteContext()
  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <html lang="en">
        <head>
          <HeadContent />
        </head>
        <body>
          {children}
          <Toaster richColors position="top-center" />
          <Scripts />
        </body>
      </html>
    </ClerkProvider>
  )
}
