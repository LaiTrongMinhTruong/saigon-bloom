import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Layout } from './components/Layout';
import { AdminLayout } from './components/AdminLayout';
import { MascotWidget } from './components/MascotWidget';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { AiScanPage } from './pages/AiScanPage';
import { RemindersPage } from './pages/RemindersPage';
import { ShareVoucherPage } from './pages/ShareVoucherPage';
import { VouchersPage } from './pages/VouchersPage';
import { ContactPage } from './pages/ContactPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { FlashSalePage } from './pages/FlashSalePage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { QrCardPage } from './pages/QrCardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminChatPage } from './pages/admin/AdminChatPage';
import { AdminSharesPage } from './pages/admin/AdminSharesPage';
import { AdminComplaintsPage } from './pages/admin/AdminComplaintsPage';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Standalone Public QR Greeting Card (No header, strictly NO price) */}
            <Route path="/card/:orderCode" element={<QrCardPage />} />

            {/* Main Vintage Storefront Layout with 2-in-1 Mascot */}
            <Route element={<Layout mascotSlot={<MascotWidget />} />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />

              {/* Smart & Marketing Cluster */}
              <Route path="/ai-scan" element={<AiScanPage />} />
              <Route path="/reminders" element={<RemindersPage />} />
              <Route path="/share-voucher" element={<ShareVoucherPage />} />
              <Route path="/vouchers" element={<VouchersPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Storefront, Flash Sale & 100% Prepaid Checkout Cluster */}
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/flash-sale" element={<FlashSalePage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/:orderCode" element={<OrderDetailPage />} />
            </Route>

            {/* Admin Portal */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="chat" element={<AdminChatPage />} />
              <Route path="shares" element={<AdminSharesPage />} />
              <Route path="complaints" element={<AdminComplaintsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
