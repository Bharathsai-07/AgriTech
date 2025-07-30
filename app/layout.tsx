import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import I18nProvider from '../components/I18nProvider'
import { AuthProvider } from '../contexts/AuthContext'
import AuthErrorHandler from '../components/AuthErrorHandler'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Agri AI - Smart Farming Made Simple',
  description: 'AI-powered agriculture platform with crop management, disease detection, multilingual chatbot, and intelligent farming insights.',
  keywords: 'agriculture, AI, farming, crop management, disease detection, smart farming, agricultural technology',
  authors: [{ name: 'Agri AI Team' }],
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#16a34a',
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/photos/logo.jpg" type="image/jpeg" />
        <link rel="apple-touch-icon" href="/photos/logo.jpg" />
        <link rel="shortcut icon" href="/photos/logo.jpg" />
        <meta name="theme-color" content="#16a34a" />
        {/* ResponsiveVoice is optional - will fallback to Web Speech API if not available */}
      </head>
      <body className={inter.className}>
        <AuthProvider>
          <AuthErrorHandler>
            <I18nProvider>
              {children}
              <Toaster position="top-right" />
            </I18nProvider>
          </AuthErrorHandler>
        </AuthProvider>
      </body>
    </html>
  )
}