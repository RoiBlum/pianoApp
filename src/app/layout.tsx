import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Piano Practice Tracker",
  description: "Track your piano practice, create sheet music from notes, and monitor your progress",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 dark:bg-gray-950">
        {children}
      </body>
    </html>
  )
}
