import { useEffect, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Check, Copy, ShoppingBag, Upload } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';

interface ScanResult {
  uploadedImageUrl: string;
  analysis: {
    flowerName: string;
    scientificName: string;
    meaning: string;
    occasions: string[];
    colorTone: string;
    cardMessageSuggestion: string;
    isFlower?: boolean;
    mode: 'gemini' | 'demo_fallback';
    modelUsed?: string;
  };
  recommendedProducts: Product[];
  recommendedAddons: Product[];
}

const SAMPLE_FLOWERS = [
  { label: 'Hoa Hồng Đỏ', hint: 'rose red', img: '/images/flowers/p01-red-rose.jpg' },
  { label: 'Hướng Dương', hint: 'sunflower', img: '/images/flowers/p02-sunflower.jpg' },
  { label: 'Tulip Trắng', hint: 'tulip', img: '/images/flowers/p04-tulip.jpg' },
  { label: 'Cẩm Tú Cầu', hint: 'hydrangea', img: '/images/flowers/p08-hydrangea.jpg' },
];

function getGuestId(): string {
  let id = localStorage.getItem('sb_guest_id');
  if (!id) {
    id = `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('sb_guest_id', id);
  }
  return id;
}

export function AiScanPage() {
  const { user } = useAuth();
  const { addItem } = useCart();

  const [quota, setQuota] = useState<{ unlimited: boolean; remaining: number | null; limit: number | null }>({
    unlimited: Boolean(user),
    remaining: 3,
    limit: 3,
  });
  const [preview, setPreview] = useState<string>('');
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [limitReached, setLimitReached] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const loadQuota = () => {
    api
      .get('/ai-scan/quota', { headers: { 'x-guest-id': getGuestId() } })
      .then((res) => {
        setQuota(res.data);
        setLimitReached(!res.data.unlimited && res.data.remaining === 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadQuota();
  }, [user]);

  const submitBlob = async (file: File, hint = '') => {
    setError('');
    setScanning(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append('image', file);
      if (hint) form.append('hint', hint);

      const res = await api.post('/ai-scan', form, {
        headers: { 'x-guest-id': getGuestId(), 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data);
      if (res.data.quota) setQuota(res.data.quota);
    } catch (err: unknown) {
      const resp = (err as { response?: { status?: number; data?: { message?: string; code?: string } } })?.response;
      if (resp?.status === 429 || resp?.data?.code === 'GUEST_LIMIT_REACHED') {
        setLimitReached(true);
      }
      setError(resp?.data?.message || 'Không thể phân tích ảnh lúc này.');
    } finally {
      setScanning(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    submitBlob(file);
  };

  const handleSampleClick = async (sample: (typeof SAMPLE_FLOWERS)[number]) => {
    setPreview(sample.img);
    const resp = await fetch(sample.img);
    const blob = await resp.blob();
    const file = new File([blob], `${sample.hint.replace(/\s+/g, '-')}.jpg`, { type: 'image/jpeg' });
    submitBlob(file, sample.hint);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      {/* Editorial Page Header */}
      <div className="max-w-2xl space-y-3">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#A64B3C] font-semibold">
          Công cụ miễn phí • Tự điển hoa tươi
        </div>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#2D3A2E] leading-tight">
          Tra cứu ý nghĩa loài hoa qua ảnh
        </h1>
        <p className="text-sm text-[#666A60] font-light leading-relaxed">
          Bắt gặp một loài hoa đẹp ngoài phố hay trên mạng xã hội? Hãy tải ảnh lên để hiểu tên gọi, thông điệp ẩn sau cánh hoa và khám phá ngay các bó hoa tương tự có sẵn tại SaigonBloom.
        </p>

        <div className="pt-1">
          {quota.unlimited ? (
            <span className="inline-block px-3.5 py-1 bg-[#EAE3D5] text-[#2D3A2E] text-xs font-medium">
              Thành viên SaigonBloom — Sử dụng không giới hạn mỗi ngày
            </span>
          ) : (
            <span className="inline-block px-3.5 py-1 bg-[#F6EDD9] border border-[#E4D9C7] text-[#6E501E] text-xs font-medium">
              Khách vãng lai: còn <strong>{quota.remaining ?? 0}/{quota.limit ?? 3}</strong> lượt miễn phí hôm nay •{' '}
              <Link to="/login" className="underline text-[#A64B3C]">Đăng nhập để dùng không giới hạn</Link>
            </span>
          )}
        </div>
      </div>

      {/* Upload & Sample Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E4D9C7] p-6 space-y-5">
          <label className="block border border-dashed border-[#C9B99F] bg-[#FBF7F0] hover:bg-[#F3ECE0] transition p-8 text-center cursor-pointer">
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" disabled={scanning} />
            {preview ? (
              <img src={preview} alt="Ảnh hoa tải lên" className="w-full h-56 object-cover mb-3 border border-[#E4D9C7]" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#EFE8DC] text-[#2D3A2E] flex items-center justify-center mx-auto mb-3">
                <Camera className="w-5 h-5" strokeWidth={1.5} />
              </div>
            )}
            <div className="text-sm font-medium text-[#2D3A2E] inline-flex items-center gap-1.5">
              <Upload className="w-4 h-4" strokeWidth={1.6} />
              {scanning ? 'Đang nhận diện loài hoa...' : preview ? 'Chọn bức ảnh hoa khác' : 'Tải ảnh hoa từ máy hoặc chụp trực tiếp'}
            </div>
            <p className="text-xs text-[#7A7C70] mt-1 font-light">Hỗ trợ JPG, PNG, WEBP tối đa 8MB</p>
          </label>

          {/* Popular Flower Quick Picker */}
          <div className="space-y-2.5 pt-2 border-t border-[#EFE8DC]">
            <div className="text-xs text-[#666A60] font-medium">Hoặc chọn nhanh một loài hoa phổ biến:</div>
            <div className="grid grid-cols-4 gap-2">
              {SAMPLE_FLOWERS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  disabled={scanning}
                  onClick={() => handleSampleClick(s)}
                  className="group text-left cursor-pointer"
                >
                  <div className="aspect-square overflow-hidden border border-[#E4D9C7] group-hover:border-[#A64B3C] transition">
                    <img src={s.img} alt={s.label} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[11px] text-[#5A6056] mt-1 truncate">{s.label}</div>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3.5 bg-[#FBECE8] border border-[#A64B3C]/40 text-xs text-[#8C3D30] space-y-2">
              <p>{error}</p>
              {limitReached && (
                <Link to="/login" className="inline-block font-semibold underline">
                  Đăng nhập miễn phí ngay →
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Botanical Specimen Result */}
        <div className="lg:col-span-7">
          {!result && !scanning && (
            <div className="bg-[#F3ECE0] border border-[#E4D9C7] p-10 text-center space-y-3">
              <div className="font-serif-display text-2xl text-[#2D3A2E] italic">
                “Mỗi loài hoa mang một ngôn ngữ riêng...”
              </div>
              <p className="text-xs text-[#666A60] max-w-md mx-auto font-light leading-relaxed">
                Hãy tải lên một bức ảnh bên trái hoặc nhấn chọn một bông hoa mẫu — hệ thống sẽ giải mã ý nghĩa và gợi ý bó hoa kèm quà tặng phù hợp nhất.
              </p>
            </div>
          )}

          {scanning && (
            <div className="bg-white border border-[#E4D9C7] p-12 text-center space-y-2">
              <div className="font-serif-display text-2xl text-[#2D3A2E] animate-pulse">
                Đang tra cứu cánh hoa & ngôn ngữ loài hoa...
              </div>
              <p className="text-xs text-[#7A7C70]">Vui lòng chờ trong giây lát</p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Botanical Card */}
              <div className="bg-white border border-[#E4D9C7] p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EFE8DC] pb-4">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-[#B38844] font-semibold">
                      Kết quả phân tích loài hoa
                    </div>
                    <h2 className="font-serif-display text-3xl font-semibold text-[#2D3A2E] mt-1">
                      {result.analysis.flowerName}
                    </h2>
                    <div className="font-serif-display italic text-sm text-[#7A7C70]">
                      {result.analysis.scientificName}
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-[#F3ECE0] text-xs text-[#2D3A2E] border border-[#E4D9C7]">
                    Tông {result.analysis.colorTone}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs uppercase tracking-wider text-[#8E8A7E] font-medium">Ý nghĩa loài hoa</div>
                  <p className="text-sm text-[#2D3A2E] leading-relaxed font-light">{result.analysis.meaning}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {result.analysis.occasions.map((occ) => (
                    <span key={occ} className="px-3 py-1 bg-[#FBF7F0] border border-[#E4D9C7] text-xs text-[#2D3A2E]">
                      Dịp: {occ}
                    </span>
                  ))}
                </div>

                <div className="bg-[#F6F0E4] border border-[#E4D9C7] p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#A64B3C] font-semibold">
                      Lời chúc gợi ý in thiệp QR
                    </div>
                    <p className="text-sm italic text-[#2D3A2E] mt-1">"{result.analysis.cardMessageSuggestion}"</p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(result.analysis.cardMessageSuggestion);
                      setCopiedMsg(true);
                      setTimeout(() => setCopiedMsg(false), 1500);
                    }}
                    className="p-2 bg-white border border-[#E4D9C7] text-[#2D3A2E] hover:border-[#2D3A2E] shrink-0 cursor-pointer"
                    title="Sao chép lời chúc"
                  >
                    {copiedMsg ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Matching Bouquets (Cross-sell / Conversion) */}
              <div className="space-y-3">
                <h3 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">
                  Bó hoa tương ứng đang có sẵn hôm nay
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {result.recommendedProducts.map((p) => (
                    <div key={p.id} className="bg-white border border-[#E4D9C7] flex flex-col">
                      <Link to={`/products/${p.slug}`} className="aspect-[4/4] overflow-hidden block bg-[#EFE8DC]">
                        <img src={p.image_url} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition duration-500" />
                      </Link>
                      <div className="p-3.5 flex-1 flex flex-col">
                        <Link to={`/products/${p.slug}`} className="font-serif-display text-lg font-semibold text-[#2D3A2E] hover:text-[#A64B3C] leading-snug">
                          {p.name}
                        </Link>
                        <div className="mt-auto pt-3 flex items-center justify-between">
                          <span className="text-sm font-semibold text-[#2D3A2E]">{formatVnd(p.price)}</span>
                          <button
                            onClick={() => addItem(p, 1)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#2D3A2E] text-white text-[11px] hover:bg-[#1E281F] cursor-pointer"
                          >
                            <ShoppingBag className="w-3 h-3" /> Chọn
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add-on Gifts */}
              {result.recommendedAddons.length > 0 && (
                <div className="bg-[#F3ECE0] border border-[#E4D9C7] p-4 space-y-3">
                  <div className="text-xs uppercase tracking-wider font-semibold text-[#2D3A2E]">
                    Quà tặng gợi ý gửi kèm cho trọn vẹn cảm xúc
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.recommendedAddons.map((a) => (
                      <div key={a.id} className="bg-white border border-[#E4D9C7] p-2.5 flex items-center gap-3">
                        <img src={a.image_url} alt={a.name} className="w-14 h-14 object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-[#2D3A2E] truncate">{a.name}</div>
                          <div className="text-xs font-semibold text-[#A64B3C] mt-0.5">{formatVnd(a.price)}</div>
                        </div>
                        <button
                          onClick={() => addItem(a, 1)}
                          className="px-3 py-1.5 rounded-full border border-[#2D3A2E] text-[#2D3A2E] hover:bg-[#2D3A2E] hover:text-white text-[11px] transition cursor-pointer shrink-0"
                        >
                          + Kèm
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
