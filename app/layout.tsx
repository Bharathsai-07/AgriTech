import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import I18nProvider from '../components/I18nProvider'
import { AuthProvider } from '../contexts/AuthContext'

const inter = Inter({ subsets: ['latin'] })

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  title: 'Agri AI - Smart Farming Made Simple',
  description: 'AI-powered agriculture platform with crop management, disease detection, multilingual chatbot, and intelligent farming insights.',
  keywords: 'agriculture, AI, farming, crop management, disease detection, smart farming, agricultural technology',
  authors: [{ name: 'Agri AI Team' }],
  metadataBase: new URL(appUrl),
  icons: {
    icon: [
      { url: '/photos/logo.jpg', sizes: '32x32', type: 'image/jpeg' },
      { url: '/photos/logo.jpg', sizes: '16x16', type: 'image/jpeg' },
    ],
    apple: '/photos/logo.jpg',
    shortcut: '/photos/logo.jpg',
  },
  openGraph: {
    title: 'Agri AI - Smart Farming Made Simple',
    description: 'AI-powered agriculture platform with crop management, disease detection, multilingual chatbot, and intelligent farming insights.',
    url: 'https://agri-ai.com',
    siteName: 'Agri AI',
    images: [
      {
        url: '/photos/logo.jpg',
        width: 1200,
        height: 630,
        alt: 'Agri AI - Smart Farming Platform',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Agri AI - Smart Farming Made Simple',
    description: 'AI-powered agriculture platform with crop management, disease detection, multilingual chatbot, and intelligent farming insights.',
    images: ['/photos/logo.jpg'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#16a34a'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <I18nProvider>
          <AuthProvider>
            {children}
            <Toaster position="top-right" />
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  )
}