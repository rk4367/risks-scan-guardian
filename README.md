# RiskScan Guardian

A comprehensive AI-powered privacy compliance and fraud detection platform that analyzes websites for privacy risks, legal compliance gaps, and potential fraud indicators. Get instant risk scores, detailed reports, and actionable remediation steps.

## 🎯 Project Overview

RiskScan Guardian is a full-stack web application that provides automated website analysis for:
- **Privacy Compliance**: GDPR, CCPA, cookie consent, privacy policies
- **Fraud Detection**: Scam identification, phishing indicators, suspicious domain analysis
- **Security Assessment**: HTTPS verification, contact information validation
- **Risk Scoring**: Transparent 0-100 scoring system with detailed breakdowns

The platform includes a web application, browser extension, and AI-powered backend analysis engine.

## ✨ Features

### Core Functionality
- **Real-Time Website Scanning**: Analyze any website URL instantly
- **AI-Powered Analysis**: Advanced NLP models detect compliance violations and fraud indicators
- **Comprehensive Risk Scoring**: 0-100 score with detailed breakdown by category
- **Fraud Detection**: Identifies potential scams, phishing attempts, and suspicious domains
- **Privacy Compliance**: Checks for GDPR, CCPA, privacy policies, and cookie consent
- **Detailed Reports**: Exportable PDF reports with actionable recommendations
- **Scan History**: Save and track all your scans in a personal dashboard
- **Comparison Tool**: Compare multiple websites side-by-side
- **AI Remediation Assistant**: Get personalized guidance on fixing compliance issues

### User Experience
- **Modern UI**: Smooth animations, dark mode support, responsive design
- **Browser Extension**: One-click scanning from any website
- **Dashboard Analytics**: Visual charts showing score trends and distributions
- **Real-Time Progress**: Live scanning progress with stage indicators
- **Export Capabilities**: PDF export for audit documentation

## 🏗️ Architecture

### System Architecture

```
┌─────────────────┐
│   Web Client    │  React + TypeScript + Vite
│  (Frontend)     │  Tailwind CSS + shadcn/ui
└────────┬────────┘
         │
         ├─────────────────┐
         │                 │
┌────────▼────────┐  ┌─────▼──────┐
│  Supabase      │  │  Browser   │
│  (Backend)     │  │ Extension  │
│                │  │            │
│  - Auth        │  │  Chrome    │
│  - Database    │  │  Extension │
│  - Functions   │  └────────────┘
└────────┬───────┘
         │
    ┌────▼─────┐
    │ Edge     │
    │ Functions│
    │          │
    │  - scan- │
    │    website│
    │  - privacy│
    │    assistant│
    └────┬─────┘
         │
    ┌────▼────────────┐
    │ External APIs   │
    │                 │
    │  - Firecrawl    │
    │  - AI Gateway   │
    │  (Gemini)       │
    └─────────────────┘
```

### Technology Stack

#### Frontend
- **Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite 5.4.19
- **Routing**: React Router DOM 6.30.1
- **State Management**: 
  - React Context API (Auth)
  - TanStack Query 5.83.0 (Server state)
- **UI Components**: 
  - Radix UI (Headless components)
  - shadcn/ui (Component library)
  - Tailwind CSS 3.4.17 (Styling)
- **Icons**: Lucide React 0.462.0
- **Charts**: Recharts 2.15.4
- **Forms**: React Hook Form 7.61.1 + Zod 3.25.76
- **PDF Export**: jsPDF 4.0.0
- **Theming**: next-themes 0.3.0
- **Notifications**: Sonner 1.7.4

#### Backend
- **Platform**: Supabase (PostgreSQL + Edge Functions)
- **Runtime**: Deno (Edge Functions)
- **Database**: PostgreSQL with Row Level Security (RLS)
- **Authentication**: Supabase Auth (Email/Password + Google OAuth)
- **Storage**: Supabase Storage (for user avatars)

#### External Services
- **Web Scraping**: Firecrawl API
- **AI Analysis**: Google Gemini 3 Flash (via AI Gateway)
- **Hosting**: Supabase (Database, Auth, Functions)

#### Browser Extension
- **Platform**: Chrome Extension Manifest V3
- **Language**: Vanilla JavaScript
- **Storage**: Chrome Storage API (local caching)

#### Development Tools
- **TypeScript**: 5.8.3
- **ESLint**: 9.32.0
- **PostCSS**: 8.5.6
- **Autoprefixer**: 10.4.21

## 📁 Project Structure

