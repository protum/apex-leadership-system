# BIIL Property Management System

**Business Initiatives International Ltd (BIIL)**
Property Management System based on Allan Mulally's "Working Together" Methodology

---

## Overview

This is a comprehensive property management system designed specifically for BIIL's rental property operations in Uganda. The system implements the **Working Together** management principles developed by Allan Mulally during his leadership at Ford Motor Company.

### Key Features

- **Property & Unit Management** - Track multiple properties and rental units
- **Tenant Management** - Manage tenant information, leases, and payments
- **Issue Tracking** - Color-coded issue management (Green/Yellow/Red)
- **BPR Sessions** - Business Plan Review meetings for weekly performance tracking
- **Financial Metrics** - Occupancy rates, rent collection, expenses
- **Working Together Dashboard** - Transparent, data-driven decision making

---

## Working Together Principles

The system is built around Allan Mulally's core management principles:

### Color-Coded Status System

- 🟢 **GREEN** - On track, meeting goals
- 🟡 **YELLOW** - Needs attention, requesting help
- 🔴 **RED** - Critical issue, immediate action required

### Core Values

1. **People first** - Love them up
2. **Everyone is included** - All stakeholders have visibility
3. **Clear performance goals** - Measurable metrics for success
4. **One plan** - Everyone knows the plan, status, and areas needing attention
5. **Facts and data** - Data-driven decision making
6. **Propose a plan** - Find a way forward, or the team will help
7. **Respect, listen, help, and appreciate each other**
8. **Emotional resilience** - Trust the process
9. **Have fun** - Enjoy the journey and each other!

---

## Technology Stack

### Backend
- **Node.js** with Express
- **SQLite** database (easily upgradable to PostgreSQL)
- **JWT** authentication
- **RESTful API** architecture

### Frontend
- **React 19** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Axios** for API calls
- **Lucide Icons** for UI elements

---

## Installation & Setup

### Prerequisites

- Node.js 18+ and npm
- Git

### Quick Start

1. **Clone the repository**
   ```bash
   cd apex-leadership-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env
   ```

4. **Start the application**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:5000
   - Frontend on http://localhost:3000

5. **Login**
   - Username: `admin`
   - Password: `admin123`

---

## Project Structure

```
apex-leadership-system/
├── server/                      # Backend API
│   ├── database/
│   │   └── db.js               # Database initialization & schema
│   ├── middleware/
│   │   └── auth.js             # JWT authentication
│   ├── routes/
│   │   ├── auth.js             # Authentication routes
│   │   ├── properties.js       # Property management
│   │   ├── tenants.js          # Tenant management
│   │   ├── issues.js           # Issue tracking
│   │   ├── bpr.js              # Business Plan Review
│   │   └── metrics.js          # Performance metrics
│   └── index.js                # Express server setup
├── biil-components/            # React components
│   ├── Login.tsx               # Authentication UI
│   ├── Navigation.tsx          # Sidebar navigation
│   ├── Dashboard.tsx           # Main dashboard
│   ├── Properties.tsx          # Property management
│   ├── Tenants.tsx             # Tenant management
│   ├── Issues.tsx              # Issue tracking
│   ├── BPR.tsx                 # BPR sessions
│   ├── Metrics.tsx             # Performance metrics
│   ├── Settings.tsx            # System settings
│   └── StatusBadge.tsx         # Color-coded status badges
├── utils/
│   └── api.ts                  # API client functions
├── App.tsx                     # Main React application
├── biil-types.ts               # TypeScript type definitions
└── database/                   # SQLite database (auto-created)
```

---

## Database Schema

### Core Tables

1. **users** - System users and staff
2. **properties** - Rental properties owned by BIIL
3. **units** - Individual rental units within properties
4. **tenants** - Tenant information and lease details
5. **issues** - Maintenance and operational issues
6. **bpr_sessions** - Business Plan Review sessions
7. **bpr_items** - Individual metrics tracked in BPR
8. **payments** - Rent payment records
9. **expenses** - Property-related expenses

