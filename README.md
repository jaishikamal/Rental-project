# Rental Property Management System — Frontend

A comprehensive property management dashboard built with **React 19**, **Vite 8**, and **Tailwind CSS v4**.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Bundler | Vite 8 |
| Routing | React Router DOM v7 |
| State | Zustand 5 |
| Data Fetching | TanStack Query v5 |
| UI Components | shadcn/ui (canary) |
| Styling | Tailwind CSS v4 |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| HTTP Client | Axios |
| Date Utilities | date-fns v4 |
| Notifications | react-hot-toast |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Laravel backend running at `http://localhost:8089/api`

### Installation

```bash
# Clone the repository
git clone <repo-url> rental-pms-frontend
cd rental-pms-frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:8089/api
VITE_APP_NAME=Rental PMS
```

### Development

```bash
npm run dev
```

The application runs on `http://localhost:5173` by default.

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── api/                  # Axios API functions (18 files)
│   ├── authApi.js
│   ├── usersApi.js
│   ├── propertiesApi.js
│   ├── unitsApi.js
│   ├── tenantsApi.js
│   ├── leasesApi.js
│   ├── paymentsApi.js
│   ├── maintenanceApi.js
│   ├── documentsApi.js
│   ├── notificationsApi.js
│   ├── dashboardApi.js
│   ├── reportsApi.js
│   ├── settingsApi.js
│   ├── searchApi.js
│   ├── exportsApi.js
│   └── ...
├── components/
│   ├── charts/           # Recharts chart components
│   ├── common/           # Shared UI (StatCard, DataTable, FilterBar, etc.)
│   ├── layout/           # AppLayout, Sidebar, Header, ProtectedRoute
│   ├── ui/               # shadcn/ui primitives
│   └── ErrorBoundary.jsx
├── config/
│   ├── axios.js          # Axios instance with interceptors
│   ├── permissions.js    # Permission & role constants
│   ├── queryClient.js    # TanStack Query client
│   └── routes.js         # Route path constants
├── hooks/                # Custom React hooks (21 files)
│   ├── useAuth.js
│   ├── useUsers.js
│   ├── useProperties.js
│   ├── useReports.js
│   ├── useSettings.js
│   ├── useSearch.js
│   ├── useExports.js
│   ├── usePageTitle.js
│   └── ...
├── lib/
│   └── utils.js          # cn() helper
├── pages/
│   ├── auth/             # Login, Register
│   ├── dashboard/        # Admin, Landlord, Tenant, Maintenance dashboards
│   ├── documents/        # DocumentList
│   ├── errors/           # NotFound, Unauthorized, ServerError
│   ├── leases/           # LeaseList, LeaseForm, LeaseDetail
│   ├── maintenance/      # MaintenanceList, MaintenanceForm, MaintenanceDetail
│   ├── notifications/    # NotificationList
│   ├── payments/         # PaymentList, PaymentForm, PaymentDetail
│   ├── portal/
│   │   ├── landlord/     # 7 landlord portal pages
│   │   └── tenant/       # 7 tenant portal pages
│   ├── properties/       # PropertyList, PropertyForm, PropertyDetail, PropertyUnits
│   ├── reports/          # ReportsDashboard, Occupancy, Revenue, Collection, Maintenance, Tenant
│   ├── search/           # SearchResults
│   ├── settings/         # SystemSettings, UserSettings
│   ├── tenants/          # TenantList, TenantForm, TenantDetail
│   ├── units/            # UnitAvailable, UnitDetail, UnitForm
│   └── users/            # UserList, UserForm, UserDetail
├── store/                # Zustand stores
│   ├── authStore.js
│   ├── uiStore.js
│   └── notificationStore.js
├── utils/
│   ├── constants.js      # Option arrays & enums
│   └── formatters.js     # Currency, date, status formatters
├── App.jsx               # Router configuration
└── main.jsx              # Entry point
```

## Roles & Access

| Role | Dashboard | Access |
|---|---|---|
| Super Admin | Admin Dashboard | Full access to all modules |
| Admin | Admin Dashboard | Full access to all modules |
| Property Manager | Admin Dashboard | Properties, units, tenants, leases, payments, maintenance, documents |
| Landlord | Landlord Dashboard + Portal | Own properties, tenants, revenue, reports |
| Tenant | Tenant Dashboard + Portal | Own lease, payments, maintenance requests, documents |
| Maintenance Staff | Maintenance Dashboard | Assigned maintenance requests |

## Key Features

- **Multi-role authentication** with permission-based route protection
- **Property management** — CRUD for properties and units with image galleries
- **Tenant management** — Tenant profiles, ID verification, lease assignment
- **Lease management** — Create, renew, terminate leases with document tracking
- **Payment tracking** — Record payments, verify, export receipts
- **Maintenance requests** — Submit, assign, track, and resolve
- **Document management** — Upload and organize documents per entity
- **Reports** — Occupancy, revenue, collection, maintenance, and tenant analytics
- **Dashboards** — Role-specific dashboards with charts and stats
- **Portal views** — Self-service portals for tenants and landlords
- **Global search** — Search across properties, tenants, leases, and payments
- **Export** — PDF, Excel, and CSV export for reports
- **Responsive** — Mobile-friendly layout with collapsible sidebar

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

---

## Server Deployment (Docker + GHCR)

The frontend is deployed **as part of the backend's Docker stack**. There is no separate server setup for the frontend. **No source code is needed on the server.**

### How It Works

1. **Backend CI/CD** (`.github/workflows/deploy-docker.yml`) checks out this frontend repo
2. Builds a Docker image from this repo's `Dockerfile`
3. Pushes it to **GitHub Container Registry** as `ghcr.io/YOUR_USERNAME/rental-pms/frontend:latest`
4. SSHs into the server and runs `docker compose pull` — the server pulls the pre-built image
5. Host Nginx reverse proxies `yourdomain.com` → `localhost:3000`

### What You Need to Do

**All server setup is in the backend README.** In summary:

- The server only has `docker-compose.prod.yml` + `.env` — no source code, no git clone
- The backend's CI/CD builds and pushes both the API and frontend images to GHCR
- Every `git push` to `main` on the backend repo triggers an auto-deploy

> **No need to clone this frontend repo on the server.** The Docker image is built by GitHub Actions and pulled automatically.

### CI/CD Secrets (Backend Repo)

All deployment secrets/variables are configured on the **backend repo**:

| Type | Name | Value |
|---|---|---|
| **Secret** | `SSH_PRIVATE_KEY` | Deploy SSH private key |
| **Secret** | `SERVER_HOST` | Your server IP |
| **Secret** | `SERVER_USER` | `deploy` |
| **Secret** | `GHCR_PAT` | GitHub PAT with `write:packages` scope |
| **Variable** | `API_DOMAIN` | `api.yourdomain.com` |

### Files Summary

| File | Purpose |
|---|---|
| `Dockerfile` | Builds the frontend container (Node 22 build → Nginx 1.27) |
| `docker/nginx/default.conf` | Nginx config inside the container (SPA routing, port 3000) |
| `.env.example` | Local dev env (`cp .env.example .env`) |
| `.env.production.example` | Reference for production env vars (CI creates this automatically) |

---

## License

Private — All rights reserved.
