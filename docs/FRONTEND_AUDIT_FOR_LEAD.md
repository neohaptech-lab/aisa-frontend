# AISA Frontend Completeness Audit (for Team Lead)

Audit scope: read-only inspection of `src/App.tsx`, `src/components/`, `src/pages/`, `src/api/`, and `docs/contracts/*.md`.

---

## A. Completed Modules & Frontend Routes

### 1. Auth, Setup & Shell
- **Auth & First-Run Setup**: `/login`, `/setup`, `/account/password`
  - Pages: `src/pages/auth/LoginPage.tsx`, `src/pages/auth/SetupPage.tsx`, `src/pages/account/ChangePasswordPage.tsx`
  - API: `src/api/auth.ts`, `src/api/setup.ts`
  - Guard: `src/components/ProtectedRoute.tsx` (redirects to `/login` when no token; `401` interceptor in `src/api/client.ts` clears token and redirects to `/login`).
- **Layout Shell & Role-Based Menu**: `src/components/AppShell.tsx`
  - Sidebar navigation, header user dropdown (`/account/password`), logout button, and Administrator-only `Settings` group (`user?.role === 'administrator'`).
- **Dashboard**: `/dashboard` (also `/` -> `/dashboard`, `*` -> `/dashboard`)
  - Pages: `src/pages/dashboard/DashboardPage.tsx`
  - API: `src/api/dashboard.ts`

### 2. Masters: Parties & Items
- **Parties**: `/parties`
  - Pages: `src/pages/parties/PartiesPage.tsx`, `PartyFormDrawer.tsx`
  - API: `src/api/parties.ts` (list, get, create, update, activate/deactivate, duplicate check, balances, outstanding).
- **Items & Catalog**: `/items`, `/items/sets`, `/items/categories`, `/items/units`, `/items/import`
  - Pages: `src/pages/items/ItemsLayout.tsx`, `ItemsPage.tsx`, `ItemFormDrawer.tsx`, `ItemPriceHistoryDrawer.tsx`, `ItemSetsPage.tsx`, `ItemSetFormDrawer.tsx`, `CategoriesPage.tsx`, `CategoryFormDrawer.tsx`, `UnitsPage.tsx`, `UnitFormDrawer.tsx`, `ItemsImportPage.tsx`
  - API: `src/api/items.ts`, `src/api/itemSets.ts`, `src/api/categories.ts`, `src/api/units.ts`

### 3. Inventory & Stock
- **Stock**: `/stock`, `/stock/adjustments`, `/stock/counts`, `/stock/opening`, `/stock/ledger/:itemId`
  - Pages: `src/pages/stock/StockLayout.tsx`, `StockPage.tsx` (All items & Low stock tabs), `StockAdjustmentsPage.tsx`, `AdjustmentFormDrawer.tsx`, `AdjustmentDetailDrawer.tsx`, `CancelAdjustmentModal.tsx`, `StockCountsPage.tsx`, `StockCountFormDrawer.tsx`, `StockCountDetailDrawer.tsx`, `OpeningStockPage.tsx`, `StockLedgerPage.tsx`
  - API: `src/api/stock.ts`, `src/api/stockAdjustments.ts`, `src/api/stockCounts.ts`, `src/api/openingStock.ts`, `src/api/stockLedger.ts`

### 4. Purchases & Sales
- **Purchases & Returns**: `/purchases`, `/purchases/new`, `/purchases/returns`
  - Pages: `src/pages/purchases/PurchasesLayout.tsx`, `PurchasesPage.tsx`, `PurchaseNewPage.tsx`, `PurchaseDetailDrawer.tsx`, `CancelPurchaseModal.tsx`, `PurchaseReturnsPage.tsx`, `PurchaseReturnFormDrawer.tsx`, `PurchaseReturnDetailDrawer.tsx`, `CancelPurchaseReturnModal.tsx`
  - API: `src/api/purchases.ts` (`/purchases/calculate`, `/purchases/{id}/returnable`), `src/api/purchaseReturns.ts`