---

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/register` - Register new user (admin only)
- `GET /api/auth/users` - List all users

### Properties
- `GET /api/properties` - List all properties
- `POST /api/properties` - Create property
- `GET /api/properties/:id` - Get property details
- `PUT /api/properties/:id` - Update property
- `DELETE /api/properties/:id` - Delete property
- `GET /api/properties/:id/units` - List units in property
- `POST /api/properties/:id/units` - Create unit

### Tenants
- `GET /api/tenants` - List all tenants
- `POST /api/tenants` - Create tenant
- `GET /api/tenants/:id` - Get tenant details
- `PUT /api/tenants/:id` - Update tenant
- `POST /api/tenants/:id/terminate` - Terminate lease
- `GET /api/tenants/:id/payments` - Tenant payment history
- `POST /api/tenants/:id/payments` - Record payment

### Issues
- `GET /api/issues` - List all issues (with filters)
- `POST /api/issues` - Create issue
- `GET /api/issues/:id` - Get issue details
- `PUT /api/issues/:id` - Update issue
- `POST /api/issues/:id/resolve` - Resolve issue
- `POST /api/issues/:id/escalate` - Escalate to red status

### BPR (Business Plan Review)
- `GET /api/bpr/sessions` - List BPR sessions
- `POST /api/bpr/sessions` - Create BPR session
- `GET /api/bpr/sessions/:id` - Get session with items
- `POST /api/bpr/sessions/:id/items` - Add metric to session
- `GET /api/bpr/dashboard/current` - Current week dashboard

### Metrics
- `GET /api/metrics/portfolio` - Overall portfolio metrics
- `GET /api/metrics/property/:id` - Property-specific metrics
- `GET /api/metrics/collection-rate` - Rent collection rate
- `GET /api/metrics/maintenance-costs` - Maintenance cost analysis
- `GET /api/metrics/tenant-status` - Tenant payment status

---

## Working Together in Practice

### Weekly BPR Meetings

1. **Schedule** - Every week, same day/time
2. **Participants** - Property managers, maintenance team, finance
3. **Review** - Color-coded status for each property and major metric
4. **Discussion** - Focus on yellow/red items, propose solutions
5. **Action Items** - Assign owners and deadlines
6. **Follow-up** - Track progress week-to-week

### Using the Color System

**For Properties:**
- Green: Occupancy >90%, rent collection current, no major issues
- Yellow: Occupancy 75-90%, or some late payments, or pending maintenance
- Red: Occupancy <75%, or significant payment defaults, or critical issues

**For Issues:**
- Green: Resolved
- Yellow: In progress, on track
- Red: Overdue, blocking, or critical

**For Financial Metrics:**
- Green: Meeting or exceeding targets
- Yellow: 5-10% below target
- Red: >10% below target or negative trend

---

## Customization for Uganda Context

### Currency
- All financial amounts displayed in **UGX (Uganda Shillings)**
- Number formatting uses locale-appropriate separators

### Property Types
- Apartments
- Houses
- Commercial units
- Mixed-use properties

### Payment Methods
- Mobile Money (MTN, Airtel)
- Bank Transfer
- Cash
- Cheque

### Common Maintenance Categories
- Plumbing
- Electrical
- Structural
- Painting
- Security
- Cleaning
- Generator/Solar

---

## Security

- JWT-based authentication
- Role-based access control (admin, manager, staff)
- Password hashing with bcrypt
- SQL injection protection
- CORS configuration
- Environment variable for secrets

---

## Future Enhancements

- [ ] SMS notifications for rent reminders (Uganda mobile integration)
- [ ] Mobile Money API integration
- [ ] WhatsApp integration for tenant communication
- [ ] Advanced analytics and charts
- [ ] Document management (lease agreements, receipts)
- [ ] Automated late payment reminders
- [ ] Property inspection checklists
- [ ] Vendor management
- [ ] Financial reporting and exports
- [ ] Multi-language support (English, Luganda)

---

## Support & Contributing

For issues, questions, or contributions:
- Contact: BIIL IT Department
- Email: admin@biil.co.ug

---

## License

Proprietary - Business Initiatives International Ltd (BIIL)

---

## Acknowledgments

Built with the **Working Together** principles by **Allan Mulally**

*"You can't manage a secret."* - Allan Mulally

The transparency and accountability principles that helped Ford recover from near-bankruptcy are now helping BIIL manage its property portfolio effectively in Uganda.

---

**Built for BIIL with ❤️ in Uganda**
