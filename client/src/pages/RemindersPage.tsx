import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail, Trash2, X } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface EnrichedReminder {
  id: number;
  title: string;
  recipient_type: string;
  occasion_date: string;
  preferred_tone: string;
  note: string | null;
  days_until: number;
  suggested_products: Array<{ id: number; name: string; slug: string; price: number; image_url: string }>;
}

export function RemindersPage() {
  const { user } = useAuth();
  const [reminders, setReminders] = useState<EnrichedReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [emailPreview, setEmailPreview] = useState<EnrichedReminder | null>(null);

  const [title, setTitle] = useState('');
  const [recipientType, setRecipientType] = useState('Mẹ');
  const [occasionDate, setOccasionDate] = useState('');
  const [preferredTone, setPreferredTone] = useState('Hồng pastel');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const loadReminders = () => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .get('/reminders')
      .then((res) => setReminders(res.data.reminders || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReminders();
  }, [user]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/reminders', {
        title,
        recipient_type: recipientType,
        occasion_date: occasionDate,
        preferred_tone: preferredTone,
        note,
      });
      setTitle('');
      setOccasionDate('');
      setNote('');
      loadReminders();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/reminders/${id}`);
    loadReminders();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="max-w-2xl space-y-2.5">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">
          Giữ trọn những ngày đáng nhớ
        </div>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#2D3A2E]">
          Sổ nhắc dịp đặc biệt
        </h1>
        <p className="text-sm text-[#666A60] font-light leading-relaxed">
          Lưu lại sinh nhật Mẹ, ngày kỷ niệm hay ngày tri ân đối tác. SaigonBloom sẽ gửi thư nhắc trước 3 ngày kèm gợi ý bó hoa hợp gu và mã ưu đãi đặt sớm <strong className="text-[#2D3A2E]">EARLY10</strong>.
        </p>
      </div>

      {!user ? (
        <div className="bg-white border border-[#E4D9C7] p-10 text-center space-y-4">
          <p className="font-serif-display text-2xl text-[#2D3A2E]">
            Đăng nhập để lưu Sổ nhắc dịp riêng của bạn
          </p>
          <p className="text-xs text-[#666A60]">
            Đăng nhập để lưu sinh nhật, ngày kỷ niệm và nhận thư nhắc kèm mã ưu đãi đặt sớm từ SaigonBloom.
          </p>
          <Link to="/login" className="inline-block px-6 py-3 rounded-full bg-[#2D3A2E] text-[#FBF7F0] text-sm font-medium">
            Đăng nhập ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add Form */}
          <form onSubmit={handleAdd} className="lg:col-span-4 bg-white border border-[#E4D9C7] p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">Thêm ngày quan trọng</h2>

            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Tên dịp</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Sinh nhật người yêu, Kỷ niệm ngày cưới..."
                className="w-full px-3 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Người nhận</label>
                <select
                  value={recipientType}
                  onChange={(e) => setRecipientType(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none"
                >
                  <option>Mẹ</option>
                  <option>Người yêu</option>
                  <option>Bạn bè</option>
                  <option>Sếp & Đối tác</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Tông hoa thích</label>
                <select
                  value={preferredTone}
                  onChange={(e) => setPreferredTone(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none"
                >
                  <option>Hồng pastel</option>
                  <option>Đỏ nồng nàn</option>
                  <option>Vàng rực rỡ</option>
                  <option>Trắng tinh khôi</option>
                  <option>Ngẫu nhiên</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Ngày diễn ra</label>
              <input
                type="date"
                required
                value={occasionDate}
                onChange={(e) => setOccasionDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Ghi chú sở thích</label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Thích hoa ít mùi nồng, gửi kèm thiệp ẩn giá..."
                className="w-full px-3 py-2 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-[#FBF7F0] text-sm font-medium transition cursor-pointer"
            >
              {saving ? 'Đang lưu...' : 'Lưu vào sổ nhắc dịp'}
            </button>
          </form>

          {/* Reminder List */}
          <div className="lg:col-span-8 space-y-4">
            {loading ? (
              <div className="h-40 bg-[#EFE8DC] animate-pulse" />
            ) : reminders.length === 0 ? (
              <div className="bg-white border border-[#E4D9C7] p-8 text-center text-sm text-[#666A60]">
                Bạn chưa lưu dịp đặc biệt nào. Hãy thêm ngày đầu tiên ở cột bên trái nhé!
              </div>
            ) : (
              reminders.map((r) => (
                <div key={r.id} className="bg-white border border-[#E4D9C7] p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#8E8A7E]">
                        <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{new Date(r.occasion_date).toLocaleDateString('vi-VN')}</span>
                        <span>•</span>
                        <span>Dành cho: {r.recipient_type}</span>
                        <span>•</span>
                        <span>Tông {r.preferred_tone}</span>
                      </div>
                      <h3 className="font-serif-display text-2xl font-semibold text-[#2D3A2E] mt-1">{r.title}</h3>
                      {r.note && <p className="text-xs text-[#666A60] italic mt-1">"{r.note}"</p>}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 text-xs font-medium ${
                          r.days_until <= 7
                            ? 'bg-[#FBECE8] text-[#A64B3C] border border-[#A64B3C]/30'
                            : 'bg-[#F3ECE0] text-[#2D3A2E]'
                        }`}
                      >
                        {r.days_until >= 0 ? `Còn ${r.days_until} ngày` : 'Đã qua'}
                      </span>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="p-1.5 text-[#8E8A7E] hover:text-[#A64B3C] cursor-pointer"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  {/* Suggested products + Demo Email Trigger */}
                  <div className="pt-3 border-t border-[#F0E8DA] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {r.suggested_products.map((sp) => (
                        <Link
                          key={sp.id}
                          to={`/products/${sp.slug}`}
                          className="flex items-center gap-2 px-2.5 py-1.5 bg-[#FBF7F0] border border-[#E4D9C7] hover:border-[#2D3A2E] transition"
                        >
                          <img src={sp.image_url} alt={sp.name} className="w-8 h-8 object-cover" />
                          <div className="text-[11px]">
                            <div className="font-medium text-[#2D3A2E] max-w-32 truncate">{sp.name}</div>
                            <div className="text-[#A64B3C]">{formatVnd(sp.price)}</div>
                          </div>
                        </Link>
                      ))}
                    </div>

                    <button
                      onClick={() => setEmailPreview(r)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#2D3A2E] text-xs font-medium text-[#2D3A2E] hover:bg-[#2D3A2E] hover:text-white transition cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Xem mẫu thư nhắc trước 3 ngày
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Vintage Email Preview Modal (For Live Demo) */}
      {emailPreview && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-[#FBF7F0] border border-[#D8C8AE] shadow-xl overflow-hidden">
            <div className="bg-[#2D3A2E] text-[#FBF7F0] px-5 py-3.5 flex items-center justify-between">
              <div className="text-xs uppercase tracking-widest">Thư nhắc tự động từ SaigonBloom</div>
              <button onClick={() => setEmailPreview(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="text-xs text-[#7A7C70] space-y-1 border-b border-[#E4D9C7] pb-3">
                <p><strong>Tới:</strong> {user?.email}</p>
                <p><strong>Tiêu đề:</strong> Còn 3 ngày nữa tới “{emailPreview.title}” — Đặt sớm giảm ngay 10%</p>
              </div>
              <p className="font-serif-display text-2xl text-[#2D3A2E]">
                Chào {user?.full_name},
              </p>
              <p className="text-xs text-[#5A6056] leading-relaxed">
                Chỉ còn 3 ngày nữa là đến <strong>{emailPreview.title}</strong> ({new Date(emailPreview.occasion_date).toLocaleDateString('vi-VN')}). Để SaigonBloom chọn sẵn những cành hoa <strong>{emailPreview.preferred_tone}</strong> đẹp nhất từ vườn Đà Lạt và giao đúng khung giờ bạn mong muốn tại TP.HCM, hãy đặt trước ngay hôm nay nhé!
              </p>
              <div className="bg-[#F3ECE0] border border-dashed border-[#B38844] p-4 text-center space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#6E501E]">Mã ưu đãi đặt sớm dành riêng cho bạn</div>
                <div className="font-serif-display text-2xl font-bold text-[#A64B3C] tracking-widest">EARLY10</div>
                <div className="text-[11px] text-[#666A60]">Giảm 10% (tối đa 100.000đ) • Đã lưu sẵn trong Ví Voucher</div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setEmailPreview(null)} className="px-4 py-2 text-xs text-[#666A60] cursor-pointer">
                  Đóng
                </button>
                <Link
                  to="/products"
                  onClick={() => setEmailPreview(null)}
                  className="px-5 py-2 rounded-full bg-[#2D3A2E] text-white text-xs font-medium"
                >
                  Đặt hoa trước ngay
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
