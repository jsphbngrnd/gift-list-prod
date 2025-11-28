# Deployment Guide

## 🚀 Quick Deploy with Vercel (Recommended)

Vercel is the easiest way to deploy Next.js apps. It's made by the creators of Next.js.

### Steps:

1. **Push your code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/gift-list.git
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with your GitHub account
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Next.js settings
   - Click "Deploy"

3. **Your app will be live!**
   - Vercel provides a URL like: `your-app.vercel.app`
   - You can add a custom domain later

### Environment Variables (if needed)
If you add any environment variables later, add them in:
- Vercel Dashboard → Your Project → Settings → Environment Variables

---

## 📋 Other Deployment Options

### Netlify
1. Push code to GitHub
2. Go to [netlify.com](https://netlify.com)
3. "Add new site" → "Import from Git"
4. Select your repository
5. Build command: `npm run build`
6. Publish directory: `.next`

### Railway
1. Push code to GitHub
2. Go to [railway.app](https://railway.app)
3. "New Project" → "Deploy from GitHub"
4. Select your repository
5. Railway auto-detects Next.js

### Self-Hosted (VPS)
1. Build: `npm run build`
2. Start: `npm start`
3. Use PM2 or similar for process management
4. Set up Nginx as reverse proxy

---

## ⚠️ Important Considerations

### Current Limitations:
Your app currently uses **localStorage** for data storage, which means:
- ❌ Data is stored in the user's browser only
- ❌ Data doesn't persist across devices
- ❌ Data is lost if user clears browser data
- ❌ Not suitable for production with multiple users

### For Production, You Should:
1. **Add a Database**
   - PostgreSQL (recommended)
   - MongoDB
   - Supabase (free tier available)
   - Firebase

2. **Move Authentication to Server-Side**
   - Use NextAuth.js or similar
   - Store user sessions properly
   - Hash passwords server-side

3. **API Routes**
   - Create API routes for all data operations
   - Replace localStorage calls with API calls

### Quick Database Setup Options:

**Option 1: Supabase (Easiest)**
- Free tier available
- PostgreSQL database
- Built-in auth
- Easy to integrate

**Option 2: MongoDB Atlas**
- Free tier available
- NoSQL database
- Easy setup

**Option 3: Vercel Postgres**
- Integrated with Vercel
- Easy to set up
- Pay-as-you-go

---

## 🔧 Pre-Deployment Checklist

- [ ] Test the build locally: `npm run build`
- [ ] Check for any hardcoded localhost URLs
- [ ] Update any API endpoints if needed
- [ ] Test authentication flow
- [ ] Test gift list functionality
- [ ] Check responsive design on mobile
- [ ] Verify favicon appears correctly

---

## 📝 Build Commands

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Test production build locally
npm start
```

---

## 🌐 Custom Domain

After deploying:
1. Go to your deployment platform's settings
2. Add your custom domain
3. Update DNS records as instructed
4. SSL certificate is usually auto-provisioned

---

## 🆘 Troubleshooting

**Build fails?**
- Check for TypeScript errors: `npm run lint`
- Ensure all dependencies are in `package.json`
- Check Node.js version (should be 18+)

**App works locally but not deployed?**
- Check environment variables
- Verify API routes are working
- Check browser console for errors
- Review deployment logs

**Data not persisting?**
- Remember: localStorage only works in browser
- You'll need a database for production use

---

## 💡 Next Steps for Production

1. Set up a database
2. Create API routes for data operations
3. Implement proper authentication
4. Add error tracking (Sentry, etc.)
5. Set up analytics
6. Add email notifications
7. Implement rate limiting
8. Add backup/restore functionality

