"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { User, Settings, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import LanguageSwitcher from "./LanguageSwitcher";
import NotificationDropdown from "./NotificationDropdown";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";

interface NavigationProps {
  showLogo?: boolean;
  className?: string;
}

export default function Navigation({
  showLogo = true,
  className = "",
}: NavigationProps) {
  const { user, logout } = useAuth();
  const { t } = useTranslation("common");
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success(t("auth.logout.success"));
    router.push("/login");
    setShowUserMenu(false);
  };

  if (!user) {
    return null;
  }

  return (
    <header className={`nav-glass sticky top-0 z-50 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          {showLogo && (
            <Link
              href="/dashboard"
              className="flex items-center space-x-3 group animate-fade-in"
            >
              <div className="w-12 h-12 relative transform group-hover:scale-110 transition-all duration-300 ease-out">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl shadow-lg group-hover:shadow-glow transition-all duration-300"></div>
                <Image
                  src="/photos/logo.jpg"
                  alt="Agri AI Logo"
                  width={48}
                  height={48}
                  className="relative z-10 rounded-2xl object-cover border-2 border-white/20"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-gradient font-display">
                  Agri AI
                </span>
                <span className="text-xs text-gray-500 font-medium -mt-1">
                  Smart Farming
                </span>
              </div>
            </Link>
          )}

          {/* Right side */}
          <div className="flex items-center space-x-3 animate-slide-in-right">
            {/* Language Switcher */}
            <div className="transform hover:scale-105 transition-all duration-200">
              <LanguageSwitcher />
            </div>

            {/* Notifications */}
            <div className="transform hover:scale-105 transition-all duration-200">
              <NotificationDropdown />
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-white/50 backdrop-blur-sm transition-all duration-300 ease-out group border border-transparent hover:border-white/30 hover:shadow-lg"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-glow transition-all duration-300 status-online">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-gray-800 group-hover:text-primary-700 transition-colors">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500">Online</p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${
                    showUserMenu ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Modern Dropdown Menu */}
              <div className={`dropdown-modern ${showUserMenu ? "show" : ""}`}>
                <div className="px-6 py-4 border-b border-gray-100/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-xs text-green-600 font-medium">
                          Online
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="py-2">
                  <Link
                    href="/profile"
                    className="flex items-center space-x-3 px-6 py-3 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-all duration-200 group"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <div className="w-8 h-8 bg-gray-100 group-hover:bg-primary-100 rounded-lg flex items-center justify-center transition-colors">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="font-medium">
                      {t("navigation.profile")}
                    </span>
                  </Link>

                  <Link
                    href="/profile?tab=settings"
                    className="flex items-center space-x-3 px-6 py-3 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-all duration-200 group"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <div className="w-8 h-8 bg-gray-100 group-hover:bg-primary-100 rounded-lg flex items-center justify-center transition-colors">
                      <Settings className="w-4 h-4" />
                    </div>
                    <span className="font-medium">
                      {t("navigation.settings")}
                    </span>
                  </Link>
                </div>

                <div className="border-t border-gray-100/50 py-2">
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 px-6 py-3 text-sm text-red-600 hover:bg-red-50 transition-all duration-200 w-full text-left group"
                  >
                    <div className="w-8 h-8 bg-red-100 group-hover:bg-red-200 rounded-lg flex items-center justify-center transition-colors">
                      <LogOut className="w-4 h-4" />
                    </div>
                    <span className="font-medium">
                      {t("navigation.logout")}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Click outside to close menu */}
      {showUserMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/10 backdrop-blur-sm"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </header>
  );
}
