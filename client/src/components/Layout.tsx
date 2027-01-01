import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { LogOut, Menu, Phone, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const navLinks = [
  { to: '/products', label: 'Bộ sưu tập' },
  { to: '/ai-scan', label: 'Tra cứu loài hoa' },
  { to: '/flash-sale', label: 'Hoa cuối ngày', accent: true },
  { to: '/reminders', label: 'Sổ nhắc dịp' },
  { to: '/share-voucher', label: 'Chia sẻ & Ưu đãi' },
  { to: '/contact', label: 'Liên hệ' },
];

export function Layout({ mascotSlot }: { mascotSlot?: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF7F0] text-[#2D3A2E]">
      {/* Subtle Artisanal Announcement Strip */}
      <div className="bg-[#2D3A2E] text-[#F3ECE0] text-[11px] sm:text-xs py-2 px-4 tracking-wide">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p>
            Giao hoa tươi hỏa tốc nội thành <span className="underline decoration-[#D8C8AE] underline-offset-4">TP. Hồ Chí Minh (2–4 giờ)</span> — Duyệt ảnh thật trước khi giao — Cam kết 100% chất lượng
          </p>
          <a href="tel:0909888999" className="hidden md:inline-flex items-center gap-1.5 text-[#E8D6C8] hover:text-white transition">
            <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>0909 888 999</span>
          </a>
        </div>
      </div>

      {/* Vintage Editorial Header */}
      <header className="sticky top-0 z-40 bg-[#FBF7F0]/95 backdrop-blur-sm border-b border-[#E4D9C7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-4">
          {/* Botanical Wordmark */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <svg width="34" height="34" viewBox="0 0 128 128" className="shrink-0 transition-transform duration-300 group-hover:scale-105">
              <rect width="128" height="128" rx="64" fill="#2D3A2E" />
              <g transform="translate(64 64)" fill="none" stroke="#FBF7F0" strokeWidth="2.6">
                <path d="M0 -28 C11 -18, 13 -5, 0 5 C-13 -5, -11 -18, 0 -28 Z" fill="#C47864" />
                <path d="M24 -9 C22 6, 11 13, 0 5 C6 -9, 15 -15, 24 -9 Z" fill="#DFB4A3" />
                <path d="M-24 -9 C-22 6, -11 13, 0 5 C-6 -9, -15 -15, -24 -9 Z" fill="#DFB4A3" />
                <path d="M0 5 L0 31" stroke="#E4D9C7" strokeLinecap="round" />
              </g>
            </svg>
            <div>
              <div className="font-serif-display text-2xl font-bold text-[#2D3A2E] leading-none tracking-tight">
                SaigonBloom
              </div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#7A7C70] mt-0.5">
                Atelier Hoa Tươi • Sài Gòn
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 text-[13px] tracking-wide transition ${
                    isActive
                      ? 'text-[#2D3A2E] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#A64B3C]'
                      : item.accent
                        ? 'text-[#A64B3C] font-medium hover:text-[#86382B]'
                        : 'text-[#5A6056] hover:text-[#2D3A2E]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/cart"
              className="relative p-2 text-[#2D3A2E] hover:text-[#A64B3C] transition"
              aria-label="Giỏ hoa"
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.6} />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#A64B3C] text-[#FBF7F0] text-[10px] font-semibold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                {user.role === 'admin' && (
                  <Link
                    to="/admin/dashboard"
                    className="px-3 py-1.5 rounded-full border border-[#B38844] bg-[#F6EDD9] text-[#6E501E] text-xs font-medium hover:bg-[#EFE2C2] transition"
                  >
                    Quản trị
                  </Link>
                )}
                <Link
                  to="/orders"
                  className="px-3 py-1.5 rounded-full border border-[#E4D9C7] bg-white text-xs font-medium text-[#2D3A2E] inline-flex items-center gap-1.5 hover:border-[#2D3A2E] transition"
                >
                  <UserIcon className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span className="max-w-28 truncate">{user.full_name}</span>
                </Link>
                <button
                  onClick={logout}
                  title="Đăng xuất"
                  className="p-1.5 text-[#7A7C70] hover:text-[#A64B3C] transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2D3A2E] text-[#FBF7F0] text-xs font-medium tracking-wide hover:bg-[#1E281F] transition"
              >
                Đăng nhập
              </Link>
            )}

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 text-[#2D3A2E] cursor-pointer"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.6} /> : <Menu className="w-5 h-5" strokeWidth={1.6} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E4D9C7] bg-[#FBF7F0] px-4 py-4 space-y-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg text-sm ${
                    isActive ? 'bg-[#EAE0CE] text-[#2D3A2E] font-semibold' : 'text-[#4F554C] hover:bg-[#F3ECE0]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-[#E4D9C7] flex flex-wrap gap-2">
              {user ? (
                <>
                  <Link
                    to="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center px-3 py-2 rounded-full border border-[#D8C8AE] bg-white text-xs font-medium"
                  >
                    Đơn hàng ({user.full_name})
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2 rounded-full bg-[#F6EDD9] text-[#6E501E] text-xs font-medium"
                    >
                      Quản trị
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="px-3 py-2 rounded-full border border-[#A64B3C]/40 text-[#A64B3C] text-xs font-medium"
                  >
                    Thoát
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full bg-[#2D3A2E] text-[#FBF7F0] text-sm font-medium"
                >
                  Đăng nhập / Đăng ký
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Vintage Editorial Footer */}
      <footer className="bg-[#2D3A2E] text-[#E6DFD3] mt-20 border-t border-[#3E4E40]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div>
              <div className="font-serif-display text-3xl font-semibold text-[#FBF7F0]">SaigonBloom</div>
              <div className="text-[11px] uppercase tracking-[0.22em] text-[#B8B4A6] mt-1">
                Gửi trọn cảm xúc — Tươi đúng hẹn, đẹp đúng mẫu
              </div>
            </div>
            <p className="text-sm text-[#D6CFC2] leading-relaxed max-w-md font-light">
              Tiệm hoa tươi trực tuyến phục vụ riêng khu vực TP. Hồ Chí Minh. Mỗi bó hoa được tuyển chọn sáng sớm từ Đà Lạt, gửi ảnh thực tế để quý khách duyệt trước khi lên đường.
            </p>
            <div className="text-xs text-[#BFB8A9] space-y-1 pt-2 border-t border-[#3E4E40]">
              <p>Tiệm hoa: 128 Võ Văn Ngân, TP. Thủ Đức, TP. Hồ Chí Minh</p>
              <p>Giờ mở cửa: 07:00 – 21:00 mỗi ngày • Hashtag: <span className="text-[#E8D6C8]">#SaigonBloom</span></p>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-serif-display text-lg text-[#FBF7F0]">Góc trải nghiệm</h4>
            <ul className="space-y-2.5 text-sm text-[#CFC8BA] font-light">
              <li><Link to="/products" className="hover:text-white transition">Bộ sưu tập hoa tươi</Link></li>
              <li><Link to="/ai-scan" className="hover:text-white transition">Tra cứu ý nghĩa hoa qua ảnh</Link></li>
              <li><Link to="/flash-sale" className="hover:text-white transition">Giải cứu hoa cuối ngày (17h–20h)</Link></li>
              <li><Link to="/reminders" className="hover:text-white transition">Sổ nhắc dịp đặc biệt</Link></li>
              <li><Link to="/share-voucher" className="hover:text-white transition">Chia sẻ ảnh nhận Voucher 15%</Link></li>
              <li><Link to="/vouchers" className="hover:text-white transition">Ví Voucher của tôi</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-serif-display text-lg text-[#FBF7F0]">Chăm sóc & Kết nối</h4>
            <ul className="space-y-2.5 text-sm text-[#CFC8BA] font-light">
              <li><Link to="/orders" className="hover:text-white transition">Theo dõi đơn & Duyệt ảnh thật</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Liên hệ, Góp ý & Đặt hoa sự kiện</Link></li>
              <li>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-white transition">
                  Fanpage Facebook SaigonBloom
                </a>
              </li>
              <li>
                <a href="tel:0909888999" className="hover:text-white transition">
                  Hotline đặt nhanh: 0909 888 999
                </a>
              </li>
            </ul>
            <p className="text-[11px] text-[#B8B4A6] pt-3 italic">
              Hỗ trợ thêm vào màn hình chính điện thoại (PWA) để đặt hoa chỉ với một chạm.
            </p>
          </div>
        </div>
        <div className="border-t border-[#3B4A3C] py-4 text-center text-[11px] text-[#A8A498] tracking-wide">
          © 2026 SaigonBloom Atelier — Hoa Tươi Thủ Công TP. Hồ Chí Minh. Bảo lưu mọi quyền.
        </div>
      </footer>

      {mascotSlot}
    </div>
  );
}
