import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  LayoutDashboard,
  MessageSquare,
  Package,
  Share2,
  ShoppingCart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const adminMenu = [
  { to: '/admin/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { to: '/admin/orders', label: 'Đơn hàng & Ảnh thật', icon: ShoppingCart },
  { to: '/admin/products', label: 'Sản phẩm & Flash Sale', icon: Package },
  { to: '/admin/chat', label: 'Live Chat & Liên hệ', icon: MessageSquare },
  { to: '/admin/shares', label: 'Duyệt Share MXH', icon: Share2 },
  { to: '/admin/complaints', label: 'Khiếu nại 100%', icon: AlertTriangle },
];

export function AdminLayout() {
  const { user, demoLogin } = useAuth();

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#FBF7F0] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E4D9C7] p-8 text-center space-y-4">
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">SaigonBloom Atelier</div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#2D3A2E]">Khu vực Quản trị</h1>
          <p className="text-sm text-[#666A60] font-light">
            Đăng nhập bằng tài khoản Quản trị viên để duyệt ảnh hoa thật, trả lời Live Chat và cấp Voucher.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <button
              onClick={() => demoLogin('admin')}
              className="px-5 py-2.5 rounded-full bg-[#2D3A2E] text-[#FBF7F0] text-sm font-medium hover:bg-[#1E281F] cursor-pointer"
            >
              Đăng nhập Admin Demo (1 click)
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-full border border-[#D8C8AE] text-[#2D3A2E] text-sm font-medium hover:bg-[#F3ECE0]"
            >
              Về tiệm hoa
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF7F0] flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-[#2D3A2E] text-[#F3ECE0] p-5 flex flex-col shrink-0">
        <div className="flex items-center justify-between md:block pb-5 mb-5 border-b border-[#3E4E40]">
          <div>
            <div className="font-serif-display text-2xl font-semibold text-white leading-none">SaigonBloom</div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-[#C5BFA8] mt-1">Bảng quản trị tiệm hoa</div>
          </div>
          <Link to="/" className="md:hidden text-xs text-[#E8D6C8] underline">
            Về Shop
          </Link>
        </div>

        <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0 flex-1">
          {adminMenu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm whitespace-nowrap transition ${
                    isActive
                      ? 'bg-[#FBF7F0] text-[#2D3A2E] font-medium'
                      : 'text-[#D6CFC2] hover:bg-[#3A4A3C] hover:text-white font-light'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <Link
          to="/"
          className="hidden md:inline-flex items-center gap-2 mt-4 pt-4 border-t border-[#3E4E40] text-xs text-[#CFC8BA] hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Quay lại giao diện Khách hàng
        </Link>
      </aside>

      <main className="flex-1 p-5 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