- **Sales & Returns**: `/sales`, `/sales/new`, `/sales/returns`
  - Pages: `src/pages/sales/SalesLayout.tsx`, `SalesPage.tsx`, `SaleNewPage.tsx`, `SaleDetailDrawer.tsx`, `CancelSaleModal.tsx`, `SaleReturnsPage.tsx`, `SaleReturnFormDrawer.tsx`, `SaleReturnDetailDrawer.tsx`, `CancelSaleReturnModal.tsx`
  - API: `src/api/sales.ts` (`/sales/calculate`, `confirm_warnings`, `/sales/{id}/returnable`), `src/api/saleReturns.ts`

### 5. Cash & Bank
- **Cash & Bank**: `/cash-and-bank`, `/cash-and-bank/transfers`, `/cash-and-bank/advances`, `/cash-and-bank/receipts`, `/cash-and-bank/payments`, `/cash-and-bank/set-off`
  - Alias redirects in `App.tsx`: `/cash/receipts`, `/receipts`, `/cash/payments`, `/payments`, `/cash/set-off`, `/set-offs`
  - Pages: `src/pages/cash/CashLayout.tsx`, `CashAccountsPage.tsx`, `CashAccountFormDrawer.tsx`, `CashTransfersPage.tsx`, `TransferFormDrawer.tsx`, `CancelTransferModal.tsx`, `AdvancesPage.tsx`, `AdvanceFormDrawer.tsx`, `AdvanceRefundDrawer.tsx`, `ReceiptsPage.tsx`, `ReceiptFormDrawer.tsx`, `ReceiptDetailDrawer.tsx`, `CancelReceiptModal.tsx`, `PaymentsPage.tsx`, `PaymentFormDrawer.tsx`, `PaymentDetailDrawer.tsx`, `CancelPaymentModal.tsx`, `SetOffsPage.tsx`, `SetOffFormDrawer.tsx`, `SetOffDetailDrawer.tsx`, `CancelSetOffModal.tsx`
  - API: `src/api/cash.ts`, `src/api/cashTransfers.ts`, `src/api/advances.ts`, `src/api/receipts.ts`, `src/api/payments.ts`, `src/api/setoffs.ts`

### 6. Partners, Loans & Income/Expenses
- **Partners**: `/partners`
  - Pages: `src/pages/partners/PartnersPage.tsx`, `PartnersTab.tsx`, `PartnerFormDrawer.tsx`, `RatiosTab.tsx`, `RatioFormDrawer.tsx`, `TransactionsTab.tsx`, `TransactionFormDrawer.tsx`, `CancelPartnerTransactionModal.tsx`
  - API: `src/api/partners.ts`, `src/api/partnerTransactions.ts`
- **Loans**: `/loans`
  - Pages: `src/pages/loans/LoansPage.tsx` (Loans given & Loans taken tabs), `LoanFormDrawer.tsx`, `LoanRepaymentDrawer.tsx`, `LoanDetailDrawer.tsx`, `WriteOffLoanModal.tsx`, `CancelLoanModal.tsx`
  - API: `src/api/loans.ts`
- **Income & Expenses**: `/income-and-expenses`, `/income-and-expenses/other-income`
  - Pages: `src/pages/incomeExpenses/IncomeExpensesLayout.tsx`, `ExpensesPage.tsx`, `ExpenseFormDrawer.tsx`, `ExpenseDetailDrawer.tsx`, `CancelExpenseModal.tsx`, `IncomesPage.tsx`, `IncomeFormDrawer.tsx`, `IncomeDetailDrawer.tsx`, `CancelIncomeModal.tsx`
  - API: `src/api/expenses.ts`, `src/api/incomes.ts`

### 7. Accounting
- **Chart of Accounts, Opening Balances, Journals, Commission, Donations**:
  - Routes: `/accounting/accounts`, `/accounting/opening-balances`, `/accounting/journals`, `/accounting/journals/new`, `/accounting/commission`, `/accounting/donations` (with alias redirects for `/accounting`, `/accounts`, `/chart-of-accounts`, `/opening-balances`, `/journals`, `/journals/new`, `/commission`, `/commissions`, `/donations`)
  - Pages: `src/pages/accounting/ChartOfAccountsPage.tsx`, `AccountFormDrawer.tsx`, `OpeningBalancesPage.tsx`, `JournalsPage.tsx`, `JournalNewPage.tsx`, `JournalDetailDrawer.tsx`, `ReverseJournalModal.tsx`, `CommissionPage.tsx`, `SalespersonsTab.tsx`, `SalespersonFormDrawer.tsx`, `CommissionStatementTab.tsx`, `DonationsPage.tsx`, `DonationsTab.tsx`, `DonationFormDrawer.tsx`, `DonationDetailDrawer.tsx`, `CancelDonationModal.tsx`, `DonationRuleTab.tsx`
  - API: `src/api/accounts.ts`, `src/api/openingBalances.ts`, `src/api/journals.ts`, `src/api/commissions.ts`, `src/api/donations.ts`

