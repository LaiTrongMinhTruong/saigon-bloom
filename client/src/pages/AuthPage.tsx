import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ full_name: fullName, email, password, phone });
      }
      navigate('/');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Đã có lỗi xảy ra, vui lòng kiểm tra lại thông tin.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (role: 'customer' | 'admin') => {
    setError('');
    setSubmitting(true);
    try {
      await demoLogin(role);
      navigate(role === 'admin' ? '/admin/dashboard' : '/');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Không thể đăng nhập nhanh (hãy chạy npm run db:init và bật MySQL).');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white border border-[#E4D9C7] p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">SaigonBloom</div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#2D3A2E]">
            {mode === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}
          </h1>
          <p className="text-xs text-[#666A60] font-light">
            Lưu sổ nhắc dịp đặc biệt, quản lý ví voucher và sử dụng không giới hạn tra cứu hoa qua ảnh.
          </p>
        </div>

        {/* 1-Click Demo Login */}
        <div className="bg-[#F6F0E4] border border-[#E4D9C7] p-4 space-y-2.5">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-[#2D3A2E]">
            Đăng nhập nhanh 1-click (Demo báo cáo)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemo('customer')}
              className="px-3 py-2 bg-white border border-[#D8C8AE] text-xs font-medium text-[#2D3A2E] hover:bg-[#2D3A2E] hover:text-white transition cursor-pointer"
            >
              Khách hàng Demo
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemo('admin')}
              className="px-3 py-2 bg-white border border-[#B38844] text-xs font-medium text-[#6E501E] hover:bg-[#B38844] hover:text-white transition cursor-pointer"
            >
              Quản trị viên Demo
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-[#FBECE8] border border-[#A64B3C]/40 text-xs text-[#8C3D30]">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Họ và tên</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Minh Trường"
                  className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Số điện thoại</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0909xxxxxx"
                  className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="khachhang@saigonbloom.vn"
              className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Mật khẩu</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-[#FBF7F0] font-medium text-sm tracking-wide transition cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký tài khoản'}
          </button>
        </form>

        <div className="text-center text-xs text-[#666A60]">
          {mode === 'login' ? (
            <>
              Chưa có tài khoản?{' '}
              <Link to="/register" className="text-[#A64B3C] font-medium underline underline-offset-4">
                Đăng ký ngay
              </Link>
            </>
          ) : (
            <>
              Đã có tài khoản?{' '}
              <Link to="/login" className="text-[#A64B3C] font-medium underline underline-offset-4">
                Đăng nhập
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
