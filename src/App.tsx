import { lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { Layout } from './components/layout/Layout';
import { SiteProvider } from './context/SiteContext';
import HomePage from './pages/HomePage';

// Every page except the homepage is code-split, so visitors only download
// what they view. Add a new page by adding a lazy import and a <Route>.
const HirePage = lazy(() => import('./pages/HirePage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const SalesPage = lazy(() => import('./pages/SalesPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const ServicePage = lazy(() => import('./pages/ServicePage'));
const WorkPage = lazy(() => import('./pages/WorkPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const QuotePage = lazy(() => import('./pages/QuotePage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const ContentPage = lazy(() => import('./pages/ContentPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// The gallery moved from /our-work to /events-gallery.
function OldGalleryRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/events-gallery${search}`} replace />;
}

// The contact page was removed: old links and bookmarks go to the quote form.
function ContactRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/quote${search}`} replace />;
}

export default function App() {
  return (
    <ErrorBoundary>
      {/* future flags opt in to React Router v7 behaviour and silence upgrade warnings */}
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <SiteProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="hire" element={<HirePage />} />
              <Route path="hire/power-amplifiers" element={<Navigate to="/hire/sound-equipment?sub=power-amplifiers" replace />} />
              <Route path="hire/:categorySlug" element={<CategoryPage />} />
              <Route path="equipment/:productSlug" element={<ProductPage />} />
              <Route path="sales" element={<SalesPage />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="services/:serviceSlug" element={<ServicePage />} />
              <Route path="events-gallery" element={<WorkPage />} />
              {/* Old address (and old case-study links) → the gallery, keeping ?cat= filters */}
              <Route path="our-work/*" element={<OldGalleryRedirect />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="contact" element={<ContactRedirect />} />
              <Route path="quote" element={<QuotePage />} />
              <Route path="faqs" element={<FaqPage />} />
              <Route path="privacy-policy" element={<ContentPage />} />
              <Route path="terms-of-hire" element={<ContentPage />} />
              <Route path="accessibility" element={<ContentPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </SiteProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
