import { ClerkProvider } from "@clerk/tanstack-react-start"
import {
  HeadContent,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router"
import { Toaster } from "@workspace/ui/components/sonner"

import appCss from "@workspace/ui/globals.css?url"

// Clerk publishable key is client-safe; empty triggers keyless mode in dev
const CLERK_PUBLISHABLE_KEY =
  (import.meta.env?.VITE_CLERK_PUBLISHABLE_KEY as string | undefined) ?? ""

export const Route = createRootRoute({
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
  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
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
