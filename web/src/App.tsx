import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, Link } from 'react-router-dom';
import Shell from './components/Shell';
import Login from './components/Login';
import Portal from './pages/Portal';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Customers = lazy(() => import('./pages/Customers'));
const Quotations = lazy(() => import('./pages/Quotations'));
const Orders = lazy(() => import('./pages/Orders'));
const Billing = lazy(() => import('./pages/Billing'));
const BillPrint = lazy(() => import('./pages/BillPrint'));
const ServiceLabelPrint = lazy(() => import('./pages/ServiceLabelPrint'));
const Service = lazy(() => import('./pages/Service'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Inbound = lazy(() => import('./pages/Inbound'));
const Receiving = lazy(() => import('./pages/Receiving'));
const Inventory = lazy(() => import('./pages/Inventory'));
const Labels = lazy(() => import('./pages/Labels'));
const ScanSell = lazy(() => import('./pages/ScanSell'));
const Units = lazy(() => import('./pages/Units'));
const Dispatch = lazy(() => import('./pages/Dispatch'));
const Insights = lazy(() => import('./pages/Insights'));
const ActivityPage = lazy(() => import('./pages/Activity'));
const Settings = lazy(() => import('./pages/Settings'));

function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ textAlign: 'center' }}>
        <div className="eyebrow">404</div>
        <h1 className="page-title" style={{ marginBottom: 8 }}>Page not found</h1>
        <p className="page-sub" style={{ margin: '0 auto 18px' }}>
          This page does not exist in the workspace.
        </p>
        <Link className="btn btn-primary" to="/app">Back to workspace</Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/portal/:token" element={<Portal />} />
      <Route path="/print/bill/:id" element={<Suspense fallback={null}><BillPrint /></Suspense>} />
      <Route path="/print/service/:id" element={<Suspense fallback={null}><ServiceLabelPrint /></Suspense>} />
      <Route path="/app" element={<Shell />}>
        <Route index element={<Dashboard />} />
        <Route path="customers" element={<Customers />} />
        <Route path="quotations" element={<Quotations />} />
        <Route path="orders" element={<Orders />} />
        <Route path="billing" element={<Billing />} />
        <Route path="service" element={<Service />} />
        <Route path="service/:id" element={<ServiceDetail />} />
        <Route path="inbound" element={<Inbound />} />
        <Route path="receiving" element={<Receiving />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="labels" element={<Labels />} />
        <Route path="scan" element={<ScanSell />} />
        <Route path="units" element={<Units />} />
        <Route path="dispatch" element={<Dispatch />} />
        <Route path="insights" element={<Insights />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
