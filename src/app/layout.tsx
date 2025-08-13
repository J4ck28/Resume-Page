import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/shared/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Analytics } from "@vercel/analytics/next"
import { ClientProviders } from "@/components/providers/ClientProviders"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Huntier - AI-Powered Job Matching Platform",
  description: "Find your dream job with AI-powered matching technology",
  generator: 'v0.dev',
  openGraph: {
    title: "Huntier - AI-Powered Job Matching Platform",
    description: "Find your dream job with AI-powered matching technology",
    images: ['/Huntier-new-black.png'],
    url: 'https://gohuntier.com',
    siteName: 'Huntier',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Huntier - AI-Powered Job Matching Platform",
    description: "Find your dream job with AI-powered matching technology",
    images: ['/Huntier-new-black.png'],
  },
  metadataBase: new URL('https://gohuntier.com'),
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
        {/* Favicon */}
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="shortcut icon" type="image/png" href="/favicon.png" />
        {/* Preload critical images */}
        <link rel="preload" as="image" href="/Huntier-new-black.png" />
        <link rel="preload" as="image" href="/Huntier-new-white.png" />
        {/* Preload fallback SVG if it exists */}
        <link rel="preload" as="image" href="/fallback.svg" />
      </head>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <TooltipProvider>
            <ClientProviders>
              {children}
              <Analytics />
            </ClientProviders>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
