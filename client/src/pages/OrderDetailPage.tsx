import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, CheckCircle2, MessageCircle, ShieldAlert, Upload } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import { openSupportChat } from '../components/MascotWidget';

interface OrderDetail {
  id: number;
  order_code: string;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  total_amount: number;
  voucher_code: string | null;
  payment_method: string;
  order_status: string;
  receiver_name: string;
  receiver_phone: string;
  district_hcm: string;
  delivery_address: string;
  delivery_date: string;
  delivery_slot: string;
  card_message: string | null;
  hide_price: boolean;
  is_anonymous: boolean;
  real_photo_url: string | null;
  approval_note: string | null;
  items: Array<{ id: number; product_name: string; unit_price: number; quantity: number; image_url?: string }>;
  complaints: Array<{
    id: number;
    reason: string;
    description: string;
    resolution_choice: string;
    status: string;
    admin_response: string | null;
  }>;
}

const STEPS = [
  { key: 'paid', label: 'Thanh toán 100%' },
  { key: 'preparing', label: 'Đang cắm hoa' },
  { key: 'awaiting_approval', label: 'Duyệt ảnh thật' },
  { key: 'shipping', label: 'Giao hỏa tốc TP.HCM' },
  { key: 'delivered', label: 'Đã giao thành công' },
];

