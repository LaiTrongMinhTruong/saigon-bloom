import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatVnd } from '../../lib/api';

interface Stats {
  totalRevenue: number;
  totalOrders: number;
  awaitingApproval: number;
  deliveredOrders: number;
  pendingShares: number;
  pendingComplaints: number;
  unreadChats: number;
  newContacts: number;
  activeFlash: number;
  flashStock: number;
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setStats(res.data.stats)).catch(() => {});
  }, []);

  if (!stats) return <div className="text-sm text-[#666A60]">Đang tải số liệu kinh doanh...</div>;

  const cards = [
    { label: 'Doanh thu thanh toán 100%', value: formatVnd(stats.totalRevenue), sub: `${stats.totalOrders} đơn (${stats.deliveredOrders} đã giao)`, to: '/admin/orders' },
    { label: 'Đơn chờ khách duyệt ảnh thật', value: String(stats.awaitingApproval), sub: 'Pre-delivery Photo Approval', to: '/admin/orders' },
    { label: 'Minh chứng #SaigonBloom chờ duyệt', value: String(stats.pendingShares), sub: 'Duyệt 1-click phát Voucher 15%', to: '/admin/shares' },
    { label: 'Tin nhắn CSKH & Liên hệ mới', value: `${stats.unreadChats} chat / ${stats.newContacts} form`, sub: 'Live Chat & Đặt hoa doanh nghiệp', to: '/admin/chat' },
    { label: 'Hoa Giải cứu cuối ngày còn lại', value: `${stats.flashStock} bó`, sub: `${stats.activeFlash} mẫu đang bật Flash Sale`, to: '/admin/products' },
    { label: 'Yêu cầu Cam kết 100% chờ xử lý', value: String(stats.pendingComplaints), sub: 'Đổi mới 2h / Hoàn tiền 100%', to: '/admin/complaints' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">Trung tâm điều hành</div>
        <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E] mt-1">Tổng quan kinh doanh SaigonBloom</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="bg-white border border-[#E4D9C7] hover:border-[#2D3A2E] p-6 transition space-y-2">
            <div className="text-xs text-[#7A7C70]">{c.label}</div>
            <div className="font-serif-display text-3xl font-bold text-[#2D3A2E]">{c.value}</div>
            <div className="text-xs text-[#A64B3C]">{c.sub} →</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
