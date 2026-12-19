import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import StorefrontLayout from '../components/layout/StorefrontLayout.jsx';
import AdminRoute from './AdminRoute.jsx';
import CustomerRoute from './CustomerRoute.jsx';
import AdminLayout from '../components/admin/AdminLayout.jsx';
import { PageLoader } from '../components/common/Loader.jsx';
import Home from '../pages/Home.jsx';
import Shop from '../pages/Shop.jsx';
import Categories from '../pages/Categories.jsx';
import ProductDetails from '../pages/ProductDetails.jsx';
import Cart from '../pages/Cart.jsx';
import Checkout from '../pages/Checkout.jsx';
import OrderSuccess from '../pages/OrderSuccess.jsx';
import Login from '../pages/Login.jsx';
import Signup from '../pages/Signup.jsx';
import Account from '../pages/Account.jsx';
import Orders from '../pages/Orders.jsx';
import Wishlist from '../pages/Wishlist.jsx';
import About from '../pages/About.jsx';
import FAQ from '../pages/FAQ.jsx';
import Contact from '../pages/Contact.jsx';
import NotFound from '../pages/NotFound.jsx';

// Admin area is code-split so storefront visitors do not download it up front (T118).
const AdminLogin = lazy(() => import('../admin/AdminLogin.jsx'));
const Dashboard = lazy(() => import('../admin/Dashboard.jsx'));
const AdminProducts = lazy(() => import('../admin/Products.jsx'));
const ProductAdd = lazy(() => import('../admin/ProductAdd.jsx'));
const AdminCategories = lazy(() => import('../admin/Categories.jsx'));
const AdminOrders = lazy(() => import('../admin/Orders.jsx'));
const AdminCustomers = lazy(() => import('../admin/Customers.jsx'));
const AdminInventory = lazy(() => import('../admin/Inventory.jsx'));
const AdminOffers = lazy(() => import('../admin/Offers.jsx'));
const AdminReviews = lazy(() => import('../admin/Reviews.jsx'));
const AdminSettings = lazy(() => import('../admin/Settings.jsx'));

function Lazy({ children }) {
  return <Suspense fallback={<PageLoader label="Loading admin…" />}>{children}</Suspense>;
}

/**
 * Application route table (context-contracts §3).
 * Storefront and customer pages render inside StorefrontLayout; admin pages are lazy-loaded
 * inside a separate AdminLayout protected by the demo AdminRoute guard.
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<StorefrontLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success/:orderId" element={<OrderSuccess />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/account"
          element={
            <CustomerRoute>
              <Account />
            </CustomerRoute>
          }
        />
        <Route
          path="/account/orders"
          element={
            <CustomerRoute>
              <Orders />
            </CustomerRoute>
          }
        />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route
        path="/admin/login"
        element={
          <Lazy>
            <AdminLogin />
          </Lazy>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <Lazy>
              <Dashboard />
            </Lazy>
          }
        />
        <Route
          path="products"
          element={
            <Lazy>
              <AdminProducts />
            </Lazy>
          }
        />
        <Route
          path="products/add"
          element={
            <Lazy>
              <ProductAdd />
            </Lazy>
          }
        />
        <Route
          path="categories"
          element={
            <Lazy>
              <AdminCategories />
            </Lazy>
          }
        />
        <Route
          path="orders"
          element={
            <Lazy>
              <AdminOrders />
            </Lazy>
          }
        />
        <Route
          path="customers"
          element={
            <Lazy>
              <AdminCustomers />
            </Lazy>
          }
        />
        <Route
          path="inventory"
          element={
            <Lazy>
              <AdminInventory />
            </Lazy>
          }
        />
        <Route
          path="offers"
          element={
            <Lazy>
              <AdminOffers />
            </Lazy>
          }
        />
        <Route
          path="reviews"
          element={
            <Lazy>
              <AdminReviews />
            </Lazy>
          }
        />
        <Route
          path="settings"
          element={
            <Lazy>
              <AdminSettings />
            </Lazy>
          }
        />
      </Route>
    </Routes>
  );
}
