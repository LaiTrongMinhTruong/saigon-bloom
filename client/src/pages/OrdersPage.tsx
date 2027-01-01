import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatVnd } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface OrderSummary {
  id: number;
  order_code: string;
  total_amount: number;
  order_status: string;
  receiver_name: string;
  district_hcm: string;
  delivery_date: string;
  delivery_slot: string;
  created_at: string;
  items: Array<{ product_name: string; quantity: number; image_url?: string }>;
}

const STATUS_MAP: Record<string, { label: string; style: string }> = {
  paid: { label: 'Đã thanh toán 100%', style: 'bg-[#F3ECE0] text-[#2D3A2E]' },
  preparing: { label: 'Đang cắm hoa', style: 'bg-[#F6EDD9] text-[#6E501E]' },
  awaiting_approval: { label: 'Chờ bạn duyệt ảnh thật', style: 'bg-[#FBECE8] text-[#A64B3C] font-semibold' },
  shipping: { label: 'Đang giao hỏa tốc TP.HCM', style: 'bg-[#E6EFE6] text-[#2D3A2E]' },
  delivered: { label: 'Đã giao thành công', style: 'bg-[#2D3A2E] text-[#FBF7F0]' },
  cancelled: { label: 'Đã hủy', style: 'bg-stone-200 text-stone-600' },
};

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .get('/orders/mine')
      .then((res) => setOrders(res.data.orders || []))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">Theo dõi đơn hàng</div>
          <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E] mt-1">Đơn hoa của bạn</h1>
        </div>
        <Link to="/vouchers" className="text-xs text-[#A64B3C] underline">Xem Ví Voucher →</Link>
      </div>

      {!user ? (
        <div className="bg-white border border-[#E4D9C7] p-10 text-center space-y-4">
          <p className="font-serif-display text-2xl text-[#2D3A2E]">Đăng nhập để theo dõi đơn hàng & duyệt ảnh hoa thật</p>
          <Link to="/login" className="inline-block px-6 py-3 rounded-full bg-[#2D3A2E] text-white text-sm">
            Đăng nhập ngay
          </Link>
        </div>
      ) : loading ? (
        <div className="h-40 bg-[#EFE8DC] animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#E4D9C7] p-10 text-center space-y-4">
          <p className="text-sm text-[#666A60]">Bạn chưa có đơn hàng nào.</p>
          <Link to="/products" className="inline-block px-6 py-2.5 rounded-full bg-[#2D3A2E] text-white text-sm">
            Đặt bó hoa đầu tiên
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const st = STATUS_MAP[o.order_status] || { label: o.order_status, style: 'bg-stone-100' };
            return (
              <Link
                key={o.id}
                to={`/orders/${o.order_code}`}
                className="block bg-white border border-[#E4D9C7] hover:border-[#2D3A2E] p-5 transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F0E8DA]">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-[#2D3A2E]">{o.order_code}</span>
                    <span className={`px-2.5 py-0.5 text-xs ${st.style}`}>{st.label}</span>
                  </div>
                  <span className="font-semibold text-[#A64B3C]">{formatVnd(o.total_amount)}</span>
                </div>
                <div className="pt-3 flex flex-wrap items-center justify-between gap-4 text-xs text-[#666A60]">
                  <div className="space-y-1">
                    <div>
                      <strong>{o.items.map((i) => `${i.product_name} (×${i.quantity})`).join(', ')}</strong>
                    </div>
                    <div>
                      Giao tới: {o.receiver_name} • {o.district_hcm} • {new Date(o.delivery_date).toLocaleDateString('vi-VN')} ({o.delivery_slot})
                    </div>
                  </div>
                  <span className="text-[#2D3A2E] font-medium underline underline-offset-4">
                    {o.order_status === 'awaiting_approval' ? 'Xem & Duyệt ảnh hoa thật →' : 'Xem chi tiết & Thiệp QR →'}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
