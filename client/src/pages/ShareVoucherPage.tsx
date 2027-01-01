import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Upload } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { SocialShare } from '../types';

export function ShareVoucherPage() {
  const { user } = useAuth();
  const [shares, setShares] = useState<SocialShare[]>([]);
  const [platform, setPlatform] = useState<'facebook' | 'instagram' | 'tiktok'>('facebook');
  const [orderCode, setOrderCode] = useState('');
  const [postUrl, setPostUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState('');

  const loadShares = () => {
    if (!user) return;
    api.get('/shares/mine').then((res) => setShares(res.data.shares || [])).catch(() => {});
  };

  useEffect(() => {
    loadShares();
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice('');
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('platform', platform);
      if (orderCode.trim()) form.append('order_code', orderCode.trim());
      if (postUrl.trim()) form.append('post_url', postUrl.trim());
      if (file) form.append('screenshot', file);

      const res = await api.post('/shares', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setNotice(res.data.message);
      setOrderCode('');
      setPostUrl('');
      setFile(null);
      loadShares();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setNotice(msg || 'Không thể gửi minh chứng lúc này.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="max-w-3xl space-y-3">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#A64B3C] font-semibold">
          Lan tỏa tinh tế — Không lộ giá hoa
        </div>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#2D3A2E]">
          Chia sẻ khoảnh khắc cùng #SaigonBloom nhận Voucher 15%
        </h1>
        <p className="text-sm text-[#666A60] font-light leading-relaxed">
          Chúng tôi hiểu người tặng và người nhận hoa đều không muốn chia sẻ đường link sản phẩm vì dễ lộ giá tiền. Chỉ cần đăng một bức ảnh bó hoa hoặc vài dòng cảm nhận kèm hashtag <strong className="text-[#2D3A2E]">#SaigonBloom</strong> lên mạng xã hội, gửi minh chứng tại đây để nhận ngay mã ưu đãi <strong className="text-[#A64B3C]">15%</strong> cho lần mua tiếp theo!
        </p>
      </div>

      {/* 3 Simple Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 border-y border-[#E4D9C7] divide-y md:divide-y-0 md:divide-x divide-[#E4D9C7]">
        {[
          { step: 'Bước 01', title: 'Chụp ảnh & Đăng bài', desc: 'Đăng ảnh bó hoa hoặc cảm nhận lên Facebook, Instagram, TikTok kèm hashtag #SaigonBloom (tuyệt đối không cần gắn link giá).' },
          { step: 'Bước 02', title: 'Gửi minh chứng tại đây', desc: 'Dán đường dẫn bài viết công khai hoặc tải ảnh chụp màn hình bài đăng lên biểu mẫu bên dưới.' },
          { step: 'Bước 03', title: 'Nhận Voucher 15% tự động', desc: 'Admin duyệt nhanh trong 1 chạm → Mã giảm giá 15% (tối đa 100k) tự động gửi thẳng vào Ví Voucher.' },
        ].map((item) => (
          <div key={item.step} className="p-6">
            <div className="font-serif-display italic text-lg text-[#B38844]">{item.step}</div>
            <h3 className="font-serif-display text-xl font-semibold text-[#2D3A2E] mt-1">{item.title}</h3>
            <p className="text-xs text-[#666A60] mt-2 font-light leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {!user ? (
        <div className="bg-white border border-[#E4D9C7] p-10 text-center space-y-4">
          <p className="font-serif-display text-2xl text-[#2D3A2E]">Đăng nhập để gửi minh chứng & nhận Voucher vào ví</p>
          <Link to="/login" className="inline-block px-6 py-3 rounded-full bg-[#2D3A2E] text-white text-sm font-medium">
            Đăng nhập ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submit Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white border border-[#E4D9C7] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">Nộp minh chứng chia sẻ</h2>
              <Link to="/vouchers" className="text-xs text-[#A64B3C] underline">Xem Ví Voucher →</Link>
            </div>

            {notice && (
              <div className="p-3 bg-[#F3ECE0] border border-[#D8C8AE] text-xs text-[#2D3A2E]">{notice}</div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Nền tảng</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as 'facebook' | 'instagram' | 'tiktok')}
                  className="w-full px-3 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
                >
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                  <option value="tiktok">TikTok</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Mã đơn (nếu có)</label>
                <input
                  type="text"
                  value={orderCode}
                  onChange={(e) => setOrderCode(e.target.value)}
                  placeholder="SB-2026-0002"
                  className="w-full px-3 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Link bài viết có #SaigonBloom</label>
              <input
                type="url"
                value={postUrl}
                onChange={(e) => setPostUrl(e.target.value)}
                placeholder="https://facebook.com/..."
                className="w-full px-3 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2D3A2E] mb-1">Hoặc tải ảnh chụp màn hình bài đăng</label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#C9B99F] bg-[#FBF7F0] text-xs text-[#2D3A2E] cursor-pointer hover:bg-[#F3ECE0]">
                <Upload className="w-4 h-4" strokeWidth={1.5} />
                <span>{file ? file.name : 'Chọn ảnh chụp màn hình'}</span>
                <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="hidden" />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-[#FBF7F0] text-sm font-medium transition cursor-pointer"
            >
              {submitting ? 'Đang gửi...' : 'Gửi minh chứng nhận Voucher 15%'}
            </button>
          </form>

          {/* Submission History */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">Lịch sử gửi minh chứng của bạn</h2>
            {shares.length === 0 ? (
              <div className="bg-white border border-[#E4D9C7] p-8 text-center text-sm text-[#666A60]">
                Chưa có lượt gửi minh chứng nào.
              </div>
            ) : (
              shares.map((s) => (
                <div key={s.id} className="bg-white border border-[#E4D9C7] p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="uppercase font-semibold text-[#2D3A2E]">{s.platform}</span>
                      {s.order_code && <span className="text-[#8E8A7E]">• Đơn {s.order_code}</span>}
                      <span
                        className={`px-2 py-0.5 text-[11px] font-medium ${
                          s.status === 'approved'
                            ? 'bg-[#E6EFE6] text-[#2D3A2E]'
                            : s.status === 'rejected'
                              ? 'bg-[#FBECE8] text-[#A64B3C]'
                              : 'bg-[#F6EDD9] text-[#6E501E]'
                        }`}
                      >
                        {s.status === 'approved' ? 'Đã duyệt' : s.status === 'rejected' ? 'Từ chối' : 'Đang chờ duyệt'}
                      </span>
                    </div>
                    {s.post_url && (
                      <a href={s.post_url} target="_blank" rel="noreferrer" className="text-xs text-[#666A60] underline block truncate max-w-md">
                        {s.post_url}
                      </a>
                    )}
                    {s.admin_note && <p className="text-xs text-[#7A7C70] italic">{s.admin_note}</p>}
                  </div>

                  {s.issued_voucher_code && (
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(s.issued_voucher_code!);
                        setCopied(s.issued_voucher_code!);
                        setTimeout(() => setCopied(''), 1500);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F3ECE0] border border-[#B38844] text-xs font-bold text-[#2D3A2E] cursor-pointer"
                    >
                      <span>{s.issued_voucher_code}</span>
                      {copied === s.issued_voucher_code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