### 8. Reports & Administration
- **Reports**: `/reports`, `/reports/:reportName`
  - Pages: `src/pages/reports/ReportsPage.tsx`, `ReportViewPage.tsx`, `ReportPage.tsx`, `ReportDataView.tsx`, `reportCatalog.ts`
  - API: `src/api/reports.ts` (`GET /reports`, `GET /reports/{name}` for JSON and `pdf`/`xlsx` blob export).
- **Settings & Users**: `/settings`, `/settings/users`
  - Pages: `src/pages/settings/SettingsPage.tsx`, `CompanyProfileTab.tsx`, `FiscalYearTab.tsx`, `FiscalYearFormDrawer.tsx`, `DefaultAccountsTab.tsx`, `BusinessSettingsTab.tsx`, `src/pages/users/UsersPage.tsx`, `UserFormDrawer.tsx`, `ResetPasswordModal.tsx`
  - API: `src/api/settings.ts`, `src/api/fiscalYears.ts`, `src/api/users.ts`
- **Period Closing**: `/closing`
  - Pages: `src/pages/closing/ClosingPage.tsx`, `CloseMonthModal.tsx`, `ReopenMonthModal.tsx`, `AnnualClosingTab.tsx`
  - API: `src/api/closing.ts`
- **Audit Trail**: `/audit`
  - Pages: `src/pages/audit/AuditPage.tsx`, `AuditDetailDrawer.tsx`
  - API: `src/api/auditLogs.ts`
- **Backup & Restore**: `/backup`
  - Pages: `src/pages/backup/BackupPage.tsx`, `CreateBackupModal.tsx`, `RestoreBackupModal.tsx`
  - API: `src/api/backups.ts`

---

## B. Remaining "Coming soon" / Placeholder Routes

**None.** No route in `src/App.tsx` renders a placeholder or "Coming soon" screen (`src/pages/PlaceholderPage.tsx` still exists on disk as an unused file, unreferenced by any route).

---

## C. Missing / Unclear / Stub-Gap API Items

### 1. Endpoints returning `501 NOT_IMPLEMENTED_IN_STUB` or stub-limited file operations
- **Report exports (`GET /reports/{name}?format=pdf|xlsx`)**: Handled via `parseBlobApiError` in `src/api/reports.ts` and `ReportPage.tsx`; on `501` / `NOT_IMPLEMENTED_IN_STUB`, shows an info message recommending browser `Print` (`window.print()`).
- **Item import template (`GET /items/import-template`)**: Handled via `parseBlobApiError` in `ItemsImportPage.tsx`; on `501` / `NOT_IMPLEMENTED_IN_STUB`, displays a clear inline alert that template download is not available in the stub server.
- **Item bulk import (`POST /items/import`)**: Multipart upload wired in `src/api/items.ts` and `ItemsImportPage.tsx`; gracefully surfaces `501` / `NOT_IMPLEMENTED_IN_STUB` if returned by the stub.
- **Backup file download**: `docs/contracts/backups.md` defines list, create, get, and restore (`POST /backups/{backup_id}/restore`), with **no** download endpoint in the contract. `BackupPage.tsx` implements list, create, and restore (with `confirm: true`).

### 2. Missing calculate endpoints
- **Sale returns & Purchase returns**: `docs/contracts/salereturns.md` and `docs/contracts/purchasereturns.md` do not expose `/calculate` endpoints (unlike `/sales/calculate` and `/purchases/calculate`). `SaleReturnFormDrawer.tsx` and `PurchaseReturnFormDrawer.tsx` submit quantities/lines (assisted by `/sales/{id}/returnable` and `/purchases/{id}/returnable` when linked) and display API-returned totals after submission.

