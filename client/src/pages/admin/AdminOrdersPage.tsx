import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { api, formatVnd } from '../../lib/api';

interface AdminOrder {
  id: number;
  order_code: string;
  customer_name: string;
  receiver_name: string;
  district_hcm: string;
  delivery_date: string;
  delivery_slot: string;
  total_amount: number;
  order_status: string;
  real_photo_url: string | null;
  approval_note: string | null;
  items: Array<{ product_name: string; quantity: number }>;
}

const STATUSES = [
  { key: 'paid', label: 'Đã thanh toán 100%' },
  { key: 'preparing', label: 'Đang cắm hoa' },
  { key: 'awaiting_approval', label: 'Chờ khách duyệt ảnh' },
  { key: 'shipping', label: 'Đang giao hỏa tốc' },
  { key: 'delivered', label: 'Đã giao thành công' },
  { key: 'cancelled', label: 'Đã hủy' },
];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [notice, setNotice] = useState('');

  const loadOrders = () => {
    api.get('/admin/orders').then((res) => setOrders(res.data.orders || [])).catch(() => {});
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (id: number, order_status: string) => {
    await api.patch(`/admin/orders/${id}/status`, { order_status });
    setNotice('Đã cập nhật trạng thái đơn hàng.');
    loadOrders();
  };

  const uploadRealPhoto = async (id: number, file: File) => {
    const form = new FormData();
    form.append('photo', file);
    const res = await api.post(`/admin/orders/${id}/real-photo`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setNotice(res.data.message);
    loadOrders();
  };

  const sendSamplePhoto = async (id: number) => {
    const res = await api.post(`/admin/orders/${id}/real-photo`, {
      photo_url: '/images/flowers/hero-main.jpg',
    });
    setNotice(res.data.message);
    loadOrders();
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">Vận hành & Cam kết 100%</div>
        <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E] mt-1">
          Quản lý đơn hàng & Gửi ảnh bó hoa thật
        </h1>
      </div>

      {notice && <div className="p-3.5 bg-[#E6EFE6] border border-[#2D3A2E]/30 text-xs text-[#2D3A2E]">{notice}</div>}

      <div className="space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="bg-white border border-[#E4D9C7] p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-6 space-y-1.5 text-xs text-[#565B52]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold text-[#2D3A2E]">{o.order_code}</span>
                <span className="text-[#A64B3C] font-semibold">{formatVnd(o.total_amount)}</span>
                <span className="px-2 py-0.5 bg-[#F3ECE0] text-[#2D3A2E]">{o.district_hcm}</span>
              </div>
              <div className="text-sm font-medium text-[#2D3A2E]">
                {o.items.map((i) => `${i.product_name} ×${i.quantity}`).join(', ')}
              </div>
              <div>Khách đặt: {o.customer_name} → Nhận: {o.receiver_name} • {new Date(o.delivery_date).toLocaleDateString('vi-VN')} ({o.delivery_slot})</div>
              {o.approval_note && <div className="italic text-[#A64B3C]">Ghi chú duyệt ảnh: “{o.approval_note}”</div>}
            </div>

            <div className="lg:col-span-3 space-y-2">
              <label className="block text-[11px] text-[#7A7C70]">Trạng thái đơn</label>
              <select
                value={o.order_status}
                onChange={(e) => updateStatus(o.id, e.target.value)}
                className="w-full px-3 py-2 bg-[#FBF7F0] border border-[#D8C8AE] text-xs"
              >
                {STATUSES.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-2">
              {o.real_photo_url && (
                <img src={o.real_photo_url} alt="Ảnh hoa thật" className="w-full h-24 object-cover border border-[#E4D9C7]" />
              )}
              <label className="w-full py-2 px-3 bg-[#2D3A2E] hover:bg-[#1E281F] text-white text-xs text-center inline-flex items-center justify-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Tải ảnh hoa cắm thật
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadRealPhoto(o.id, f);
                  }}
                />
              </label>
              <button
                onClick={() => sendSamplePhoto(o.id)}
                className="text-[11px] text-[#A64B3C] underline cursor-pointer"
              >
                Gửi nhanh ảnh mẫu để demo duyệt
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
