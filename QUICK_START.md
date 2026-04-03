# Quick Start Guide - Updated AgriAI

## 🚀 Get Started in 4 Steps

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Set Up Clerk Authentication
1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Create a new application
3. Copy your API keys

### Step 3: Set Environment Variables
Create `.env` or `.env.local`:
```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# Clerk Authentication (Required)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key
CLERK_SECRET_KEY=sk_test_your_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/register
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 4: Run Development Server
```bash
npm run dev
```

Visit: http://localhost:3000

## ✅ What's New

- ✨ **Clerk Authentication** - Secure, modern auth system
- Next.js 15.5.14 (latest)
- React 18.3.1 (stable)
- TypeScript 5.7.2
- All dependencies updated
- Build successful ✓

## 🔐 Authentication Features

- Email/Password authentication
- Social login (Google, GitHub, etc.)
- Multi-factor authentication
- Session management
- User profile management
- Secure by default

## 📝 Common Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Check code quality
npm run clean        # Clear cache
npm run upgrade      # Run upgrade script
```

## 🔧 If Something Goes Wrong

```bash
# Clear everything and start fresh
npm run clean
rm -rf node_modules package-lock.json
npm install
npm run dev
```

## 📚 More Information

- `README_UPDATES.md` - What was updated
- `CLERK_MIGRATION.md` - Clerk migration guide
- `UPGRADE_GUIDE.md` - Detailed upgrade guide
- `MIGRATION_CHECKLIST.md` - Testing checklist

## 🎉 You're All Set!

The project now uses Clerk for authentication - no more JWT tokens or password management! Sign up at `/register` and start using the app.