export function OrderDetailPage() {
  const { orderCode } = useParams();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviseNote, setReviseNote] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  // Complaint state (UC-09)
  const [showComplaint, setShowComplaint] = useState(false);
  const [reason, setReason] = useState('Hoa bị dập / héo khi nhận');
  const [desc, setDesc] = useState('');
  const [resolution, setResolution] = useState<'replace_2h' | 'refund_100'>('replace_2h');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  const loadOrder = () => {
    api
      .get(`/orders/${orderCode}`)
      .then((res) => setOrder(res.data.order))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
  }, [orderCode]);

  const handlePhotoAction = async (action: 'approve' | 'revise') => {
    setActionMsg('');
    const res = await api.post(`/orders/${orderCode}/approve-photo`, {
      action,
      note: action === 'revise' ? reviseNote : undefined,
    });
    setActionMsg(res.data.message);
    setReviseNote('');
    loadOrder();
  };

  const handleComplaint = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittingComplaint(true);
    try {
      const form = new FormData();
      form.append('reason', reason);
      form.append('description', desc);
      form.append('resolution_choice', resolution);
      if (evidenceFile) form.append('evidence', evidenceFile);

      const res = await api.post(`/orders/${orderCode}/complaints`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setActionMsg(res.data.message);
      setShowComplaint(false);
      setDesc('');
      loadOrder();
    } finally {
      setSubmittingComplaint(false);
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-14 text-center text-sm text-[#666A60]">Đang tải đơn hàng...</div>;
  if (!order) return <div className="max-w-5xl mx-auto px-4 py-14 text-center text-sm">Không tìm thấy đơn hàng.</div>;

  const currentIdx = STEPS.findIndex((s) => s.key === order.order_status);
  const cardUrl = `${window.location.origin}/card/${order.order_code}`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs text-[#666A60] hover:text-[#2D3A2E] mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Tất cả đơn hàng
          </Link>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#2D3A2E]">
            Đơn hàng {order.order_code}
          </h1>
        </div>

        {/* BR-07 Sensitive Touchpoint Live Chat */}
        <button
          onClick={() => openSupportChat(order.order_code)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#2D3A2E] text-xs font-medium text-[#2D3A2E] hover:bg-[#2D3A2E] hover:text-white transition cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" strokeWidth={1.6} />
          Nhắn trực tiếp tiệm hoa về đơn này
        </button>
      </div>

      {actionMsg && (
        <div className="p-4 bg-[#E6EFE6] border border-[#2D3A2E]/30 text-sm text-[#2D3A2E]">{actionMsg}</div>
      )}

      {/* Timeline */}
      <div className="bg-white border border-[#E4D9C7] p-6">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {STEPS.map((s, idx) => {
            const done = currentIdx >= idx;
            return (
              <div key={s.key} className={`p-3 border ${done ? 'bg-[#F3ECE0] border-[#2D3A2E]' : 'bg-[#FBF7F0] border-[#E4D9C7] opacity-55'}`}>
                <div className="text-[10px] uppercase tracking-wider text-[#B38844] font-semibold">Bước 0{idx + 1}</div>
                <div className="text-xs font-semibold text-[#2D3A2E] mt-1">{s.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* UC-05: Pre-delivery Real Photo Approval Box */}
          <div className="bg-white border border-[#E4D9C7] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">
                Ảnh bó hoa cắm thật trước khi giao
              </h2>
              {order.order_status === 'awaiting_approval' && (
                <span className="px-2.5 py-1 bg-[#FBECE8] text-[#A64B3C] text-xs font-semibold">Đang chờ bạn duyệt</span>
              )}
            </div>

            {order.real_photo_url ? (
              <div className="space-y-4">
                <img
                  src={order.real_photo_url}
                  alt="Ảnh bó hoa cắm thật"
                  className="w-full max-h-[380px] object-cover border border-[#E4D9C7]"
                />
                {order.order_status === 'awaiting_approval' ? (
                  <div className="space-y-3 bg-[#FBF7F0] border border-[#E4D9C7] p-4">
                    <p className="text-xs text-[#565B52]">
                      Bạn hài lòng với bó hoa thực tế này chứ? Bấm <strong>Duyệt & Cho giao ngay</strong> để shipper xuất phát trong 2 giờ.
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        onClick={() => handlePhotoAction('approve')}
                        className="px-6 py-2.5 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Duyệt ảnh & Cho giao ngay
                      </button>
                      <button
                        onClick={() => openSupportChat(order.order_code)}
                        className="px-4 py-2.5 rounded-full border border-[#D8C8AE] text-xs text-[#2D3A2E] hover:bg-[#F3ECE0] cursor-pointer"
                      >
                        Chat với thợ cắm hoa
                      </button>
                    </div>
                    <div className="pt-2 border-t border-[#E4D9C7] flex gap-2">
                      <input
                        type="text"
                        value={reviseNote}
                        onChange={(e) => setReviseNote(e.target.value)}
                        placeholder="Hoặc nhập ghi chú yêu cầu chỉnh sửa nhẹ (VD: thêm nơ kem)..."
                        className="flex-1 px-3 py-2 bg-white border border-[#D8C8AE] text-xs"
                      />
                      <button
                        onClick={() => handlePhotoAction('revise')}
                        className="px-4 py-2 border border-[#A64B3C] text-[#A64B3C] text-xs font-medium hover:bg-[#A64B3C] hover:text-white transition cursor-pointer"
                      >
                        Yêu cầu sửa
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#5A6B58] italic">
                    Ghi chú duyệt ảnh: {order.approval_note || 'Ảnh thực tế đã được lưu minh bạch.'}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#666A60] bg-[#FBF7F0] p-4 border border-dashed border-[#D8C8AE]">
                Thợ cắm hoa đang thực hiện bó hoa của bạn. Ngay khi cắm xong, ảnh chụp thật sẽ xuất hiện tại đây để bạn duyệt trước khi shipper rời tiệm.
              </p>
            )}
          </div>

          {/* Items & Pricing */}
          <div className="bg-white border border-[#E4D9C7] p-6 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">Chi tiết đơn hàng</h2>
            <div className="divide-y divide-[#F0E8DA] text-sm">
              {order.items.map((item) => (
                <div key={item.id} className="py-2.5 flex justify-between">
                  <span>{item.product_name} × {item.quantity}</span>
                  <span className="font-medium">{formatVnd(item.unit_price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#E4D9C7] text-sm space-y-1">
              <div className="flex justify-between text-[#666A60]"><span>Tạm tính</span><span>{formatVnd(order.subtotal)}</span></div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-[#2D3A2E]"><span>Voucher ({order.voucher_code})</span><span>−{formatVnd(order.discount_amount)}</span></div>
              )}
              <div className="flex justify-between font-bold text-[#2D3A2E] pt-1">
                <span>Đã thanh toán 100% ({order.payment_method.toUpperCase()})</span>
                <span className="text-[#A64B3C]">{formatVnd(order.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: QR Electronic Card + 100% Guarantee Complaint */}
        <div className="lg:col-span-5 space-y-6">
          {/* UC-06: QR Electronic Greeting Card */}
          <div className="bg-[#F3ECE0] border border-[#E4D9C7] p-6 text-center space-y-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#B38844] font-semibold">Thiệp điện tử QR đính kèm bó hoa</div>
            <div className="inline-block p-3 bg-white border border-[#D8C8AE]">
              <QRCodeSVG value={cardUrl} size={148} fgColor="#2D3A2E" />
            </div>
            <p className="text-xs text-[#565B52] font-light leading-relaxed">
              Người nhận quét mã này trên thiệp giấy để mở lời chúc trang trọng — <strong>tuyệt đối không hiển thị giá tiền</strong>.
            </p>
            <Link
              to={`/card/${order.order_code}`}
              className="inline-block px-5 py-2.5 rounded-full bg-[#2D3A2E] text-white text-xs font-medium hover:bg-[#1E281F]"
            >
              Mở xem trước Thiệp điện tử QR →
            </Link>
          </div>

          {/* Delivery Info */}
          <div className="bg-white border border-[#E4D9C7] p-5 text-xs text-[#565B52] space-y-1.5">
            <div className="font-semibold text-[#2D3A2E] text-sm mb-2">Thông tin giao hỏa tốc TP.HCM</div>
            <p><strong>Người nhận:</strong> {order.receiver_name} ({order.receiver_phone})</p>
            <p><strong>Địa chỉ:</strong> {order.delivery_address}, {order.district_hcm}, TP.HCM</p>
            <p><strong>Lịch giao:</strong> {new Date(order.delivery_date).toLocaleDateString('vi-VN')} • {order.delivery_slot}</p>
            <p><strong>Quyền riêng tư:</strong> {order.hide_price ? 'Ẩn giá bán' : 'Hiện giá'} • {order.is_anonymous ? 'Gửi ẩn danh' : 'Hiện tên người gửi'}</p>
          </div>

          {/* UC-09: 100% Quality Guarantee Claim */}
          <div className="bg-white border border-[#E4D9C7] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-sm text-[#2D3A2E]">
                <ShieldAlert className="w-4 h-4 text-[#A64B3C]" strokeWidth={1.6} />
                Cam kết 100% chất lượng
              </div>
              <button
                onClick={() => setShowComplaint((v) => !v)}
                className="text-xs text-[#A64B3C] underline cursor-pointer"
              >
                {showComplaint ? 'Đóng' : 'Báo lỗi / Đổi mới 2h / Hoàn tiền'}
              </button>
            </div>

            {order.complaints.map((c) => (
              <div key={c.id} className="p-3 bg-[#FBF7F0] border border-[#E4D9C7] text-xs space-y-1">
                <div className="flex justify-between font-medium text-[#2D3A2E]">
                  <span>{c.reason}</span>
                  <span className="text-[#A64B3C] uppercase text-[10px]">{c.status}</span>
                </div>
                <p className="text-[#666A60]">{c.description}</p>
                <p className="text-[#B38844]">
                  Phương án chọn: {c.resolution_choice === 'refund_100' ? 'Hoàn tiền 100%' : 'Đổi mới miễn phí trong 2h'}
                </p>
                {c.admin_response && <p className="text-[#2D3A2E] italic">Phản hồi từ shop: {c.admin_response}</p>}
              </div>
            ))}

            {showComplaint && (
              <form onSubmit={handleComplaint} className="space-y-3 pt-2 border-t border-[#EFE8DC]">
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FBF7F0] border border-[#D8C8AE] text-xs"
                >
                  <option>Hoa bị dập / héo khi nhận</option>
                  <option>Sai mẫu so với ảnh đã duyệt</option>
                  <option>Giao trễ quá khung giờ cam kết</option>
                </select>
                <textarea
                  rows={2}
                  required
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Mô tả ngắn tình trạng hoa thực tế..."
                  className="w-full px-3 py-2 bg-[#FBF7F0] border border-[#D8C8AE] text-xs"
                />
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setResolution('replace_2h')}
                    className={`py-2 border cursor-pointer ${resolution === 'replace_2h' ? 'bg-[#2D3A2E] text-white' : 'bg-[#FBF7F0]'}`}
                  >
                    Đổi mới trong 2h
                  </button>
                  <button
                    type="button"
                    onClick={() => setResolution('refund_100')}
                    className={`py-2 border cursor-pointer ${resolution === 'refund_100' ? 'bg-[#A64B3C] text-white' : 'bg-[#FBF7F0]'}`}
                  >
                    Hoàn tiền 100%
                  </button>
                </div>
                <label className="flex items-center gap-2 px-3 py-2 border border-dashed border-[#C9B99F] text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{evidenceFile ? evidenceFile.name : 'Tải ảnh thực tế làm bằng chứng'}</span>
                  <input type="file" accept="image/*" onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)} className="hidden" />
                </label>
                <button
                  type="submit"
                  disabled={submittingComplaint}
                  className="w-full py-2.5 rounded-full bg-[#A64B3C] text-white text-xs font-medium cursor-pointer"
                >
                  {submittingComplaint ? 'Đang gửi...' : 'Gửi yêu cầu bảo hành 100%'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
