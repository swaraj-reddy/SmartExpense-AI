# SmartExpense AI

> **AI-powered expense tracking, receipt intelligence, and financial insights.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_App-00C896?style=for-the-badge)](https://smart-expense-ai-alpha.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/swaraj-reddy/SmartExpense-AI)

[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)

SmartExpense AI is a privacy-first personal finance platform that combines multimodal AI receipt extraction with conversational financial intelligence.

Upload a receipt, let Gemini extract the transaction details, review the results, and then use your spending data to understand where your money goes.

## 🚀 Live Demo

### [Try SmartExpense AI →](https://smart-expense-ai-alpha.vercel.app/)

No account is required to explore the application. Select **Try Demo Mode** on the login screen.

---

## 📸 Application Preview

### Dashboard

![SmartExpense AI Dashboard](screenshots/dashboard.png)

Track monthly spending, budget progress, remaining budget, spending categories, and recent receipts.

### AI Receipt Scanner(you can edit details if Required)

![AI Receipt Scanner](screenshots/scanner.png)

Upload a receipt and Gemini extracts merchant information, dates, totals, tax, categories, payment methods, and individual items.

### AI Insights

![AI Insights](screenshots/insights.png)

Understand spending patterns through category breakdowns, transaction statistics, spending trends, and AI-generated insights.

### Financial AI Assistant(Not only the Insights but also give what ever in the world u Require)

![AI Financial Assistant](screenshots/ai-chat.png)

Ask natural-language questions about your spending and receive answers using your financial context.

### Receipt Review

![Receipt Review](screenshots/receipt-review.png)

Review and edit the information extracted from a receipt before saving it.

### Login & Guest Mode Mode

![Guest Mode](screenshots/guest-mode.png)

Explore the application without creating an account while keeping demo data isolated in the browser.

---

## ✨ Core Features

| Module | Functionality |
|---|---|
| 🏠 **Dashboard** | Monthly spending, budget progress, remaining budget, categories, and recent receipts |
| 🧾 **Receipt Scanner** | AI-powered receipt extraction with editable merchant, date, category, tax, payment method, and items |
| 📋 **Receipts Manager** | Search, filter, sort, view, edit, and delete receipts |
| 🔍 **Receipt Details** | Detailed line items, receipt metadata, image preview, and receipt-specific AI |
| 📊 **AI Insights** | Category breakdowns, spending trends, transaction statistics, and financial insights |
| 🤖 **Financial AI Assistant** | Context-aware conversational analysis of personal spending |
| 👤 **Profile & Settings** | Budget, currency, preferences, CSV export, and account settings |
| 🧪 **Guest Mode** | Full local demo experience without requiring signup |

---

## 🤖 AI Receipt Intelligence

SmartExpense AI uses Google's Gemini multimodal models to convert receipt images into structured financial information.

The scanner extracts:

- Merchant
- Receipt date
- Total amount
- Tax
- Currency
- Category
- Payment method
- Item names
- Quantities
- Unit prices
- Total prices
- AI-generated summary

The extracted information is shown in a review interface before being saved.

---

## 🧠 AI Pipeline

```mermaid
flowchart LR
    A[Receipt Image] --> B[Next.js Upload]
    B --> C[/api/analyze-receipt]
    C --> D[Google Gemini]
    D --> E[Structured JSON]
    E --> F[Review & Edit]
    F --> G{User Mode}
    G -->|Guest| H[Browser localStorage]
    G -->|Authenticated| I[Supabase]
    H --> J[Dashboard / Insights / AI]
    I --> J
```

---

## 💬 Conversational Financial AI

The `/chat` assistant uses financial context supplied by the application to answer questions such as:

- How much did I spend this month?
- Where am I spending the most?
- Which item cost the most?
- Show my grocery expenses.
- Am I within my budget?
- Which merchant did I spend the most with?
- Give me saving suggestions.

The assistant can work with receipt-level information, including individual line items.

A dedicated **Ask AI** panel is also available on individual receipt detail pages.

---

## 🔄 AI Model Fallback

The application supports a fallback chain across Gemini models:

1. `gemini-3.5-flash`
2. `gemini-flash-latest`
3. `gemini-3.1-flash-lite`

This provides additional resilience when a preferred model is unavailable.
## 🧪 Zero-Signup Guest Mode

Guest Mode allows users to experience the application without creating an account.

### Guest Mode provides

- Dashboard
- Receipt scanning
- Receipt management
- Receipt details
- AI Insights
- Financial AI Chat
- Receipt-specific Ask AI
- Profile settings
- Local CSV export

Guest information is stored locally under:

```text
smartExpense.guest.active
smartExpense.guest.profile
smartExpense.guest.receipts
smartExpense.guest.chat
```

Guest receipt images are processed temporarily and are not uploaded to Supabase Storage.

### Guest vs Authenticated

| Capability | Guest Mode | Authenticated |
|---|---:|---:|
| Account required | ❌ | ✅ |
| Receipt scanning | ✅ | ✅ |
| AI analysis | ✅ | ✅ |
| Dashboard | ✅ | ✅ |
| Insights | ✅ | ✅ |
| Financial AI | ✅ | ✅ |
| Receipt Ask AI | ✅ | ✅ |
| CSV export | ✅ | ✅ |
| Cloud database | ❌ | ✅ |
| Cloud storage | ❌ | ✅ |
| Realtime synchronization | ❌ | ✅ |

```mermaid
flowchart TB
    U[User] --> N[SmartExpense AI]

    N --> G[Guest Mode]
    N --> A[Authenticated Mode]

    G --> L[Browser localStorage]
    G --> AI[AI API Routes]

    A --> AUTH[Supabase Auth]
    AUTH --> DB[(PostgreSQL)]
    A --> STORAGE[Supabase Storage]
    A --> AI

    DB --> RLS[Row Level Security]
    AI --> GEMINI[Google Gemini]
```

---

## 📊 Financial Analytics

The application turns receipt data into useful financial information.

### Dashboard

- Monthly spending
- Monthly budget
- Remaining budget
- Budget utilization
- Category breakdown
- Recent receipts
- Spending trends

### Insights

- Total spending
- Number of transactions
- Average transaction
- Category distribution
- Daily spending trends
- Largest purchase
- Top spending category
- Top merchants
- AI-generated observations

---

## 📄 Data Export

SmartExpense AI supports local and cloud data export.

### Authenticated users

Receipt data is retrieved from Supabase and exported.

### Guest users

Receipt data is retrieved from browser storage and exported locally.

The exported data contains receipt information such as:

```text
receipt_id
merchant
date
category
payment_method
currency
total_amount
tax
ai_summary
```

---

## 🔐 Security & Privacy

Security is an important part of the application architecture.

### Server-side AI key protection

The Gemini API key is stored in:

```text
GOOGLE_AI_API_KEY
```

and consumed by server-side API routes rather than being exposed to the browser.

### Supabase Row Level Security

Authenticated financial records are protected through PostgreSQL Row Level Security.

### Guest isolation

Guest data is kept in browser storage and does not become part of authenticated Supabase records.

### Authentication

Authenticated sessions are managed using Supabase Auth and server-side session handling.

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Next.js 16 | Fullstack React framework |
| React 19 | UI |
| TypeScript | Application language |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Recharts | Data visualization |
| Lucide React | Icons |

### Backend & Data

| Technology | Purpose |
|---|---|
| Next.js Route Handlers | Backend API |
| Supabase Auth | Authentication |
| PostgreSQL | Database |
| Supabase Realtime | Live database updates |
| Supabase Storage | Receipt and avatar storage |
| Row Level Security | Database isolation |

### AI & Validation

| Technology | Purpose |
|---|---|
| Google Gemini | Multimodal receipt analysis and financial AI |
| Zod | Data validation |
| React Hook Form | Form handling |

---

## 🏗️ Application Architecture

```text
SmartExpense AI
│
├── Frontend
│   ├── Dashboard
│   ├── Receipt Scanner
│   ├── Receipts
│   ├── Insights
│   ├── AI Chat
│   └── Profile
│
├── AI Layer
│   ├── Receipt Analysis
│   ├── Structured Extraction
│   ├── Financial Context
│   └── Conversational AI
│
├── Guest Layer
│   ├── Local Profile
│   ├── Local Receipts
│   ├── Local Chat
│   └── Local CSV Export
│
└── Cloud Layer
    ├── Supabase Auth
    ├── PostgreSQL
    ├── Realtime
    └── Storage
```

---

## 📁 Project Structure

```text
src/
├── app/
│   ├── (app)/
│   │   ├── dashboard/
│   │   ├── receipts/
│   │   │   └── [id]/
│   │   ├── scan/
│   │   ├── insights/
│   │   ├── chat/
│   │   └── profile/
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   └── signup/
│   │
│   └── api/
│       ├── analyze-receipt/
│       └── chat/
│
├── components/
│   ├── auth/
│   ├── layout/
│   ├── animated-counter.tsx
│   ├── upload-zone.tsx
│   └── page-transition.tsx
│
├── lib/
│   ├── guest-store.ts
│   ├── supabase/
│   ├── utils.ts
│   └── constants.ts
│
└── middleware.ts

supabase/
└── migrations/

package.json
```
## ⚙️ Getting Started

### Prerequisites

Make sure you have:

- Node.js
- npm
- A Supabase project
- A Google AI Studio / Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/swaraj-reddy/SmartExpense-AI.git
cd SmartExpense-AI
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
GOOGLE_AI_API_KEY=your-gemini-api-key
```

Do not commit `.env.local`.

### 4. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🚀 Production Build

Run the TypeScript check:

```bash
npx tsc --noEmit
```

Build the application:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

---

## ☁️ Deployment

The application can be deployed using a Next.js-compatible hosting platform such as Vercel.

Configure the required environment variables in the deployment platform:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
GOOGLE_AI_API_KEY
```

The Gemini API key should remain a server-side environment variable.

---

## 🎯 Why SmartExpense AI?

Traditional expense trackers require users to manually enter every transaction.

SmartExpense AI changes that workflow:

```text
Receipt
   ↓
AI Extraction
   ↓
Structured Financial Data
   ↓
Dashboard + Analytics
   ↓
Conversational Financial Intelligence
```

Instead of simply recording expenses, the application helps users understand them.

---

## 💡 Key Engineering Highlights

### Multimodal AI Integration

Receipt images are processed using Gemini and converted into structured financial data.

### Context-Aware AI

The financial assistant receives relevant spending context instead of operating as a generic chatbot.

### Dual Data Architecture

The application supports both cloud-backed authenticated accounts and isolated local Guest Mode.

### Secure Backend

Sensitive AI credentials remain server-side while authenticated database operations are protected through Supabase security controls.

### Responsive UI

The interface uses responsive layouts, charts, animations, and reusable components across desktop and smaller screens.

---

## 🧪 Verification

The completed application was verified with:

```text
TypeScript compilation
Production build
Guest Mode
Receipt scanning
Receipt editing
Receipt deletion
Dashboard calculations
Insights
General AI Chat
Receipt-specific AI Chat
CSV export
Authentication
Authenticated Supabase operations
Responsive layouts
```

---

## 🔮 Future Improvements

Potential future improvements include:

- Advanced spending forecasting
- More financial planning tools
- Improved merchant intelligence
- Automated savings recommendations
- More detailed business expense analysis
- Additional export formats
- Expanded AI financial workflows

---

## 👨‍💻 Author

**Swaraj Reddy**

Computer Science Engineering Student
Hyderabad, India

- GitHub: [@swaraj-reddy](https://github.com/swaraj-reddy)
- Project: [SmartExpense-AI](https://github.com/swaraj-reddy/SmartExpense-AI)
- Live Demo: [SmartExpense AI](https://smart-expense-ai-alpha.vercel.app/)

---

## 📜 License

This project is available under the MIT License.

---

<p align="center">

**SmartExpense AI**

*Scan. Understand. Optimize.*

Built with Next.js, Supabase, and Google Gemini.

</p>
