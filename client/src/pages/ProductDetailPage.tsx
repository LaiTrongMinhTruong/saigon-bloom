import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingBag } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [addons, setAddons] = useState<Product[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<number[]>([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${slug}`)
      .then((res) => {
        setProduct(res.data.product);
        setAddons(res.data.addons || []);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-[#666A60]">Đang tải chi tiết bó hoa...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif-display text-3xl text-[#2D3A2E]">Không tìm thấy bó hoa</h1>
        <Link to="/products" className="inline-block px-5 py-2.5 rounded-full bg-[#2D3A2E] text-white text-sm">
          Quay lại bộ sưu tập
        </Link>
      </div>
    );
  }

  const toggleAddon = (id: number) => {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBuy = (goCheckout: boolean) => {
    addItem(product, qty);
    for (const id of selectedAddons) {
      const a = addons.find((x) => x.id === id);
      if (a) addItem(a, 1);
    }
    if (goCheckout) navigate('/checkout');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Link to="/products" className="inline-flex items-center gap-1.5 text-xs text-[#666A60] hover:text-[#2D3A2E]">
        <ArrowLeft className="w-3.5 h-3.5" /> Quay lại bộ sưu tập
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Framed Photography */}
        <div className="lg:col-span-6 bg-white border border-[#E4D9C7] p-3">
          <div className="aspect-[4/5] bg-[#EFE8DC] overflow-hidden">
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="pt-3 px-1 flex items-center justify-between text-[11px] text-[#7A7C70] italic">
            <span>Tông màu: {product.color_tone}</span>
            <span>Ảnh thực tế sẽ được gửi duyệt trước khi giao</span>
          </div>
        </div>

        {/* Details & Cross-sell */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-[#E4D9C7] pb-5">
            <div className="flex flex-wrap gap-2 text-[11px] text-[#B38844] uppercase tracking-wider font-semibold">
              {product.occasions.map((o) => (
                <span key={o}>{o}</span>
              ))}
            </div>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#2D3A2E] leading-tight">
              {product.name}
            </h1>
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-2xl font-bold text-[#A64B3C]">{formatVnd(product.price)}</span>
              {product.original_price && product.original_price > product.price && (
                <span className="text-sm text-[#9A968A] line-through">{formatVnd(product.original_price)}</span>
              )}
            </div>
          </div>

          <div className="space-y-3 text-sm text-[#565B52] font-light leading-relaxed">
            <p>{product.description}</p>
            <div className="bg-[#F3ECE0] border border-[#E4D9C7] p-4 space-y-1">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[#2D3A2E]">Ý nghĩa loài hoa</div>
              <p className="text-xs text-[#4F554C] italic leading-relaxed">“{product.meaning}”</p>
            </div>
          </div>

          {/* Add-on Gifts (Cross-sell) */}
          {addons.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs uppercase tracking-wider font-semibold text-[#2D3A2E]">
                Chọn thêm quà gửi kèm (Tăng trọn vẹn cảm xúc)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {addons.map((a) => {
                  const active = selectedAddons.includes(a.id);
                  return (
                    <button
                      type="button"
                      key={a.id}
                      onClick={() => toggleAddon(a.id)}
                      className={`p-2.5 border text-left flex items-center gap-3 transition cursor-pointer ${
                        active ? 'bg-[#F3ECE0] border-[#2D3A2E]' : 'bg-white border-[#E4D9C7] hover:border-[#C9B99F]'
                      }`}
                    >
                      <img src={a.image_url} alt={a.name} className="w-12 h-12 object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-[#2D3A2E] truncate">{a.name}</div>
                        <div className="text-xs text-[#A64B3C] font-semibold">+{formatVnd(a.price)}</div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${active ? 'bg-[#2D3A2E] border-[#2D3A2E] text-white' : 'border-[#C9B99F]'}`}>
                        {active && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-[#D8C8AE] bg-white">
              <button onClick={() => setQty((n) => Math.max(1, n - 1))} className="px-3.5 py-2.5 text-sm cursor-pointer">−</button>
              <span className="px-4 text-sm font-medium">{qty}</span>
              <button onClick={() => setQty((n) => n + 1)} className="px-3.5 py-2.5 text-sm cursor-pointer">+</button>
            </div>

            <button
              onClick={() => handleBuy(false)}
              className="flex-1 py-3 px-5 rounded-full border border-[#2D3A2E] text-[#2D3A2E] hover:bg-[#F3ECE0] text-sm font-medium inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.6} /> Thêm vào giỏ
            </button>

            <button
              onClick={() => handleBuy(true)}
              className="flex-1 py-3 px-5 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-[#FBF7F0] text-sm font-medium transition cursor-pointer"
            >
              Đặt giao ngay TP.HCM
            </button>
          </div>

          <ul className="text-xs text-[#666A60] space-y-1.5 pt-3 border-t border-[#E4D9C7] font-light">
            <li>• Chỉ giao nội & ngoại thành TP.HCM (hỏa tốc 2–4 giờ), miễn phí ship đơn từ 500.000đ.</li>
            <li>• Đính kèm miễn phí Thiệp điện tử QR ẩn giá tiền và gửi ảnh thật duyệt trước khi giao.</li>
            <li>• Cam kết đổi mới miễn phí trong 2 giờ hoặc hoàn tiền 100% nếu hoa không đạt chuẩn.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
