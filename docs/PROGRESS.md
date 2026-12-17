# Progress

## Done
- Stock adjustments (`/stock/adjustments`): list, detail drawer, new adjustment drawer, cancel modal.
- Opening stock (`/stock/opening`): draft editing, save draft, post, read-only when posted.
- Stock counts (`/stock/counts`): list, new/edit drawer, detail drawer, confirm count.
- Item stock ledger (`/stock/ledger/:itemId`): item switcher, date range, summary cards, table. "Ledger" row action on Items and Stock tables.
- Item price history: "Price history" row action on Items opens a drawer.
- Cash and bank accounts (`/cash-and-bank`): list with balance, create/edit drawer, activate/deactivate.
- Cash transfers (`/cash-and-bank/transfers`): list, new transfer drawer, cancel modal.
- Customer advances (`/cash-and-bank/advances`): list, record advance drawer, refund drawer.
- Partners (`/partners`): partners list + drawer, sharing ratios (history + change drawer), capital and drawings (list, new transaction, cancel modal).
- Loans (`/loans`): "Loans given" and "Loans taken" tabs, overdue row highlight + tag, new loan drawer, record recovery / repayment drawer, detail drawer, Administrator write-off modal, cancel modal.
- Income and expenses (`/income-and-expenses`, `/income-and-expenses/other-income`): "Expenses" and "Other income" tabs with search, date range and account filters, Direct/Indirect tags, new expense / income drawers, detail drawers, cancel modals.
- Chart of accounts (`/accounting/accounts`): expandable tree table grouped by Account type -> Account group -> Ledger account, search/type/status filters, Direct/Indirect tags on income and expense accounts, new/edit account drawer, activate/deactivate with confirmation and server error handling.
- Opening balances (`/accounting/opening-balances`): draft editing of account debit/credit lines, add postable accounts, server-returned total debit / total credit / difference, save draft, and post to ledger (read-only once posted).
- Commission (`/accounting/commission`): "Commission rules" tab (salespersons/agents list, create/edit rule drawer, activate/deactivate) and "Commission statement" tab (salesperson + date range with API-returned summary cards and ledger rows).
- Donations (`/accounting/donations`): "Donations" tab (list, new donation drawer, detail drawer, cancel modal) and "Donation rule" tab (percentage of net profit and frequency via `/settings/options`).

## In progress / To do
- (Other screens not tracked here yet.)
