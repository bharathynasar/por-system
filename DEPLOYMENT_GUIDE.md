# Vercel Deployment Guide

## Prerequisites

1. **GitHub Account** - Sign up at https://github.com
2. **Vercel Account** - Sign up at https://vercel.com (use your GitHub account)
3. **PostgreSQL Database** - You'll need a production database

## Step 1: Set up PostgreSQL Database

### Option A: Vercel Postgres (Recommended - Easiest)
1. Go to https://vercel.com/dashboard
2. Click "Storage" → "Create Database" → "Postgres"
3. Copy the DATABASE_URL connection string

### Option B: Free PostgreSQL Providers
- **Neon** (https://neon.tech) - Free tier, excellent for Next.js
- **Supabase** (https://supabase.com) - Free tier with good limits
- **ElephantSQL** (https://www.elephantsql.com) - Free tier available

## Step 2: Install Git and Push to GitHub

### Install Git
1. Download Git from: https://git-scm.com/download/win
2. Install with default settings
3. Restart your terminal/VS Code

### Create GitHub Repository
1. Go to https://github.com/new
2. Create a new repository named "por-system" (or any name)
3. **Do NOT** initialize with README

### Push Your Code
Open terminal in your project folder and run:

```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - POR System"

# Add GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/por-system.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Vercel

### Via Vercel Dashboard (Easiest)
1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Select your "por-system" repository
4. Configure project:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: ./
   - **Build Command**: `prisma generate && next build`
   - **Install Command**: `npm install`

### Add Environment Variables
In the Vercel project settings, add these environment variables:

1. `DATABASE_URL` - Your PostgreSQL connection string
   ```
   postgresql://user:password@host:5432/database?sslmode=require
   ```

2. `SESSION_SECRET` - Generate a random string
   ```
   Use this command to generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. `NEXTAUTH_URL` - Your Vercel app URL
   ```
   https://your-app-name.vercel.app
   ```

### Deploy
1. Click "Deploy"
2. Wait for build to complete (~2-3 minutes)

## Step 4: Set up Database Schema

After deployment, you need to set up the database:

### Option A: Via Vercel CLI (Recommended)
1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

3. Run database migration:
   ```bash
   vercel env pull .env.local
   npx prisma migrate deploy
   ```

4. Seed the database:
   ```bash
   npx prisma db seed
   ```

### Option B: Via Local Connection
1. Update your local `.env` file with production DATABASE_URL
2. Run migrations:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```
3. Change back to local DATABASE_URL

## Step 5: Verify Deployment

1. Open your Vercel URL: `https://your-app-name.vercel.app`
2. Test login with credentials:
   - **Admin**: username: `admin`, password: `admin123`
   - **Approver**: username: `approver`, password: `approver123`
   - **Employee**: username: `employee`, password: `employee123`

## Troubleshooting

### Build Errors
- Check Vercel build logs
- Ensure all dependencies are in `package.json`
- Verify DATABASE_URL is set correctly

### Database Connection Errors
- Ensure DATABASE_URL has `?sslmode=require` at the end
- Check if database accepts connections from external IPs
- Verify credentials are correct

### Session/Auth Errors
- Ensure SESSION_SECRET is set
- Verify NEXTAUTH_URL matches your deployment URL
- Clear browser cookies and try again

## Custom Domain (Optional)

1. Go to Vercel Project → Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update NEXTAUTH_URL to your custom domain

## Updating Your App

To deploy updates:
```bash
git add .
git commit -m "Your update message"
git push
```

Vercel will automatically rebuild and redeploy!

## Security Reminders

1. ✅ Change default user passwords in production
2. ✅ Use strong SESSION_SECRET
3. ✅ Enable SSL on database connection
4. ✅ Never commit `.env` files
5. ✅ Regularly update dependencies

## Support

- Vercel Docs: https://vercel.com/docs
- Prisma Docs: https://www.prisma.io/docs
- Next.js Docs: https://nextjs.org/docs

---

## Quick Deployment Checklist

- [ ] PostgreSQL database created
- [ ] Git installed
- [ ] Code pushed to GitHub
- [ ] Vercel account created
- [ ] Repository imported to Vercel
- [ ] Environment variables configured
- [ ] Database migrated
- [ ] Database seeded
- [ ] Test login successful
- [ ] All features working

Congratulations! Your POR System is now live! 🎉
