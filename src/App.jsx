import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import { Toaster } from 'react-hot-toast';
import { Loader } from 'rsuite';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ClientsPage = lazy(() => import('./pages/ClientsPage'));
const UnitsPage = lazy(() => import('./pages/UnitsPage'));
const VatsPage = lazy(() => import('./pages/VatsPage'));
const QuotationsListPage = lazy(() => import('./pages/QuotationsListPage'));
const Quotation = lazy(() => import('./components/Quotation'));

const PageLoader = () => (
  <div className="flex items-center justify-center h-[calc(100vh-64px)]">
    <Loader size="lg" content="Đang tải trang..." vertical />
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <Toaster position="top-right" reverseOrder={false} />
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="products/units" element={<UnitsPage />} />
              <Route path="products/vats" element={<VatsPage />} />
              <Route path="clients" element={<ClientsPage />} />
              <Route path="quotations" element={<QuotationsListPage />} />
              <Route path="quotations/new" element={<Quotation />} />
              <Route path="quotations/:id" element={<Quotation />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
