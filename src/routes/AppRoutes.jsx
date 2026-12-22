import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import StorefrontLayout from '../components/layout/StorefrontLayout.jsx';
import AdminRoute from './AdminRoute.jsx';
import CustomerRoute from './CustomerRoute.jsx';
import { PageLoader } from '../components/common/Loader.jsx';
import Home from '../pages/Home.jsx';

// Route-level code splitting keeps the home page bundle lean; admin stays fully lazy (T118).
const AdminLayout = lazy(() => import('../components/admin/AdminLayout.jsx'));
const Shop = lazy(() => import('../pages/Shop.jsx'));
const Categories = lazy(() => import('../pages/Categories.jsx'));
const ProductDetails = lazy(() => import('../pages/ProductDetails.jsx'));
const Cart = lazy(() => import('../pages/Cart.jsx'));
const Checkout = lazy(() => import('../pages/Checkout.jsx'));
const OrderSuccess = lazy(() => import('../pages/OrderSuccess.jsx'));
const Login = lazy(() => import('../pages/Login.jsx'));
const Signup = lazy(() => import('../pages/Signup.jsx'));
const Account = lazy(() => import('../pages/Account.jsx'));
const Orders = lazy(() => import('../pages/Orders.jsx'));
const Wishlist = lazy(() => import('../pages/Wishlist.jsx'));
const About = lazy(() => import('../pages/About.jsx'));
const FAQ = lazy(() => import('../pages/FAQ.jsx'));
const Contact = lazy(() => import('../pages/Contact.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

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

function Lazy({ children, label = 'Loading…' }) {
  return <Suspense fallback={<PageLoader label={label} />}>{children}</Suspense>;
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
        <Route path="/about" element={<Lazy><About /></Lazy>} />
        <Route path="/shop" element={<Lazy><Shop /></Lazy>} />
        <Route path="/categories" element={<Lazy><Categories /></Lazy>} />
        <Route path="/product/:id" element={<Lazy><ProductDetails /></Lazy>} />
        <Route path="/cart" element={<Lazy><Cart /></Lazy>} />
        <Route path="/checkout" element={<Lazy><Checkout /></Lazy>} />
        <Route path="/order-success/:orderId" element={<Lazy><OrderSuccess /></Lazy>} />
        <Route path="/login" element={<Lazy><Login /></Lazy>} />
        <Route path="/signup" element={<Lazy><Signup /></Lazy>} />
        <Route
          path="/account"
          element={
            <CustomerRoute>
              <Lazy><Account /></Lazy>
            </CustomerRoute>
          }
        />
        <Route
          path="/account/orders"
          element={
            <CustomerRoute>
              <Lazy><Orders /></Lazy>
            </CustomerRoute>
          }
        />
        <Route path="/wishlist" element={<Lazy><Wishlist /></Lazy>} />
        <Route path="/contact" element={<Lazy><Contact /></Lazy>} />
        <Route path="/faq" element={<Lazy><FAQ /></Lazy>} />
        <Route path="*" element={<Lazy><NotFound /></Lazy>} />
      </Route>

      <Route
        path="/admin/login"
        element={
          <Lazy label="Loading admin…">
            <AdminLogin />
          </Lazy>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <Lazy label="Loading admin…">
              <AdminLayout />
            </Lazy>
          </AdminRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <Lazy label="Loading admin…">
              <Dashboard />
            </Lazy>
          }
        />
        <Route
          path="products"
          element={
            <Lazy label="Loading admin…">
              <AdminProducts />
            </Lazy>
          }
        />
        <Route
          path="products/add"
          element={
            <Lazy label="Loading admin…">
              <ProductAdd />
            </Lazy>
          }
        />
        <Route
          path="categories"
          element={
            <Lazy label="Loading admin…">
              <AdminCategories />
            </Lazy>
          }
        />
        <Route
          path="orders"
          element={
            <Lazy label="Loading admin…">
              <AdminOrders />
            </Lazy>
          }
        />
        <Route
          path="customers"
          element={
            <Lazy label="Loading admin…">
              <AdminCustomers />
            </Lazy>
          }
        />
        <Route
          path="inventory"
          element={
            <Lazy label="Loading admin…">
              <AdminInventory />
            </Lazy>
          }
        />
        <Route
          path="offers"
          element={
            <Lazy label="Loading admin…">
              <AdminOffers />
            </Lazy>
          }
        />
        <Route
          path="reviews"
          element={
            <Lazy label="Loading admin…">
              <AdminReviews />
            </Lazy>
          }
        />
        <Route
          path="settings"
          element={
            <Lazy label="Loading admin…">
              <AdminSettings />
            </Lazy>
          }
        />
      </Route>
    </Routes>
  );
}
