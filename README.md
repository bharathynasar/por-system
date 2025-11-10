# Purchase Order Request (POR) System

A modern, production-ready web application for managing purchase order requests with role-based access control, built with Next.js 14, PostgreSQL, and Prisma.

## 🚀 Live Demo

🎉 **Ready to deploy to Vercel!** See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

## ✨ Features

- **Role-Based Access Control (RBAC)**
  - Admin: Full system access
  - Approver: Can approve/reject purchase orders
  - Employee: Can create and submit purchase orders

- **Purchase Order Management**
  - Create, view, and submit PORs
  - Real-time status tracking (Draft, Submitted, Approved, Rejected, Fulfilled)
  - Hierarchical data structure (Company → Client → Product → Raw Material)

- **Modern UI/UX**
  - Responsive design (mobile-friendly with card views)
  - Beautiful gradient login page
  - Real-time statistics dashboard
  - Status-based filtering

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Server Components
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Cookie-based sessions
- **Deployment**: Vercel

## 📦 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 12+

### Installation

```bash
# Install dependencies
npm install

# Set up environment
DATABASE_URL="postgresql://user:password@localhost:5432/por_app"
SESSION_SECRET="your-secret-key"

# Run migrations and seed
npx prisma migrate dev
npx prisma db seed

# Start development
npm run dev
```

Visit `http://localhost:3000` and login with:
- **Admin**: username `admin`, password `admin123`
- **Approver**: username `approver`, password `approver123`
- **Employee**: username `employee`, password `employee123`

## 🚀 Deploy to Vercel

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for step-by-step instructions to deploy to Vercel.

**Required Environment Variables:**
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Random secret for sessions
- `NEXTAUTH_URL` - Your deployment URL

## 📧 Support

For questions or issues, please open an issue on GitHub.

---

**Built with ❤️ using Next.js 14**
