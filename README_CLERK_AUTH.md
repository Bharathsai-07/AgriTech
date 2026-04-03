# 🔐 Clerk Authentication - Quick Reference

## ⚡ Quick Setup (3 Minutes)

### 1. Get Clerk Keys (1 min)
1. Visit [clerk.com](https://clerk.com) → Sign up
2. Create application → Copy keys

### 2. Add to `.env` (1 min)
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here
```

### 3. Run (1 min)
```bash
npm install
npm run dev
```

Done! Visit http://localhost:3000 🎉

---

## 🔑 Where to Get Clerk Keys

1. **Sign up**: [https://clerk.com](https://clerk.com)
2. **Dashboard**: [https://dashboard.clerk.com](https://dashboard.clerk.com)
3. **API Keys** section → Copy both keys

---

## 📝 Complete `.env` Template

```env
# ===== REQUIRED =====

# MongoDB
MONGODB_URI=mongodb://localhost:27017/smart-agri-assistant

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here

# ===== OPTIONAL (with defaults) =====

# Clerk URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/register
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ===== OPTIONAL (for features) =====

# AI Chatbot
GROQ_API_KEY=gsk_your_key
# OR
OPENAI_API_KEY=sk_your_key

# Weather
OPENWEATHER_API_KEY=your_key

# Translation
GOOGLE_TRANSLATE_API_KEY=your_key
```

---

## 🎯 What Changed?

### Before (JWT/Firebase)
- Manual password hashing
- JWT token management
- Custom login/register routes
- Firebase configuration

### After (Clerk)
- Automatic password security
- Session management
- Pre-built UI components
- No Firebase needed

---

## 💻 Code Examples

### Get Current User
```typescript
import { useAuth } from '@/contexts/ClerkAuthContext'

function MyComponent() {
  const { user, isSignedIn } = useAuth()
  
  if (!isSignedIn) return <div>Please sign in</div>
  
  return <div>Welcome {user?.name}!</div>
}
```

### Logout Button
```typescript
import ClerkLogoutButton from '@/components/ClerkLogoutButton'

function Header() {
  return <ClerkLogoutButton />
}
```

### Protect API Route
```javascript
import { auth } from '@clerk/nextjs/server'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  // Your code here
}
```

---

## 🚨 Common Issues

### "Clerk keys not found"
→ Check `.env` file and restart server

### "User profile not found"
→ Sign out and sign in again (profile auto-creates)

### "Redirect loop"
→ Check Clerk dashboard paths match `.env`

---

## 📚 Full Documentation

- **Quick Start**: `QUICK_START.md`
- **Complete Setup**: `CLERK_SETUP_SUMMARY.md`
- **Migration Guide**: `CLERK_MIGRATION.md`
- **All Changes**: `FINAL_CHANGES_SUMMARY.md`

---

## ✨ Features You Get

- ✅ Email/password auth
- ✅ Social login (Google, GitHub, etc.)
- ✅ Multi-factor authentication
- ✅ Email verification
- ✅ Password reset
- ✅ User management dashboard
- ✅ Session management
- ✅ Analytics

---

## 🎉 That's It!

Just add your Clerk keys and you're ready to go!

**Need help?** Check `CLERK_SETUP_SUMMARY.md` for detailed instructions.
