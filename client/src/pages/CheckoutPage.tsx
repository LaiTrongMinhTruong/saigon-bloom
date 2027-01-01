import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { MessageCircle, ShieldCheck } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { openSupportChat } from '../components/MascotWidget';
import type { Voucher } from '../types';

const HCM_DISTRICTS = [
  'Quận 1', 'Quận 3', 'Quận 4', 'Quận 5', 'Quận 6', 'Quận 7', 'Quận 8', 'Quận 10', 'Quận 11', 'Quận 12',
  'Quận Bình Thạnh', 'Quận Gò Vấp', 'Quận Phú Nhuận', 'Quận Tân Bình', 'Quận Tân Phú', 'Quận Bình Tân',
  'TP. Thủ Đức', 'Huyện Bình Chánh', 'Huyện Hóc Môn', 'Huyện Nhà Bè', 'Huyện Củ Chi', 'Huyện Cần Giờ',
];

const CITIES = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Đồng Nai', 'Bình Dương', 'Tỉnh/Thành khác'];

const DELIVERY_SLOTS = [
  'Giao hỏa tốc trong 2 giờ',
  'Sáng 08h00 - 11h00',
  'Trưa 11h00 - 14h00',
  'Chiều 14h00 - 17h00',
  'Tối 17h00 - 20h00',
];