```
risk-scan-guardian/
├── src/                          # Frontend source code
│   ├── components/              # React components
│   │   ├── analyze/            # Scan analysis components
│   │   ├── auth/               # Authentication components
│   │   ├── dashboard/          # Dashboard widgets
│   │   ├── landing/            # Landing page sections
│   │   ├── layout/             # Layout components (Navbar, Footer)
│   │   ├── report/             # Report components
│   │   └── ui/                 # Reusable UI components (shadcn/ui)
│   ├── contexts/               # React contexts
│   │   └── AuthContext.tsx    # Authentication context
│   ├── hooks/                  # Custom React hooks
│   │   ├── use-mobile.tsx
│   │   ├── use-scroll-animation.tsx
│   │   └── use-toast.ts
│   ├── integrations/           # Third-party integrations
│   │   └── supabase/          # Supabase client & types
│   ├── lib/                    # Utility libraries
│   │   ├── api/               # API functions
│   │   │   └── scanner.ts    # Scan-related API calls
│   │   └── utils/            # Utility functions
│   │       ├── pdfExport.ts  # PDF generation
│   │       └── scoreCalculator.ts # Score calculation
│   ├── pages/                  # Page components
│   │   ├── Index.tsx         # Landing page
│   │   ├── Analyze.tsx       # Scan page
│   │   ├── Dashboard.tsx     # User dashboard
│   │   ├── Report.tsx        # Report view
│   │   ├── Compare.tsx       # Comparison tool
│   │   ├── Login.tsx         # Login page
│   │   ├── Signup.tsx        # Signup page
│   │   ├── Settings.tsx      # User settings
│   │   ├── Pricing.tsx       # Pricing page
│   │   ├── Docs.tsx          # Documentation
│   │   └── NotFound.tsx      # 404 page
│   ├── App.tsx                # Root component
│   ├── main.tsx               # Entry point
│   └── index.css              # Global styles
├── supabase/                   # Backend (Supabase)
│   ├── functions/             # Edge Functions
│   │   ├── scan-website/     # Main scanning function
│   │   └── privacy-assistant/ # AI assistant function
│   └── migrations/            # Database migrations
├── extension/                  # Browser extension
│   ├── popup.html            # Extension popup UI
│   ├── popup.js              # Extension logic
│   ├── popup.css             # Extension styles
│   ├── manifest.json         # Extension manifest
│   └── icons/                # Extension icons
├── public/                    # Static assets
├── index.html                 # HTML entry point
├── vite.config.ts            # Vite configuration
├── tailwind.config.ts        # Tailwind configuration
├── tsconfig.json             # TypeScript configuration
├── components.json            # shadcn/ui configuration
└── package.json              # Dependencies
```

## 🗄️ Database Schema

### Tables

#### `profiles`
User profile information linked to Supabase Auth.

```sql
- id (UUID, PK, FK → auth.users)
- email (TEXT)
- full_name (TEXT)
- avatar_url (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

**RLS Policies:**
- Users can view, update, and insert their own profile

#### `scans`
Stored scan results and history.

```sql
- id (UUID, PK)
- url (TEXT)
- title (TEXT)
- score (INTEGER)
- status (TEXT) -- 'safe', 'moderate', 'severe'
- summary (TEXT)
- data_types (JSONB)
- issues (JSONB)
- has_privacy_policy (BOOLEAN)
- has_cookie_consent (BOOLEAN)
- gdpr_compliant (BOOLEAN)
- ccpa_compliant (BOOLEAN)
- is_public (BOOLEAN)
- created_at (TIMESTAMP)
- user_id (UUID, FK → auth.users)
```

**RLS Policies:**
- Users can view their own scans
- Users can view public scans
- Users can insert their own scans
- Users can update/delete their own scans

### Functions & Triggers

- `handle_new_user()`: Automatically creates profile on user signup
- `update_updated_at_column()`: Auto-updates timestamps

## 🔌 API Endpoints

### Supabase Edge Functions

#### `scan-website`
Main scanning function that analyzes websites.

**Request:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "url": "https://example.com",
    "title": "Example Site",
    "score": 75,
    "status": "safe",
    "summary": "...",
    "issues": [...],
    "dataTypes": [...],
    "fraudRisk": {...},
    "scoreBreakdown": {...}
  }
}
```

**Process:**
1. Scrapes website using Firecrawl API
2. Sends content to AI (Gemini) for analysis
3. Calculates risk score using weighted algorithm
4. Returns comprehensive analysis

#### `privacy-assistant`
AI-powered remediation assistant.

**Request:**
```json
{
  "messages": [...],
  "scanContext": {...}
}
```

**Response:**
```json
{
  "response": "AI-generated remediation advice"
}
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18+ and npm/yarn
- Supabase account and project
- Firecrawl API key
- AI Gateway API key (for Gemini)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd risk-scan-guardian-main
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key

# Optional: Application URL (for extension)
VITE_APP_URL=http://localhost:8080
```

**Important:** The website uses these environment variables directly via Vite's `import.meta.env`. The extension requires a separate setup step (see Browser Extension Setup below).

