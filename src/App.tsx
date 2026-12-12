import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { LoginPage } from './pages/auth/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ItemsPage } from './pages/items/ItemsPage';
import { PartiesPage } from './pages/parties/PartiesPage';
import { StockPage } from './pages/stock/StockPage';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/sales" element={<PlaceholderPage title="Sales" />} />
          <Route
            path="/purchases"
            element={<PlaceholderPage title="Purchases" />}
          />
          <Route path="/parties" element={<PartiesPage />} />
          <Route path="/items" element={<ItemsPage />} />
          <Route path="/stock" element={<StockPage />} />
          <Route
            path="/cash-and-bank"
            element={<PlaceholderPage title="Cash and bank" />}
          />
          <Route
            path="/reports"
            element={<PlaceholderPage title="Reports" />}
          />
          <Route
            path="/settings"
            element={<PlaceholderPage title="Settings" />}
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
