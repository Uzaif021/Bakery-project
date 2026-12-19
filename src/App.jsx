import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import { DataProvider } from './context/DataContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import StorageBanner from './components/common/StorageBanner.jsx';
import ScrollToTop from './routes/ScrollToTop.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

/** Surfaces startup recovery warnings as dismissible toasts (once, after first render). */
function StartupNotifier({ startup }) {
  const toast = useToast();
  useEffect(() => {
    if (!startup || !Array.isArray(startup.notices)) return;
    startup.notices.forEach((notice) => {
      if (notice.type === 'warning') toast.warning(notice.message, 7000);
    });
    // Only run once for the initial startup result.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

export default function App({ startup }) {
  const notices = startup?.notices || [];
  const errorNotices = notices.filter((n) => n.type === 'error');
  const storageUnavailable = startup?.storageAvailable === false;
  const showBanner = storageUnavailable || errorNotices.length > 0;

  const bannerMessage = storageUnavailable
    ? errorNotices[0]?.message ||
      'Browser storage is unavailable. The site is running with temporary demo data and changes will not be saved.'
    : errorNotices[0]?.message || 'Some local data could not be saved.';

  const extraMessages = storageUnavailable
    ? errorNotices
        .slice(1)
        .map((n) => n.message)
        .filter((m, i, arr) => m !== bannerMessage && arr.indexOf(m) === i)
    : errorNotices
        .slice(1)
        .map((n) => n.message)
        .filter((m, i, arr) => m !== bannerMessage && arr.indexOf(m) === i);

  return (
    <ToastProvider>
      <StartupNotifier startup={startup} />
      {showBanner ? (
        <StorageBanner
          title={storageUnavailable ? 'Storage unavailable' : 'Storage issue'}
          message={bannerMessage}
          extraMessages={extraMessages}
        />
      ) : null}
      <DataProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <BrowserRouter>
                <ScrollToTop />
                <AppRoutes />
              </BrowserRouter>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </DataProvider>
    </ToastProvider>
  );
}