export function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [city, setCity] = useState('TP. Hồ Chí Minh');
  const [district, setDistrict] = useState('TP. Thủ Đức');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [cardMessage, setCardMessage] = useState('');
  const [hidePrice, setHidePrice] = useState(true);
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<'vietqr' | 'vnpay' | 'momo'>('vietqr');
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discount: number } | null>(null);
  const [voucherMsg, setVoucherMsg] = useState('');
  const [availableVouchers, setAvailableVouchers] = useState<Voucher[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/vouchers').then((res) => setAvailableVouchers((res.data.vouchers || []).filter((v: Voucher) => !v.is_used))).catch(() => {});
  }, [user]);

  const isOutOfHCM = city !== 'TP. Hồ Chí Minh';
  const shippingFee = subtotal >= 500000 ? 0 : 30000;
  const discount = appliedVoucher?.discount || 0;
  const totalAmount = Math.max(0, subtotal - discount + shippingFee);

  const applyVoucher = async (codeToUse?: string) => {
    const code = (codeToUse ?? voucherCode).trim().toUpperCase();
    if (!code) return;
    setVoucherMsg('');
    try {
      const res = await api.post('/vouchers/validate', { code, subtotal });
      setAppliedVoucher({ code: res.data.voucher.code, discount: res.data.discountAmount });
      setVoucherCode(res.data.voucher.code);
      setVoucherMsg(`Đã áp dụng mã ${res.data.voucher.code} (-${formatVnd(res.data.discountAmount)})`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setAppliedVoucher(null);
      setVoucherMsg(msg || 'Mã Voucher không hợp lệ.');
    }
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (isOutOfHCM) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/orders', {
        items: items.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
          use_flash_price: i.unitPrice < i.product.price,
        })),
        city,
        district_hcm: district,
        receiver_name: receiverName,
        receiver_phone: receiverPhone,
        delivery_address: address,
        delivery_date: deliveryDate,
        delivery_slot: deliverySlot,
        card_message: cardMessage,
        hide_price: hidePrice,
        is_anonymous: isAnonymous,
        voucher_code: appliedVoucher?.code,
        payment_method: paymentMethod,
      });
      clearCart();
      navigate(`/orders/${res.data.order_code}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Không thể hoàn tất đơn hàng.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-white border border-[#E4D9C7] p-8 space-y-4">
          <h1 className="font-serif-display text-3xl text-[#2D3A2E]">Đăng nhập để thanh toán & theo dõi ảnh hoa thật</h1>
          <p className="text-xs text-[#666A60]">
            Vui lòng đăng nhập hoặc tạo tài khoản để hoàn tất thanh toán 100% và theo dõi ảnh bó hoa cắm thật trước khi giao.
          </p>
          <Link to="/login" className="inline-block px-6 py-3 rounded-full bg-[#2D3A2E] text-white text-sm font-medium">
            Đi tới trang Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif-display text-3xl text-[#2D3A2E]">Giỏ hoa đang trống</h1>
        <Link to="/products" className="inline-block px-6 py-3 rounded-full bg-[#2D3A2E] text-white text-sm">
          Chọn hoa ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">
          Mô hình Thanh toán trước 100% — Cam kết 100% chất lượng
        </div>
        <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E] mt-1">Đặt hoa & Thanh toán</h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Delivery & Gift Privacy */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E4D9C7] p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">1. Thông tin người nhận tại TP.HCM</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Tỉnh / Thành phố</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Quận / Huyện TP.HCM</label>
                <select
                  value={district}
                  disabled={isOutOfHCM}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm disabled:opacity-50"
                >
                  {HCM_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            {isOutOfHCM && (
              <div className="p-4 bg-[#FBECE8] border border-[#A64B3C]/50 text-xs text-[#8C3D30] leading-relaxed">
                <strong>Ngoài phạm vi giao hàng:</strong> Nhằm bảo toàn <strong>100% độ tươi</strong> và giao hỏa tốc 2–4 giờ bằng đội ngũ chuyên dụng, SaigonBloom hiện <strong>chỉ phục vụ khu vực TP. Hồ Chí Minh</strong>. Vui lòng chọn lại TP. Hồ Chí Minh để tiếp tục.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Tên người nhận hoa</label>
                <input
                  type="text"
                  required
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  placeholder="Trần Thảo Vy"
                  className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Số điện thoại người nhận</label>
                <input
                  type="tel"
                  required
                  value={receiverPhone}
                  onChange={(e) => setReceiverPhone(e.target.value)}
                  placeholder="0908xxxxxx"
                  className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Địa chỉ giao cụ thể</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Số nhà, tên đường, phường..."
                className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Ngày giao hoa (Đặt ngay / Đặt trước)</label>
                <input
                  type="date"
                  required
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Khung giờ giao</label>
                <select
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
                >
                  {DELIVERY_SLOTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Gift Card & Privacy Options */}
          <div className="bg-white border border-[#E4D9C7] p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">2. Thiệp điện tử QR & Quyền riêng tư quà tặng</h2>
            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Lời chúc in thiệp & hiển thị trên Thiệp QR</label>
              <textarea
                rows={3}
                value={cardMessage}
                onChange={(e) => setCardMessage(e.target.value)}
                placeholder="Viết lời nhắn gửi đến người nhận (tuyệt đối không kèm giá hoa)..."
                className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
              />
            </div>
            <div className="space-y-2 text-xs text-[#2D3A2E]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={hidePrice} onChange={(e) => setHidePrice(e.target.checked)} className="accent-[#2D3A2E]" />
                <span><strong>Ẩn giá tiền</strong> trên phiếu giao và Thiệp điện tử QR (khuyên dùng khi tặng quà)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="accent-[#2D3A2E]" />
                <span><strong>Gửi ẩn danh</strong> (Hiển thị “Một người thương bạn” trên thiệp QR)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Voucher + Mandatory 100% Prepayment VietQR */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E4D9C7] p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">3. Thanh toán trước 100%</h2>

            {/* Order Items Mini Summary */}
            <div className="space-y-2 border-b border-[#EFE8DC] pb-3 text-xs">
              {items.map((i) => (
                <div key={i.product.id} className="flex justify-between gap-2 text-[#565B52]">
                  <span className="truncate">{i.product.name} × {i.quantity}</span>
                  <span className="font-medium text-[#2D3A2E] shrink-0">{formatVnd(i.unitPrice * i.quantity)}</span>
                </div>
              ))}
            </div>

            {/* Voucher Input */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value)}
                  placeholder="Nhập mã Voucher..."
                  className="flex-1 px-3 py-2 bg-[#FBF7F0] border border-[#D8C8AE] text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={() => applyVoucher()}
                  className="px-4 py-2 bg-[#F3ECE0] border border-[#D8C8AE] text-xs font-medium text-[#2D3A2E] hover:bg-[#2D3A2E] hover:text-white transition cursor-pointer"
                >
                  Áp dụng
                </button>
              </div>
              {availableVouchers.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {availableVouchers.slice(0, 4).map((v) => (
                    <button
                      type="button"
                      key={v.id}
                      onClick={() => applyVoucher(v.code)}
                      className="px-2 py-0.5 bg-[#F6EDD9] border border-[#E4D9C7] text-[10px] font-mono text-[#6E501E] hover:border-[#2D3A2E] cursor-pointer"
                    >
                      {v.code}
                    </button>
                  ))}
                </div>
              )}
              {voucherMsg && <div className="text-[11px] text-[#A64B3C]">{voucherMsg}</div>}
            </div>

            {/* Totals */}
            <div className="space-y-1.5 text-sm border-y border-[#EFE8DC] py-3">
              <div className="flex justify-between text-[#565B52]">
                <span>Tạm tính</span>
                <span>{formatVnd(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#2D3A2E]">
                  <span>Giảm giá Voucher</span>
                  <span>−{formatVnd(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#565B52]">
                <span>Giao hỏa tốc TP.HCM</span>
                <span>{shippingFee === 0 ? 'Miễn phí' : formatVnd(shippingFee)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 font-bold text-[#2D3A2E]">
                <span>Thanh toán 100%</span>
                <span className="font-serif-display text-2xl text-[#A64B3C]">{formatVnd(totalAmount)}</span>
              </div>
            </div>

            {/* Payment Method (Prepaid 100% only — No COD) */}
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: 'vietqr', label: 'VietQR' },
                  { id: 'vnpay', label: 'VNPay' },
                  { id: 'momo', label: 'Ví MoMo' },
                ].map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id as 'vietqr' | 'vnpay' | 'momo')}
                    className={`py-2 border font-medium transition cursor-pointer ${
                      paymentMethod === m.id
                        ? 'bg-[#2D3A2E] text-white border-[#2D3A2E]'
                        : 'bg-[#FBF7F0] text-[#2D3A2E] border-[#D8C8AE]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="bg-[#FBF7F0] border border-[#E4D9C7] p-4 text-center space-y-2.5">
                <div className="inline-block p-2.5 bg-white border border-[#E4D9C7]">
                  <QRCodeSVG
                    value={`VIETQR|SAIGONBLOOM|${paymentMethod.toUpperCase()}|AMOUNT=${totalAmount}`}
                    size={132}
                    fgColor="#2D3A2E"
                  />
                </div>
                <div className="text-[11px] text-[#565B52] space-y-0.5">
                  <p className="font-semibold text-[#2D3A2E]">MB Bank — 0909 888 999 — SAIGONBLOOM</p>
                  <p>Số tiền: <strong className="text-[#A64B3C]">{formatVnd(totalAmount)}</strong> • Không áp dụng COD</p>
                </div>
              </div>

              {/* Trust Guarantee Box */}
              <div className="bg-[#F3ECE0] border border-[#E4D9C7] p-3.5 text-[11px] text-[#4F554C] space-y-2">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#2D3A2E] shrink-0 mt-0.5" strokeWidth={1.6} />
                  <span>
                    <strong>Bảo chứng thanh toán trước 100%:</strong> Bạn sẽ được xem và duyệt ảnh bó hoa cắm thật trước khi giao. Nếu hoa lỗi hoặc giao trễ, SaigonBloom đổi mới trong 2h hoặc hoàn tiền 100%.
                  </span>
                </div>
                {/* BR-07 Sensitive Touchpoint Live Chat */}
                <button
                  type="button"
                  onClick={() => openSupportChat()}
                  className="inline-flex items-center gap-1.5 text-[#A64B3C] font-semibold underline underline-offset-4 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Cần hỗ trợ thanh toán? Chat trực tiếp với tiệm ngay
                </button>
              </div>
            </div>

            {error && <div className="p-3 bg-[#FBECE8] text-xs text-[#8C3D30]">{error}</div>}

            <button
              type="submit"
              disabled={submitting || isOutOfHCM}
              className="w-full py-3.5 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] disabled:opacity-45 text-[#FBF7F0] text-sm font-medium tracking-wide transition cursor-pointer"
            >
              {submitting ? 'Đang xác nhận giao dịch...' : `Xác nhận đã thanh toán ${formatVnd(totalAmount)}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
