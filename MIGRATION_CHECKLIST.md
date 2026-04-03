# Migration Checklist

## Pre-Migration
- [ ] Backup your `.env` or `.env.local` file
- [ ] Commit all current changes to git
- [ ] Create a backup branch: `git checkout -b backup-before-upgrade`
- [ ] Document any custom modifications you've made

## Migration Steps

### 1. Update Dependencies
- [ ] Run the upgrade script: `npm run upgrade`
- [ ] Or manually: `rm -rf node_modules package-lock.json && npm install`
- [ ] Verify no peer dependency warnings

### 2. Configuration Updates
- [ ] Verify `tailwind.config.js` uses ES modules (export default)
- [ ] Verify `postcss.config.js` uses ES modules (export default)
- [ ] Check `next.config.js` removed `swcMinify` option
- [ ] Review `tsconfig.json` target is ES2020

### 3. Code Updates
- [ ] Remove any `node-fetch` imports (use native fetch)
- [ ] Update any deprecated React patterns
- [ ] Check for TypeScript errors: `npm run lint`

### 4. Environment Variables
Ensure these are set in `.env` or `.env.local`:
- [ ] `MONGODB_URI`
- [ ] `NEXTAUTH_SECRET`
- [ ] `NEXTAUTH_URL`
- [ ] `GROQ_API_KEY` (optional)
- [ ] `OPENAI_API_KEY` (optional)

### 5. Testing

#### Authentication
- [ ] User registration works
- [ ] User login works
- [ ] User logout works
- [ ] Protected routes redirect correctly
- [ ] JWT tokens are valid

#### Core Features
- [ ] Dashboard loads without errors
- [ ] Weather widget displays data
- [ ] News feed loads articles
- [ ] Government schemes page works
- [ ] Profile page loads and updates work

#### AI Features
- [ ] Chatbot responds correctly
- [ ] Disease detection uploads images
- [ ] Disease detection returns predictions
- [ ] Translations work for all languages
- [ ] TTS (Text-to-Speech) functions

#### Data Features
- [ ] Crop calendar displays
- [ ] Crop calendar CRUD operations work
- [ ] Bookmarks can be added/removed
- [ ] Notifications display correctly

#### UI/UX
- [ ] All pages render correctly
- [ ] Responsive design works on mobile
- [ ] Animations work smoothly
- [ ] Language switcher functions
- [ ] Theme colors display correctly

### 6. Performance Checks
- [ ] Build completes without errors: `npm run build`
- [ ] Build size is reasonable (check `.next` folder)
- [ ] Page load times are acceptable
- [ ] No console errors in browser
- [ ] No memory leaks

### 7. Database
- [ ] MongoDB connection works
- [ ] All models load correctly
- [ ] CRUD operations function
- [ ] Indexes are properly set
- [ ] Data migrations (if any) completed

### 8. API Routes
- [ ] `/api/auth/login` works
- [ ] `/api/auth/register` works
- [ ] `/api/chatbot` responds
- [ ] `/api/weather` returns data
- [ ] `/api/news` returns articles
- [ ] `/api/schemes` returns schemes
- [ ] `/api/disease-detection` works
- [ ] `/api/crop-calendar` CRUD works
- [ ] `/api/translate` functions
- [ ] `/api/tts` generates audio

### 9. Error Handling
- [ ] 404 pages display correctly
- [ ] 500 errors are caught
- [ ] API errors show user-friendly messages
- [ ] Network errors are handled
- [ ] Loading states display

### 10. Production Readiness
- [ ] Environment variables set for production
- [ ] Build optimization complete
- [ ] Security headers configured
- [ ] CORS settings correct
- [ ] Rate limiting (if applicable)
- [ ] Logging configured

## Post-Migration

### Immediate Actions
- [ ] Monitor application logs
- [ ] Check error tracking (if configured)
- [ ] Test critical user flows
- [ ] Verify database connections stable

### Within 24 Hours
- [ ] Monitor performance metrics
- [ ] Check for any user-reported issues
- [ ] Review server resource usage
- [ ] Verify all scheduled tasks running

### Within 1 Week
- [ ] Analyze bundle size improvements
- [ ] Review performance improvements
- [ ] Gather user feedback
- [ ] Document any issues encountered

## Rollback Plan

If critical issues occur:

1. **Immediate Rollback**
   ```bash
   git checkout backup-before-upgrade
   npm install
   npm run build
   ```

2. **Restore Database** (if needed)
   - Use your database backup
   - Verify data integrity

3. **Notify Users**
   - Inform about temporary issues
   - Provide timeline for resolution

## Common Issues & Solutions

### Issue: Build Fails
**Solution:**
```bash
npm run clean
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue: TypeScript Errors
**Solution:**
- Restart TypeScript server in IDE
- Check for type definition updates
- Review `tsconfig.json` settings

### Issue: Tailwind Not Working
**Solution:**
- Verify ES module syntax in config
- Clear cache: `npm run clean`
- Restart dev server

### Issue: React Hydration Errors
**Solution:**
- Check for client/server mismatches
- Verify `'use client'` directives
- Review dynamic imports

### Issue: API Routes Failing
**Solution:**
- Check environment variables
- Verify database connection
- Review API route syntax
- Check middleware configuration

## Support Resources

- [Next.js 15 Docs](https://nextjs.org/docs)
- [React 19 Docs](https://react.dev)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- Project UPGRADE_GUIDE.md
- GitHub Issues (if applicable)

## Notes

Add any project-specific notes here:
- 
- 
- 

---

**Migration Date:** _____________
**Performed By:** _____________
**Status:** [ ] Success [ ] Partial [ ] Failed
**Issues Encountered:** _____________
