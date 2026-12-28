# Progress

## Done
- Sales (`/sales`, `/sales/new`): list with debounced search and server pagination, detail drawer, cancel modal, and new sale entry form with live `/sales/calculate` totals, warnings confirmation (`confirm_warnings`), and split settlements.
- Sale returns (`/sales/returns`): list, detail drawer, new return drawer (linked to original sale via `/sales/{id}/returnable` or standalone), and cancel modal.
- Purchases (`/purchases`, `/purchases/new`): list with debounced search and server pagination, detail drawer, cancel modal, and new purchase entry form with live `/purchases/calculate` totals, direct costs, and settlements.
- Purchase returns (`/purchases/returns`): list, detail drawer, new return drawer (linked to original purchase via `/purchases/{id}/returnable` or standalone), and cancel modal.
- Stock adjustments (`/stock/adjustments`): list, detail drawer, new adjustment drawer, cancel modal.
- Opening stock (`/stock/opening`): draft editing, save draft, post, read-only when posted.
- Stock counts (`/stock/counts`): list, new/edit drawer, detail drawer, confirm count.
- Item stock ledger (`/stock/ledger/:itemId`): item switcher, date range, summary cards, table. "Ledger" row action on Items and Stock tables.
- Item price history: "Price history" row action on Items opens a drawer.
- Cash and bank accounts (`/cash-and-bank`): list with balance, create/edit drawer, activate/deactivate.
- Cash transfers (`/cash-and-bank/transfers`): list, new transfer drawer, cancel modal.
- Customer advances (`/cash-and-bank/advances`): list, record advance drawer, refund drawer.
- Receipts (`/cash-and-bank/receipts`, `/cash/receipts`, `/receipts`): list with debounced search and server pagination, detail drawer with invoice allocations, new receipt drawer (oldest-first or manual invoice allocation via `/parties/{id}/outstanding`, discount allowed, excess-to-advance confirmation), and cancel modal.
- Payments (`/cash-and-bank/payments`, `/cash/payments`, `/payments`): list with debounced search and server pagination, detail drawer with purchase allocations, new payment drawer (oldest-first or manual purchase allocation via `/parties/{id}/outstanding`, discount received, excess-to-advance confirmation), and cancel modal.
- Credit set-off (`/cash-and-bank/set-off`, `/cash/set-off`, `/set-offs`): list with debounced search and server pagination, detail drawer, new set-off drawer showing API-returned party receivable/payable balances (`/parties/{id}/balances`), and cancel modal.
- Partners (`/partners`): partners list + drawer, sharing ratios (history + change drawer), capital and drawings (list, new transaction, cancel modal).
- Loans (`/loans`): "Loans given" and "Loans taken" tabs, overdue row highlight + tag, new loan drawer, record recovery / repayment drawer, detail drawer, Administrator write-off modal, cancel modal.
- Income and expenses (`/income-and-expenses`, `/income-and-expenses/other-income`): "Expenses" and "Other income" tabs with search, date range and account filters, Direct/Indirect tags, new expense / income drawers, detail drawers, cancel modals.
- Chart of accounts (`/accounting/accounts`): expandable tree table grouped by Account type -> Account group -> Ledger account, search/type/status filters, Direct/Indirect tags on income and expense accounts, new/edit account drawer, activate/deactivate with confirmation and server error handling.
- Opening balances (`/accounting/opening-balances`): draft editing of account debit/credit lines, add postable accounts, server-returned total debit / total credit / difference, save draft, and post to ledger (read-only once posted).
- Journal vouchers (`/accounting/journals`, `/accounting/journals/new`, `/journals`, `/journals/new`): list with debounced search and server pagination, detail drawer with lines and server-returned totals, reverse modal with required reason (and optional reversal date), approve action for pending-approval vouchers, and new manual journal voucher form with 2+ lines, searchable postable accounts, conditional party sub-ledger selection, string-to-hundredths live balance check, and server field-error mapping.
- Commission (`/accounting/commission`): "Commission rules" tab (salespersons/agents list, create/edit rule drawer, activate/deactivate) and "Commission statement" tab (salesperson + date range with API-returned summary cards and ledger rows).
- Donations (`/accounting/donations`): "Donations" tab (list, new donation drawer, detail drawer, cancel modal) and "Donation rule" tab (percentage of net profit and frequency via `/settings/options`).
- Users (`/settings/users`): searchable list with Role and Status tags, new/edit user drawer, activate/deactivate with confirmation and server error handling, reset password modal with temporary password entry/generation.
- Settings (`/settings`): "Company profile" tab (showroom details + logo upload), "Fiscal year" tab (current fiscal year, monthly periods table, create fiscal year drawer), "Default accounts" tab (22 default posting account mappings), and "Business settings" tab (negative stock allowed, selling below cost rule, 16 document number prefixes).
- Change password (`/account/password`): reachable from the user name in the header, validates password strength and confirmation, displays server error messages.
- Role-based menu: hides the Settings group (`/settings` and `/settings/users`) from non-Administrator users based on `/auth/me`.
- First-run setup (`/setup`): public route shown only when `/setup/first-run` reports setup is required; creates initial administrator, showroom profile and fiscal year, then redirects to `/login`.
- Reports (`/reports`, `/reports/:reportName`): categorized reports landing page powered by `GET /reports`, shared `ReportPage` shell with date/entity filters, Print (`window.print()`), Excel/PDF export with `501 NOT_IMPLEMENTED_IN_STUB` handling, specialized `trial-balance` view, and dynamic structured `ReportDataView` rendering API-returned tables and totals.
- Period closing (`/closing`): Administrator screen with fiscal year selector, Monthly closing tab (periods table, pre-closing checklist modal with `CHECKLIST_FAILED` handling, close confirmation, re-open modal with required reason, and closed-period summary drawer) and Annual closing tab (API-driven preview, partner profit/loss distribution table, and close fiscal year confirmation).
- Audit trail (`/audit`): Administrator screen with date range, user, module, and record ref filters, server pagination, formatted timestamps, and read-only detail drawer displaying `old_values` and `new_values`.
- Backup & restore (`/backup`): Administrator screen with searchable backup list, Create backup modal with optional remarks, and Restore confirmation modal by backup ID.
- Items bulk import (`/items/import`): reachable from the "Import items" button on `/items`, supports template download (`GET /items/import-template` with `501 NOT_IMPLEMENTED_IN_STUB` handling), multipart file upload (`POST /items/import`), import summary, and row-level validation errors table.

## In progress / To do
- (Other screens not tracked here yet.)
