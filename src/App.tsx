import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ChangePasswordPage } from './pages/account/ChangePasswordPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { ReportViewPage } from './pages/reports/ReportViewPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SetupPage } from './pages/auth/SetupPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { CategoriesPage } from './pages/items/CategoriesPage';
import { ItemSetsPage } from './pages/items/ItemSetsPage';
import { ItemsLayout } from './pages/items/ItemsLayout';
import { ItemsPage } from './pages/items/ItemsPage';
import { ItemsImportPage } from './pages/items/ItemsImportPage';
import { UnitsPage } from './pages/items/UnitsPage';
import { PartiesPage } from './pages/parties/PartiesPage';
import { SaleNewPage } from './pages/sales/SaleNewPage';
import { SaleReturnsPage } from './pages/sales/SaleReturnsPage';
import { SalesLayout } from './pages/sales/SalesLayout';
import { SalesPage } from './pages/sales/SalesPage';
import { PurchaseNewPage } from './pages/purchases/PurchaseNewPage';
import { PurchaseReturnsPage } from './pages/purchases/PurchaseReturnsPage';
import { PurchasesLayout } from './pages/purchases/PurchasesLayout';
import { PurchasesPage } from './pages/purchases/PurchasesPage';
import { StockAdjustmentsPage } from './pages/stock/StockAdjustmentsPage';
import { StockLayout } from './pages/stock/StockLayout';
import { StockPage } from './pages/stock/StockPage';
import { OpeningStockPage } from './pages/stock/OpeningStockPage';
import { StockCountsPage } from './pages/stock/StockCountsPage';
import { StockLedgerPage } from './pages/stock/StockLedgerPage';
import { AdvancesPage } from './pages/cash/AdvancesPage';
import { CashAccountsPage } from './pages/cash/CashAccountsPage';
import { CashLayout } from './pages/cash/CashLayout';
import { CashTransfersPage } from './pages/cash/CashTransfersPage';
import { PaymentsPage } from './pages/cash/PaymentsPage';
import { ReceiptsPage } from './pages/cash/ReceiptsPage';
import { SetOffsPage } from './pages/cash/SetOffsPage';
import { ExpensesPage } from './pages/incomeExpenses/ExpensesPage';
import { IncomeExpensesLayout } from './pages/incomeExpenses/IncomeExpensesLayout';
import { IncomesPage } from './pages/incomeExpenses/IncomesPage';
import { LoansPage } from './pages/loans/LoansPage';
import { PartnersPage } from './pages/partners/PartnersPage';
import { ChartOfAccountsPage } from './pages/accounting/ChartOfAccountsPage';
import { CommissionPage } from './pages/accounting/CommissionPage';
import { DonationsPage } from './pages/accounting/DonationsPage';
import { JournalNewPage } from './pages/accounting/JournalNewPage';
import { JournalsPage } from './pages/accounting/JournalsPage';
import { OpeningBalancesPage } from './pages/accounting/OpeningBalancesPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { UsersPage } from './pages/users/UsersPage';
import { ClosingPage } from './pages/closing/ClosingPage';
import { AuditPage } from './pages/audit/AuditPage';
import { BackupPage } from './pages/backup/BackupPage';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/setup" element={<SetupPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/sales" element={<SalesLayout />}>
            <Route index element={<SalesPage />} />
            <Route path="returns" element={<SaleReturnsPage />} />
          </Route>
          <Route path="/sales/new" element={<SaleNewPage />} />
          <Route path="/purchases" element={<PurchasesLayout />}>
            <Route index element={<PurchasesPage />} />
            <Route path="returns" element={<PurchaseReturnsPage />} />
          </Route>
          <Route path="/purchases/new" element={<PurchaseNewPage />} />
          <Route path="/parties" element={<PartiesPage />} />
          <Route path="/items" element={<ItemsLayout />}>
            <Route index element={<ItemsPage />} />
            <Route path="sets" element={<ItemSetsPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="units" element={<UnitsPage />} />
          </Route>
          <Route path="/items/import" element={<ItemsImportPage />} />
          <Route path="/stock" element={<StockLayout />}>
            <Route index element={<StockPage />} />
            <Route path="adjustments" element={<StockAdjustmentsPage />} />
            <Route path="counts" element={<StockCountsPage />} />
            <Route path="ledger/:itemId" element={<StockLedgerPage />} />
            <Route path="opening" element={<OpeningStockPage />} />
          </Route>
          <Route path="/cash-and-bank" element={<CashLayout />}>
            <Route index element={<CashAccountsPage />} />
            <Route path="transfers" element={<CashTransfersPage />} />
            <Route path="advances" element={<AdvancesPage />} />
            <Route path="receipts" element={<ReceiptsPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="set-off" element={<SetOffsPage />} />
          </Route>
          <Route
            path="/cash/receipts"
            element={<Navigate to="/cash-and-bank/receipts" replace />}
          />
          <Route
            path="/receipts"
            element={<Navigate to="/cash-and-bank/receipts" replace />}
          />
          <Route
            path="/cash/payments"
            element={<Navigate to="/cash-and-bank/payments" replace />}
          />
          <Route
            path="/payments"
            element={<Navigate to="/cash-and-bank/payments" replace />}
          />
          <Route
            path="/cash/set-off"
            element={<Navigate to="/cash-and-bank/set-off" replace />}
          />
          <Route
            path="/set-offs"
            element={<Navigate to="/cash-and-bank/set-off" replace />}
          />
          <Route path="/partners" element={<PartnersPage />} />
          <Route path="/loans" element={<LoansPage />} />
          <Route
            path="/income-and-expenses"
            element={<IncomeExpensesLayout />}
          >
            <Route index element={<ExpensesPage />} />
            <Route path="other-income" element={<IncomesPage />} />
          </Route>
          <Route
            path="/accounting"
            element={<Navigate to="/accounting/accounts" replace />}
          />
          <Route
            path="/accounting/accounts"
            element={<ChartOfAccountsPage />}
          />
          <Route
            path="/accounting/opening-balances"
            element={<OpeningBalancesPage />}
          />
          <Route
            path="/accounting/journals"
            element={<JournalsPage />}
          />
          <Route
            path="/accounting/journals/new"
            element={<JournalNewPage />}
          />
          <Route
            path="/accounting/commission"
            element={<CommissionPage />}
          />
          <Route
            path="/accounting/donations"
            element={<DonationsPage />}
          />
          <Route
            path="/accounts"
            element={<Navigate to="/accounting/accounts" replace />}
          />
          <Route
            path="/chart-of-accounts"
            element={<Navigate to="/accounting/accounts" replace />}
          />
          <Route
            path="/opening-balances"
            element={<Navigate to="/accounting/opening-balances" replace />}
          />
          <Route
            path="/journals"
            element={<Navigate to="/accounting/journals" replace />}
          />
          <Route
            path="/journals/new"
            element={<Navigate to="/accounting/journals/new" replace />}
          />
          <Route
            path="/commission"
            element={<Navigate to="/accounting/commission" replace />}
          />
          <Route
            path="/commissions"
            element={<Navigate to="/accounting/commission" replace />}
          />
          <Route
            path="/donations"
            element={<Navigate to="/accounting/donations" replace />}
          />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/reports/:reportName" element={<ReportViewPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/users" element={<UsersPage />} />
          <Route path="/closing" element={<ClosingPage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/backup" element={<BackupPage />} />
          <Route path="/account/password" element={<ChangePasswordPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
