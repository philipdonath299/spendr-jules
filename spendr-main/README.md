# Spendr

Spendr is a personal finance management system built with Next.js and PostgreSQL. It is designed for multi-account tracking, automated transaction logging via REST API, and month-over-month budget continuity.

## Features

### Multi-Account Ledger
Track balances across various accounts such as checking, savings, and investment accounts. The system calculates real-time liquidity by aggregating initial balances with historical transaction data.

### Automated Budget Continuity
Establish monthly spending and savings targets. Budget goals automatically persist across months until manually adjusted, providing a seamless transition between financial periods.

### Transaction Engine
- **Recurring Transactions**: Support for monthly, weekly, and yearly recurring entries.
- **Future-Dated Entries**: Transactions scheduled for future dates are excluded from current liquidity calculations until the specified date is reached.
- **Internal Transfers**: Execute capital movement between internal accounts without inflating income or expense metrics.

### Mobile and Automation Support
- **iOS Shortcut Integration**: Log transactions instantly via Apple Pay triggers using a secure REST API.
- **Pull-to-Refresh**: Native-like data synchronization for mobile web users.

---

## Technical Overview

### Stack
- **Framework**: Next.js 15 (App Router)
- **Database**: Neon Serverless PostgreSQL
- **Styling**: Tailwind CSS
- **Data Visualization**: Recharts

### API Documentation

#### POST `/api/v1/transactions`
Log a new financial movement.
```json
{
  "amount": number,
  "description": "string",
  "date": "YYYY-MM-DD",
  "flowType": "income" | "expense",
  "category": "string",
  "account_name": "string",
  "frequency": "one-time" | "monthly" | "weekly"
}
```

#### POST `/api/v1/transfers`
Move funds between two internal accounts.
```json
{
  "fromAccount": "string",
  "toAccount": "string",
  "amount": number,
  "date": "YYYY-MM-DD"
}
```

---

## Configuration

### Environment Variables
Create a `.env.local` file with the following parameters:

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string. |
| `API_SECRET_KEY` | Authentication key for API access. |

### Database Initialization
Apply the schema provided in `schema.sql` to initialize the PostgreSQL environment.

---

## Deployment
This application is optimized for deployment on the Vercel platform.

1. Connect your repository to Vercel.
2. Configure the environment variables in the Vercel dashboard.
3. The build process will automatically handle database connections and static asset generation.
