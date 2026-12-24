# Cloud-Based Personal Finance and Expense Analytics Platform

A local-first three-tier application built with React, Node.js/Express and MySQL. AWS deployment is intentionally not included in this delivery.

## Main features
- Email/password registration and login with JWT authentication.
- Multi-account balance tracking and transaction management.
- Search, type filtering, sorting and pagination for transactions.
- Monthly category budgets, savings goals and recurring commitments.
- Dashboard summaries and spending analytics.
- **Resource Conflict Detection and Automated Availability Management:** reserves recurring payments due in the next 30 days and planned expenses, accounts for monthly budget overruns, calculates available-to-spend funds and raises cashflow/budget/spending-frequency alerts.
- Responsive interface, validation, loading/empty/error states and confirmation dialogs.

## Requirements
Windows 10/11, Node.js 20+ (LTS recommended), npm, MySQL Server 8.x, VS Code. MySQL Workbench and Postman are optional.

## Quick start
1. Copy `backend/.env.example` to `backend/.env` and update the MySQL values and JWT secret.
2. In PowerShell: `cd backend`; `npm install`; `npm run db:init`; `npm run dev`.
3. In a second PowerShell: `cd frontend`; copy `.env.example` to `.env`; `npm install`; `npm run dev`.
4. Open http://localhost:5173.

See `documentation/LOCAL_SETUP_AND_EXECUTION_GUIDE.pdf` for detailed instructions and troubleshooting.

## Important accounting behaviour
Completed transactions adjust the selected account balance. Planned transactions do not change the balance and are included in the 30-day reservation calculation when they are expenses. Deleting a completed transaction reverses its balance effect. Editing completed transactions is deliberately blocked; add a correcting entry instead. This starter implementation does not connect to banks or import live account feeds.

## Database configuration
All local MySQL credentials are configured in exactly one file: `backend/.env`. Never commit this file. `backend/.env.example` is a safe template.

## Demo data (optional)
Set `SEED_DEMO=true` in `backend/.env` before running `npm run db:init`. Demo credentials: `demo@example.com` / `DemoPass123!`. Change/remove the demo account before any public deployment.

## Scope and validation
This is an approximately 70%-scope academic real-time application prototype: core end-to-end flows and resource conflict logic are implemented, but bank integrations, production-grade financial reconciliation, automated payment execution, multi-currency FX, formal audit trails, advanced role administration, automated test suites and cloud operations are not included. Verify all data and balances locally before demonstration.
