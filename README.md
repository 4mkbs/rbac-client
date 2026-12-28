# RBAC Admin System - Frontend

A React-based frontend for the Role-Based Access Control Admin and Project Management System.

## Tech Stack

- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **State Management**: Redux Toolkit
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **UI Components**: Headless UI, Heroicons
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/              # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── Spinner.tsx
│   │   │   └── Textarea.tsx
│   │   └── layout/          # Layout components
│   │       ├── Layout.tsx
│   │       └── ProtectedRoute.tsx
│   ├── pages/               # Page components
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Users.tsx
│   │   └── Projects.tsx
│   ├── services/            # API services
│   │   ├── api.ts           # Axios instance with interceptors
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   └── projects.ts
│   ├── store/               # Redux store
│   │   ├── index.ts
│   │   ├── hooks.ts
│   │   └── slices/
│   │       ├── authSlice.ts
│   │       └── themeSlice.ts
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── App.tsx              # Main application
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## Getting Started

### Prerequisites

- Node.js v18+
- npm or yarn
- Backend server running on port 5000

### Installation

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Configure `.env`:

```env
VITE_API_URL=/api
```

4. Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Features

### Authentication

- **Login**: Email/password authentication
- **Register**: Invite-based registration (no self-signup)
- **Token Refresh**: Automatic, using an httpOnly cookie; the session is restored on page load
- **Logout**: Clears tokens and redirects to login

### Dashboard

- Overview statistics (users, projects, invites)
- Recent projects list
- Role-based content display

### User Management (Admin Only)

- View all users with pagination
- Search users by name/email
- Filter by role and status
- Change user roles
- Activate/deactivate users
- Create and manage invites
- Renew or cancel invites; each link is shown once

### Sessions

- See the devices signed in to your account
- End one session, or all others together

### Audit Log (Admin Only)

- Filter by person, action and date

### Project Management

- Create new projects (all users)
- View all projects with pagination
- Search and filter projects
- Edit projects (Manager and Admin)
- Soft delete projects (Admin only)
- Restore deleted projects (Admin only)
- View deleted projects toggle

### UI Features

- **Dark Mode**: Toggle between light and dark themes
- **Responsive**: Mobile-friendly design
- **Loading States**: Spinners and skeleton loading
- **Toast Notifications**: Success/error feedback
- **Form Validation**: Client-side validation

## Pages

### Login (`/login`)

- Email and password fields
- Validation feedback
- Link to register page

### Register (`/register`)

- Invite token validation
- Shows invite details (email, role)
- Name and password fields
- Automatic redirect after registration

### Dashboard (`/dashboard`)

- Stats cards (projects, users, invites)
- Recent projects
- Quick actions based on role

### Users (`/users`) - Admin Only

- Tabs: Users / Invites
- Search and filter
- User cards with edit modal
- Invite creation modal

### Projects (`/projects`)

- Project cards grid
- Create/Edit modal
- Status filtering
- Deleted projects toggle

## State Management

### Auth Slice

```typescript
{
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
}
```

### Theme Slice

```typescript
{
  isDark: boolean;
}
```

The theme persists to localStorage. The access token stays in memory only.

## API Integration

### Axios Interceptors

**Request Interceptor:**

- Adds Authorization header with access token

**Response Interceptor:**

- Handles 401 errors
- Attempts token refresh automatically
- Retries failed request with new token
- Logs out user if refresh fails

## Routing

| Path         | Component             | Access     |
| ------------ | --------------------- | ---------- |
| `/login`     | Login                 | Public     |
| `/register`  | Register              | Public     |
| `/dashboard` | Dashboard             | Protected  |
| `/users`     | Users                 | Admin Only |
| `/projects`  | Projects              | Protected  |
| `/`          | Redirect to Dashboard | -          |

## Components

### UI Components

| Component    | Description                       |
| ------------ | --------------------------------- |
| `Button`     | Customizable button with variants |
| `Input`      | Form input with label and error   |
| `Select`     | Dropdown select component         |
| `Modal`      | Dialog modal with overlay         |
| `Badge`      | Status/role badges                |
| `Pagination` | Page navigation                   |
| `Spinner`    | Loading indicator                 |
| `Textarea`   | Multi-line text input             |

### Layout Components

| Component        | Description                         |
| ---------------- | ----------------------------------- |
| `Layout`         | Main layout with sidebar and header |
| `ProtectedRoute` | Route guard for authentication      |

## Scripts

| Command           | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Start development server |
| `npm run build`   | Build for production     |
| `npm run preview` | Preview production build |
| `npm run lint`    | Run ESLint               |

## Environment Variables

| Variable       | Description     | Default        |
| -------------- | --------------- | -------------- |
| `VITE_API_URL` | Backend API URL | `/api` (proxy) |

## Styling

### Tailwind Configuration

- Custom primary color palette
- Dark mode support (class-based)
- Custom component classes in `index.css`

### Theme Toggle

- Stored in localStorage
- Applied via `dark` class on `<html>`
- Toggleable from header menu

## Test Credentials

| Role    | Email               | Password    |
| ------- | ------------------- | ----------- |
| Admin   | admin@example.com   | Admin@123   |
| Manager | manager@example.com | Manager@123 |
| Staff   | staff@example.com   | Staff@123   |

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Build

```bash
# Build for production
npm run build

# Preview build
npm run preview
```

Output is generated in the `dist/` folder.
