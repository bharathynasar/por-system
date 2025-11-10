# Quick Start Guide - Running the POR Application

## Prerequisites
- Node.js 18+ installed
- PostgreSQL 14+ installed and running
- Git (optional)

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm install
```

This will install all required packages including:
- Next.js, React, TypeScript
- Prisma ORM
- TanStack Query
- Zod validation
- Tailwind CSS
- Testing frameworks (Jest, Playwright)

### 2. Configure Environment Variables
The `.env` file should already exist with these settings:
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pordb"
SESSION_SECRET="your-super-secret-key-change-in-production"
NODE_ENV="development"
```

**Important:** If your PostgreSQL has different credentials, update the DATABASE_URL accordingly.

### 3. Setup Database
```bash
# Generate Prisma Client
npx prisma generate

# Create database tables
npx prisma db push

# Seed sample data
npx prisma db seed
```

This will create:
- 3 users (admin, approver, employee)
- 3 companies with products, clients, and raw materials
- Sample Purchase Order Requests with various statuses

### 4. Start Development Server
```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

---

## Test Credentials

### Admin User
- **Username:** `admin`
- **Password:** `admin123`
- **Permissions:** Full access - create, submit, approve, reject, fulfill PORs

### Approver User
- **Username:** `approver`
- **Password:** `approver123`
- **Permissions:** Can approve or reject submitted PORs

### Employee User
- **Username:** `employee`
- **Password:** `employee123`
- **Permissions:** Can create and submit PORs

---

## Testing the Complete Workflow

### Scenario 1: Employee Creates POR
1. Login with **employee/employee123**
2. Click "Create New POR" on dashboard
3. Select Company → Client and Products will populate
4. Select Product → Raw Materials will populate
5. Enter Quantity and Notes
6. Click "Create POR" → Redirects to POR detail page
7. Click "Submit for Approval" button

### Scenario 2: Approver Reviews POR
1. Logout (if logged in)
2. Login with **approver/approver123**
3. Dashboard shows "Pending Approvals" badge
4. Click "View PORs" → Filter by "Submitted"
5. Click on a submitted POR
6. Click "Approve" or "Reject" (with reason)

### Scenario 3: Admin Fulfills POR
1. Logout (if logged in)
2. Login with **admin/admin123**
3. Navigate to approved POR
4. Click "Mark as Fulfilled"
5. View audit trail showing complete history

---

## Application Features

### ✅ Implemented Pages
- **Login Page** (`/login`) - Authentication with dummy credentials
- **Dashboard** (`/dashboard`) - Role-based quick actions and stats
- **POR List** (`/por`) - Filterable list with pagination
- **Create POR** (`/por/new`) - Wizard with dependent dropdowns
- **POR Details** (`/por/[id]`) - Full details with workflow actions, comments, audit trail

### ✅ API Endpoints
- `POST /api/auth/login` - User authentication
- `POST /api/auth/logout` - Clear session
- `GET /api/me` - Current user session
- `GET /api/por` - List PORs with filters
- `POST /api/por` - Create new POR
- `GET /api/por/[id]` - Get POR details
- `POST /api/por/[id]/submit` - Submit for approval
- `POST /api/por/[id]/approve` - Approve POR
- `POST /api/por/[id]/reject` - Reject with reason
- `POST /api/por/[id]/fulfill` - Mark fulfilled
- `POST /api/por/[id]/comments` - Add comment
- `GET /api/companies` - List companies
- `GET /api/companies/[id]/clients` - Get clients by company
- `GET /api/companies/[id]/products` - Get products by company
- `GET /api/products/[id]/raw-materials` - Get raw materials by product

### 🔄 Workflow States
1. **Draft** → Employee creates POR
2. **Submitted** → Employee submits for approval
3. **Approved** → Approver/Admin approves
4. **Rejected** → Approver/Admin rejects (with reason)
5. **Fulfilled** → Admin marks as fulfilled

---

## Database Management

### View Data with Prisma Studio
```bash
npx prisma studio
```
Opens a visual database browser at http://localhost:5555

### Reset Database
```bash
npx prisma db push --force-reset
npx prisma db seed
```

---

## Troubleshooting

### Port Already in Use
If port 3000 is busy, specify a different port:
```bash
npm run dev -- -p 3001
```

### Database Connection Error
- Verify PostgreSQL is running
- Check DATABASE_URL in `.env` file
- Ensure database user has permissions

### Module Not Found Errors
```bash
rm -rf node_modules package-lock.json
npm install
```

### Prisma Client Not Generated
```bash
npx prisma generate
```

---

## Running Tests

### Unit Tests
```bash
npm test
```

### E2E Tests
```bash
# Start dev server first
npm run dev

# In another terminal
npm run test:e2e
```

---

## Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

---

## Docker Deployment (Optional)

```bash
# Build and start containers
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

---

## Next Steps for Production

1. **Replace Dummy Auth:**
   - Integrate Azure AD (structure already supports it)
   - Update `/pages/api/auth/login.ts`
   - Add Microsoft Graph SDK

2. **Implement File Uploads:**
   - Create `/pages/api/por/[id]/attachments.ts`
   - Add multipart form handling
   - Configure file storage (local or Azure Blob)

3. **Add Admin Master Data Pages:**
   - `/admin/companies` - CRUD for companies
   - `/admin/clients` - CRUD for clients
   - `/admin/products` - CRUD for products
   - `/admin/raw-materials` - CRUD for raw materials

4. **Security Enhancements:**
   - Change `SESSION_SECRET` to strong random value
   - Enable HTTPS
   - Add rate limiting
   - Implement CSRF protection

5. **Performance Optimization:**
   - Enable React Query caching
   - Add database indexes
   - Implement pagination for large lists

---

## Need Help?

- Check `README.md` for detailed documentation
- View API endpoints in `QUICKSTART.md`
- Examine database schema in `prisma/schema.prisma`
- Review validation rules in `lib/validations.ts`

**The application is now fully functional! Login and test the complete workflow.** 🚀