### 3. Contract endpoints not yet wired to frontend UI
- **Expense templates (`docs/contracts/expensetemplates.md`)**: `GET/POST/PUT/activate/deactivate /expense-templates` has no `src/api/` hook or UI yet; `ExpensesPage.tsx` records direct expenses only.
- **Commission payments (`docs/contracts/commissionpayments.md`)**: `GET/POST/cancel /commission-payments` has no `src/api/` hook or UI yet; `CommissionPage.tsx` covers `salespersons` rules and `commissions/statement` only.
- **Sale print (`GET /sales/{sale_id}/print`)**: Not wired in `SalesPage.tsx` or `SaleDetailDrawer.tsx`.
- **Party ledger (`GET /parties/{party_id}/ledger`)**: Not wired as a row action on `PartiesPage.tsx` (party ledger is available under Reports -> `party-ledger`).
- **Walk-in party (`GET /parties/walk-in`)**: Not called; `SaleNewPage.tsx` leaves `customer_id` blank for walk-in sales.
- **Item set expand (`GET /item-sets/{set_id}/expand`)**: Not called in `SaleNewPage.tsx` or `PurchaseNewPage.tsx`.
- **Standalone ledger & trial balance endpoints (`GET /ledger/accounts/{account_id}`, `GET /trial-balance`)**: Not called directly; both are served through `GET /reports/{name}` (`account-ledger` and `trial-balance`) in `ReportPage.tsx`.
- **Health check (`GET /api/health`)**: Not called in the frontend.

### 4. Reports coverage
- `GET /reports` returns 28 report definitions, all reachable via `/reports` and `/reports/:reportName`. `trial-balance` has a specialized renderer in `ReportDataView.tsx`; the remaining 27 reports render dynamically from API-returned tables and totals.

---

## D. Key Implementation Decisions for Lead

- **Money & quantity as strings**: All money/quantity values are kept as strings (`/^-?\d{1,12}(\.\d{1,2})?$/` and `/^\d{1,10}(\.\d{1,2})?$/`) with no float maths; all money and dates are formatted via `formatMoney` and `formatDate` in `src/utils/format.ts`.
- **Server-calculated totals**: Sale and purchase forms rely exclusively on `/sales/calculate` and `/purchases/calculate`, and all other screens display API-returned totals. The only client-side sum is in `JournalNewPage.tsx`, which converts string inputs to integer hundredths (`parseMoneyToHundredths` / `sumMoneyHundredths`) purely as a live visual debit=credit balance indicator.
- **Standard error & concurrency handling**: `src/api/errors.ts` normalizes `{"error": {code, message, fields}}`. Form drawers map `fields` onto Ant Design form items and handle `409 STALE_VERSION` with an Alert and Reload button that refetches the record and resets the form.
- **No deletes**: Transactions use `/cancel` with a required reason modal; master records use `/activate` and `/deactivate` with confirmation.
- **Stub & 501 readiness**: Frontend expects `X-AISA-Stub: true` (writes validated but not persisted), uses a 60s Axios timeout for cold starts, and handles `501 NOT_IMPLEMENTED_IN_STUB` cleanly on blob downloads/imports.
- **Route conventions**: Nested module routes (`/sales/returns`, `/purchases/returns`, `/items/import`, `/stock/ledger/:itemId`, `/cash-and-bank/...`, `/accounting/...`, `/reports/:reportName`, `/settings/users`, `/closing`, `/audit`, `/backup`) with redirect aliases for common shortcuts (`/receipts`, `/payments`, `/set-offs`, `/journals`, etc.).

---

## E. Recommended Next Steps for Backend / Lead

1. **Implement stub-blocked file endpoints**: `GET /reports/{name}?format=pdf|xlsx`, `GET /items/import-template`, and `POST /items/import` (and confirm whether a `GET /backups/{id}/download` endpoint should be added to `backups.md`).
2. **Confirm scope for unwired secondary endpoints**: Decide whether **Expense templates** (`/expense-templates`), **Commission payments** (`/commission-payments`), **Sale print** (`/sales/{id}/print`), **Item set expansion** (`/item-sets/{id}/expand`), and **Party ledger shortcut** (`/parties/{id}/ledger`) are needed for Phase 1 or deferred.
3. **Return calculation**: Confirm whether `/sale-returns/calculate` and `/purchase-returns/calculate` should be added if live return-total previews are desired before saving.
4. **Clean up unused template**: Remove `src/pages/PlaceholderPage.tsx` once confirmed no longer needed.
