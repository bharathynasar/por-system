# 🚀 Quick Start Guide

## Prerequisites Checklist
- [ ] Node.js 20.x installed (`node --version`)
- [ ] PostgreSQL 14+ installed and running
- [ ] Git installed (optional, for version control)

## Step-by-Step Setup (5 minutes)

### 1. Install Dependencies (2 minutes)
```powershell
cd "c:\Users\bharathynasar\Apps\Order Request WebApp"
npm install
```

**Expected output:** Package installation completes successfully

### 2. Setup Database (1 minute)

#### Option A: Create Database via psql
```powershell
psql -U postgres
```
```sql
CREATE DATABASE por_app;
\q
```

#### Option B: Create via PgAdmin
1. Open PgAdmin
2. Right-click Databases → Create → Database
3. Name: `por_app`
4. Click Save

### 3. Configure Environment (30 seconds)
The `.env` file is already created. Verify your database connection:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/por_app?schema=public
```

**Replace `YOUR_PASSWORD` with your PostgreSQL password**

### 4. Initialize Database (1 minute)
```powershell
npm run migrate
npm run seed
```

**Expected output:**
```
✔ Migrations applied successfully
✔ Users created
✔ Companies, clients, products, and raw materials created
✔ Created X sample PORs
🎉 Seed completed successfully!
```

### 5. Start Development Server (30 seconds)
```powershell
npm run dev
```

**Expected output:**
```
▲ Next.js 14.0.4
- Local:        http://localhost:3000
- Ready in X.Xs
```

### 6. Login and Test (30 seconds)
Open [http://localhost:3000](http://localhost:3000) in your browser.

**Test with these credentials:**
- **Admin**: `admin` / `admin123`
- **Approver**: `approver` / `approver123`
- **Employee**: `employee` / `employee123`

---

## 🎯 What to Try First

### As Employee
1. Click "Create New POR"
2. Select Company (dropdown populates)
3. Select Product (dependent on Company)
4. Select Raw Material (dependent on Product)
5. Select Client (dependent on Company)
6. Enter Quantity and UOM
7. Click "Create Draft"
8. Click "Submit for Approval"

### As Approver
1. Logout (top right)
2. Login as `approver` / `approver123`
3. Click "Pending Approvals"
4. Click on a submitted POR
5. Click "Approve" or "Reject"

### As Admin
1. Logout
2. Login as `admin` / `admin123`
3. View all PORs
4. Click on an approved POR
5. Click "Fulfill"
6. Check audit trail

---

## 🐛 Troubleshooting

### Database Connection Failed
```
Error: Can't reach database server at `localhost:5432`
```

**Solution:**
1. Check PostgreSQL is running:
   ```powershell
   # Windows
   Get-Service -Name postgresql*
   
   # If not running, start it
   Start-Service postgresql-x64-14
   ```

2. Verify connection string in `.env`

### Port 3000 Already in Use
```
Error: Port 3000 is already in use
```

**Solution:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process
taskkill /PID <PID> /F

# Or use different port
npm run dev -- -p 3001
```

### Prisma Client Not Generated
```
Error: @prisma/client did not initialize yet
```

**Solution:**
```powershell
npx prisma generate
npm run dev
```

### Migration Failed
```
Error: Migration failed to apply
```

**Solution:**
```powershell
# Reset database (CAUTION: Deletes all data)
npx prisma migrate reset

# Re-seed
npm run seed
```

---

## 📁 File Structure Overview

```
Order Request WebApp/
├── app/                    # Frontend pages (Next.js App Router)
│   ├── login/             # Login page
│   ├── dashboard/         # Dashboard
│   └── por/              # POR pages
├── pages/api/             # Backend API routes
│   ├── auth/             # Authentication
│   ├── por/              # POR CRUD
│   └── companies/        # Lookups
├── lib/                   # Shared utilities
│   ├── auth.ts           # Dummy credentials
│   ├── session.ts        # Session management
│   ├── rbac.ts           # Role-based access
│   └── validations.ts    # Zod schemas
├── prisma/               # Database
│   ├── schema.prisma     # Schema definition
│   └── seed.ts          # Sample data
└── .env                  # Configuration
```

---

## 🔐 Security Reminders

⚠️ **This is a PROTOTYPE with dummy authentication**

Before deploying to any environment:
1. Change `SESSION_SECRET` in `.env` to a long random string
2. Use HTTPS (cookies are marked Secure in production)
3. Consider adding rate limiting to `/api/auth/login`
4. Review the README.md for Azure AD migration path

---

## 📚 Next Steps

1. ✅ **Explore the UI** - Try all user roles
2. ✅ **Test the workflow** - Create → Submit → Approve → Fulfill
3. ✅ **Check API docs** - Visit `/api/docs` (once implemented)
4. ✅ **Run tests** - `npm test` and `npm run test:e2e`
5. ✅ **Read README.md** - Full documentation and Azure AD migration guide

---

## 🆘 Need Help?

### Common Questions

**Q: Can I add more users?**
A: Yes, edit `lib/auth.ts` to add users to the `USERS` object. For production, migrate to database-backed auth.

**Q: How do I add more companies/products?**
A: Use Prisma Studio (`npm run prisma:studio`) or create admin UI pages.

**Q: Can I use a different database?**
A: Yes, Prisma supports MySQL, SQLite, etc. Update `schema.prisma` provider and connection string.

**Q: How do I deploy this?**
A: See `Dockerfile` and `docker-compose.yml`. Also check Vercel/Railway/Render deployment options in README.

---

## ✨ Success!

You now have a fully functional Purchase Order Request system running locally!

**What you can do:**
- ✅ Create purchase orders with dependent dropdowns
- ✅ Submit orders for approval
- ✅ Approve/reject as an approver
- ✅ Fulfill orders as admin
- ✅ Track full audit trail
- ✅ Add comments and attachments
- ✅ Filter and search PORs

**Next milestone:** Migrate to Azure AD authentication (see README.md)