### 4. Supabase Setup

#### 4.1 Install Supabase CLI

```bash
npm install -g supabase
```

#### 4.2 Link to Your Project

```bash
supabase link --project-ref your-project-ref
```

#### 4.3 Set Edge Function Secrets

```bash
supabase secrets set FIRECRAWL_API_KEY=your_firecrawl_key
supabase secrets set LOVABLE_API_KEY=your_ai_gateway_key
```

#### 4.4 Run Migrations

```bash
supabase db push
```

#### 4.5 Deploy Edge Functions

```bash
supabase functions deploy scan-website
supabase functions deploy privacy-assistant
```

### 5. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:8080`

### 6. Build for Production

```bash
npm run build
npm run preview
```

## 🌐 Browser Extension Setup

### Development

1. Navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `extension/` folder

### Configuration

**Automatic Setup (Recommended):**

After setting up your `.env` file, run the setup script to automatically configure the extension:

```bash
npm run setup:extension
```

This script copies your Supabase credentials from `.env` to `extension/config.js`.

**Manual Setup:**

If you prefer manual setup, edit `extension/config.js` directly:

```javascript
const SUPABASE_URL = 'your_supabase_url';
const SUPABASE_ANON_KEY = 'your_supabase_anon_key';
const APP_URL = 'http://localhost:8080';  // or your production URL
```

**Important:** The extension uses `extension/config.js` (not `.env`) because browser extensions cannot access environment variables directly. Always use the same Supabase credentials as your web application.

## 🔐 Authentication

The application uses Supabase Auth with:
- Email/Password authentication
- Google OAuth (optional)
- Row Level Security (RLS) for data protection
- Automatic profile creation on signup

## 📊 Scoring Algorithm

The risk score (0-100) is calculated using a transparent weighted system:

### Deductions
- **Critical** (-15 to -30 points): No privacy policy, potential scam, no HTTPS
- **High** (-10 to -15 points): No cookie consent, GDPR/CCPA non-compliance
- **Medium** (-5 to -8 points): Weak privacy policy, tracking detected
- **Low** (-2 to -3 points): Minor privacy gaps, analytics tracking

### Bonuses
- **Compliance** (+3 to +5 points): GDPR/CCPA compliant, comprehensive privacy policy
- **Security** (+3 points): HTTPS, contact information, established domain

Final score = 100 + deductions + bonuses (clamped to 0-100)

## 🎨 Styling & Theming

- **Design System**: Custom design tokens with CSS variables
- **Dark Mode**: Full dark mode support via `next-themes`
- **Animations**: Smooth transitions and micro-interactions
- **Responsive**: Mobile-first responsive design
- **Accessibility**: WCAG-compliant components from Radix UI

## 🧪 Development Workflow

### Code Structure
- **Components**: Modular, reusable React components
- **Type Safety**: Full TypeScript coverage
- **State Management**: Context API for auth, TanStack Query for server state
- **Error Handling**: Comprehensive error boundaries and user feedback

### Best Practices
- Component composition over inheritance
- Custom hooks for reusable logic
- Type-safe API calls
- Optimistic UI updates
- Loading and error states
- Clean, maintainable code with minimal unnecessary comments
- Consistent code formatting and structure

## 📦 Deployment

### Frontend
Deploy the built `dist/` folder to:
- Vercel
- Netlify
- Cloudflare Pages
- Any static hosting service

### Backend
Supabase handles:
- Database hosting
- Edge Functions deployment
- Authentication
- Storage

## 🔧 Configuration Files

- `vite.config.ts`: Vite build configuration
- `tailwind.config.ts`: Tailwind CSS customization
- `tsconfig.json`: TypeScript compiler options
- `components.json`: shadcn/ui component configuration
- `supabase/config.toml`: Supabase project configuration
- `extension/config.js`: Browser extension configuration (auto-populated via setup script)
- `.env`: Environment variables for the web application (not accessible to extension)

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions are welcome! Please ensure:
- Code follows TypeScript best practices
- Components are properly typed
- UI is responsive and accessible
- Tests are added for new features

## 🐛 Troubleshooting

### Common Issues

**"Failed to scan website"**
- Check Firecrawl API key is set correctly
- Verify AI Gateway API key is configured
- Check Supabase Edge Functions are deployed

**Authentication not working**
- Verify Supabase URL and keys in `.env`
- Check RLS policies are correctly set
- Ensure migrations have been run

**Extension not loading**
- Verify manifest.json is valid
- Check Chrome console for errors
- Ensure host permissions are set correctly
- Run `npm run setup:extension` to configure credentials
- Verify `extension/config.js` has correct values

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com)

---

Built with ❤️ using React, TypeScript, Supabase, and AI-powered analysis.

