'use client'

import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'

interface LogoutButtonProps {
  className?: string
  showIcon?: boolean
  variant?: 'button' | 'link' | 'icon'
  size?: 'sm' | 'md' | 'lg'
}

export default function LogoutButton({ 
  className = '', 
  showIcon = true, 
  variant = 'button',
  size = 'md'
}: LogoutButtonProps) {
  const { logout } = useAuth()
  const { t } = useTranslation('common')
  const router = useRouter()

  const handleLogout = () => {
    logout()
    toast.success(t('auth.logout.success'))
    router.push('/login')
  }

  const baseClasses = {
    button: 'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2',
    link: 'inline-flex items-center font-medium transition-colors hover:underline',
    icon: 'inline-flex items-center justify-center rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2'
  }

  const sizeClasses = {
    sm: variant === 'icon' ? 'w-8 h-8' : 'px-3 py-1.5 text-sm',
    md: variant === 'icon' ? 'w-10 h-10' : 'px-4 py-2 text-sm',
    lg: variant === 'icon' ? 'w-12 h-12' : 'px-6 py-3 text-base'
  }

  const colorClasses = {
    button: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    link: 'text-red-600 hover:text-red-700',
    icon: 'text-red-600 hover:bg-red-50 focus:ring-red-500'
  }

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  }

  return (
    <button
      onClick={handleLogout}
      className={`${baseClasses[variant]} ${sizeClasses[size]} ${colorClasses[variant]} ${className}`}
      title={t('navigation.logout')}
    >
      {showIcon && <LogOut className={`${iconSizes[size]} ${variant !== 'icon' ? 'mr-2' : ''}`} />}
      {variant !== 'icon' && t('navigation.logout')}
    </button>
  )
}