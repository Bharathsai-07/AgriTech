'use client'

import Link from 'next/link'
import { Sprout, Leaf, AlertCircle } from 'lucide-react'

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 text-green-200 opacity-20">
          <Leaf size={100} />
        </div>
        <div className="absolute bottom-20 right-10 text-green-200 opacity-20">
          <Sprout size={120} />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-br from-green-600 to-green-700 p-3 rounded-2xl shadow-lg">
              <Sprout className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Join AgriAI
          </h1>
          <p className="text-gray-600">
            Authentication is currently disabled
          </p>
        </div>

        {/* Info Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-yellow-200">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="w-6 h-6 text-yellow-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              Authentication Disabled
            </h2>
          </div>
          
          <p className="text-gray-600 mb-6">
            The app is currently running without authentication. You can access all features without creating an account.
          </p>

          <div className="space-y-3">
            <Link
              href="/dashboard"
              className="block w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors text-center"
            >
              Go to Dashboard
            </Link>
            
            <Link
              href="/"
              className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-4 rounded-lg transition-colors text-center"
            >
              Back to Home
            </Link>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>To enable authentication:</strong> Follow the instructions in{' '}
              <code className="bg-white px-2 py-1 rounded text-xs">GET_CLERK_KEYS.md</code>
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-3 gap-4 text-center">
          <div className="p-3 bg-white rounded-lg shadow-sm">
            <div className="text-2xl mb-1">🌾</div>
            <p className="text-xs text-gray-600">Crop Management</p>
          </div>
          <div className="p-3 bg-white rounded-lg shadow-sm">
            <div className="text-2xl mb-1">🤖</div>
            <p className="text-xs text-gray-600">AI Chatbot</p>
          </div>
          <div className="p-3 bg-white rounded-lg shadow-sm">
            <div className="text-2xl mb-1">🔬</div>
            <p className="text-xs text-gray-600">Disease Detection</p>
          </div>
        </div>
      </div>
    </div>
  )
}
