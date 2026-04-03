'use client'

import { AlertCircle, Key, ExternalLink, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default function SetupRequiredPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Alert Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-red-200">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="bg-red-100 p-4 rounded-full">
              <AlertCircle className="w-12 h-12 text-red-600" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-center text-gray-900 mb-4">
            Clerk API Keys Required
          </h1>

          {/* Description */}
          <p className="text-center text-gray-600 mb-8">
            To use authentication in this application, you need to configure your Clerk API keys.
          </p>

          {/* Steps */}
          <div className="space-y-6 mb-8">
            <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">Create a Clerk Account</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Sign up for a free account at Clerk.com
                </p>
                <a
                  href="https://clerk.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Go to Clerk.com
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-green-50 rounded-lg">
              <div className="flex-shrink-0 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">Get Your API Keys</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Create an application and copy your API keys from the dashboard
                </p>
                <a
                  href="https://dashboard.clerk.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 text-sm font-medium"
                >
                  Open Clerk Dashboard
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-purple-50 rounded-lg">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">Add Keys to .env File</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Update your <code className="bg-gray-100 px-2 py-1 rounded">.env</code> file with your keys
                </p>
                <div className="bg-gray-900 text-gray-100 p-3 rounded text-xs font-mono overflow-x-auto">
                  <div className="text-green-400"># Add these to .env</div>
                  <div>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key</div>
                  <div>CLERK_SECRET_KEY=sk_test_your_key</div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-orange-50 rounded-lg">
              <div className="flex-shrink-0 w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold">
                4
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">Restart Dev Server</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Stop and restart your development server
                </p>
                <div className="bg-gray-900 text-gray-100 p-3 rounded text-xs font-mono">
                  <div className="text-yellow-400"># Stop with Ctrl+C, then:</div>
                  <div>npm run dev</div>
                </div>
              </div>
            </div>
          </div>

          {/* Documentation Links */}
          <div className="border-t pt-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Key size={20} className="text-blue-600" />
              Detailed Setup Guides
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Link
                href="/docs/get-clerk-keys"
                className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <CheckCircle size={18} className="text-green-600" />
                <span className="text-sm font-medium">GET_CLERK_KEYS.md</span>
              </Link>
              <Link
                href="/docs/clerk-setup-summary"
                className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <CheckCircle size={18} className="text-green-600" />
                <span className="text-sm font-medium">CLERK_SETUP_SUMMARY.md</span>
              </Link>
              <Link
                href="/docs/clerk-migration"
                className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <CheckCircle size={18} className="text-green-600" />
                <span className="text-sm font-medium">CLERK_MIGRATION.md</span>
              </Link>
              <Link
                href="/docs/quick-start"
                className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <CheckCircle size={18} className="text-green-600" />
                <span className="text-sm font-medium">QUICK_START.md</span>
              </Link>
            </div>
          </div>

          {/* Help */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center">
              Need help? Check the documentation files in your project root or visit{' '}
              <a
                href="https://clerk.com/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Clerk Documentation
              </a>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-gray-600 hover:text-gray-900 text-sm font-medium"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
