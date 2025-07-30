'use client'

import { useAuth } from '../contexts/AuthContext'
import LogoutButton from './LogoutButton'

export default function TestLogout() {
  const { user, token } = useAuth()

  if (!user || !token) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800">Not authenticated - logout test not available</p>
      </div>
    )
  }

  return (
    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
      <h3 className="text-lg font-semibold text-green-800 mb-2">Authentication Test</h3>
      <p className="text-green-700 mb-4">
        Logged in as: <strong>{user.name}</strong> ({user.email})
      </p>
      <div className="space-y-2">
        <p className="text-sm text-green-600">Test logout functionality:</p>
        <div className="flex space-x-2">
          <LogoutButton variant="button" size="sm" />
          <LogoutButton variant="link" size="sm" />
          <LogoutButton variant="icon" size="sm" showIcon={true} />
        </div>
      </div>
    </div>
  )
}