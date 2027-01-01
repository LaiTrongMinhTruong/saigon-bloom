import { useState, type FormEvent } from 'react';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { api } from '../lib/api';
import { openSupportChat } from '../components/MascotWidget';

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState<'general' | 'corporate_bulk' | 'feedback'>('general');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice('');
    try {
      const res = await api.post('/contact', {
        full_name: fullName,
        email,
        phone,
        inquiry_type: inquiryType,
        message,
      });
      setNotice(res.data.message);
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setNotice(msg || 'Không thể gửi liên hệ lúc này.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="max-w-2xl space-y-2.5">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">
          Liên hệ & Chăm sóc khách hàng đa kênh
        </div>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#2D3A2E]">
          Kết nối trực tiếp với tiệm hoa
        </h1>
        <p className="text-sm text-[#666A60] font-light leading-relaxed">
          Cần đặt hoa khai trương/sự kiện số lượng lớn cho doanh nghiệp, trao đổi thanh toán hay đóng góp ý kiến, đội ngũ SaigonBloom luôn sẵn sàng lắng nghe.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Atelier Info & Omnichannel Quick Connect */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E4D9C7] p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">SaigonBloom Atelier</h2>
            <div className="space-y-3 text-sm text-[#565B52] font-light">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#A64B3C] shrink-0 mt-0.5" strokeWidth={1.6} />
                <span>128 Võ Văn Ngân, Phường Bình Thọ, TP. Thủ Đức, TP. Hồ Chí Minh</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#A64B3C] shrink-0" strokeWidth={1.6} />
                <a href="tel:0909888999" className="hover:underline">0909 888 999 (Hotline đặt hoa hỏa tốc)</a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#A64B3C] shrink-0" strokeWidth={1.6} />
                <span>07:00 – 21:00 tất cả các ngày trong tuần</span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFE8DC] space-y-2.5">
              <div className="text-xs uppercase tracking-wider text-[#8E8A7E] font-medium">Kết nối nhanh 1 chạm</div>
              <button
                type="button"
                onClick={() => openSupportChat()}
                className="w-full py-2.5 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-[#FBF7F0] text-xs font-medium inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                Mở Live Chat trực tiếp trên Website
              </button>
              <a
                href="https://m.me/saigonbloom"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-full border border-[#2D3A2E] text-[#2D3A2E] hover:bg-[#F3ECE0] text-xs font-medium inline-flex items-center justify-center gap-2 transition"
              >
                Nhắn qua Messenger Fanpage SaigonBloom
              </a>
            </div>
          </div>

          <div className="bg-[#F3ECE0] border border-[#E4D9C7] p-5 text-xs text-[#565B52] space-y-1.5 font-light">
            <div className="font-medium text-[#2D3A2E]">Phạm vi phục vụ TP. Hồ Chí Minh</div>
            <p>
              Nhằm giữ vững lời hứa <strong>tươi mới 100% & giao hỏa tốc 2–4 giờ</strong>, SaigonBloom chỉ tiếp nhận đơn giao trực tiếp tại các quận, huyện thuộc TP. Hồ Chí Minh.
            </p>
          </div>
        </div>

        {/* Contact / Corporate Bulk Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-[#E4D9C7] p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">Gửi lời nhắn hoặc yêu cầu báo giá</h2>

          {notice && (
            <div className="p-3.5 bg-[#F3ECE0] border border-[#B38844]/60 text-xs text-[#2D3A2E]">{notice}</div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Họ và tên</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Số điện thoại</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0909xxxxxx"
                className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Nhu cầu liên hệ</label>
              <select
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value as 'general' | 'corporate_bulk' | 'feedback')}
                className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
              >
                <option value="general">Tư vấn chọn hoa / Đơn hàng</option>
                <option value="corporate_bulk">Đặt hoa Doanh nghiệp / Sự kiện số lượng lớn</option>
                <option value="feedback">Góp ý cải thiện dịch vụ</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Nội dung chi tiết</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Mô tả dịp tặng, số lượng dự kiến hoặc góp ý của bạn..."
              className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-[#FBF7F0] text-sm font-medium transition cursor-pointer"
          >
            {submitting ? 'Đang gửi...' : 'Gửi thông tin liên hệ'}
          </button>
        </form>
      </div>
    </div>
  );
}
