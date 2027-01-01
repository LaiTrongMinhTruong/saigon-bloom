import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ShoppingBag } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';

function computeSessionClock() {
  const now = new Date();
  const h = now.getHours();
  const target = new Date(now);

  if (h >= 17 && h < 20) {
    target.setHours(20, 0, 0, 0);
    const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
    const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
    const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const ss = String(diff % 60).padStart(2, '0');
    return {
      statusLabel: 'Phiên hôm nay kết thúc sau',
      clock: `${hh}:${mm}:${ss}`,
      subNote: 'Giao ngay trong khung 17:00 – 20:00 tại TP.HCM',
      ctaLabel: 'Đặt giải cứu ngay',
    };
  }

  if (h < 17) {
    target.setHours(17, 0, 0, 0);
  } else {
    target.setDate(target.getDate() + 1);
    target.setHours(17, 0, 0, 0);
  }
  const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const ss = String(diff % 60).padStart(2, '0');
  return {
    statusLabel: h < 17 ? 'Bắt đầu giao phiên hôm nay sau' : 'Phiên kế tiếp mở giao sau',
    clock: `${hh}:${mm}:${ss}`,
    subNote: 'Đang mở giữ suất trước — Giao khung 17:00 – 20:00',
    ctaLabel: 'Giữ suất giá cuối ngày',
  };
}

export function FlashSalePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [clockState, setClockState] = useState(computeSessionClock);
  const [addedId, setAddedId] = useState<number | null>(null);
  const { addItem } = useCart();

  useEffect(() => {
    api
      .get('/products?flashSale=1')
      .then((res) => setProducts(res.data.products || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setClockState(computeSessionClock()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      {/* Editorial Banner */}
      <div className="bg-[#F3ECE0] border border-[#E4D9C7] p-7 sm:p-10 flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#A64B3C] font-semibold">
            Hoa tươi cắm nhà • Khung giờ 17:00 – 20:00 mỗi ngày
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#2D3A2E]">
            Giải cứu hoa tươi cuối ngày
          </h1>
          <p className="text-sm text-[#5A6056] font-light leading-relaxed">
            Mỗi cuối ngày, những cành hoa cắt sáng sớm vẫn còn độ tươi 3–4 ngày được tiệm bó giấy kraft mộc với mức giá giảm <strong className="text-[#A64B3C]">30–40%</strong> — vừa tiết kiệm cho khách yêu hoa cắm nhà, vừa giảm lãng phí nông sản tươi sống.
          </p>
        </div>

        <div className="bg-white border border-[#D8C8AE] p-5 text-center space-y-1.5 min-w-[250px]">
          <div className="text-[11px] uppercase tracking-wider text-[#7A7C70] inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#A64B3C]" strokeWidth={1.6} />
            {clockState.statusLabel}
          </div>
          <div className="font-serif-display text-3xl font-bold text-[#A64B3C] tracking-widest">
            {clockState.clock}
          </div>
          <div className="text-[11px] text-[#666A60] font-light">{clockState.subNote}</div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-80 bg-[#EFE8DC] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => {
            const flashPrice = p.flash_sale_price || p.price;
            const discountPct = Math.round(((p.price - flashPrice) / p.price) * 100);
            const stockPct = Math.min(100, Math.round((p.flash_sale_stock / 10) * 100));

            return (
              <div key={p.id} className="vintage-card flex flex-col">
                <Link to={`/products/${p.slug}`} className="relative aspect-[4/4] bg-[#EFE8DC] overflow-hidden block">
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition duration-500" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#A64B3C] text-white text-xs font-medium">
                    Giảm {discountPct}%
                  </span>
                </Link>
                <div className="p-4 flex-1 flex flex-col space-y-3">
                  <div>
                    <Link to={`/products/${p.slug}`} className="font-serif-display text-xl font-semibold text-[#2D3A2E] hover:text-[#A64B3C]">
                      {p.name}
                    </Link>
                    <p className="text-xs text-[#666A60] mt-1 line-clamp-2 font-light">{p.description}</p>
                  </div>

                  {/* Limited Stock Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[#7A7C70]">
                      <span>Suất còn trong ngày</span>
                      <strong className="text-[#A64B3C]">Chỉ còn {p.flash_sale_stock} bó</strong>
                    </div>
                    <div className="h-1.5 bg-[#EFE8DC] overflow-hidden">
                      <div className="h-full bg-[#A64B3C]" style={{ width: `${stockPct}%` }} />
                    </div>
                  </div>

                  <div className="mt-auto pt-2 flex items-baseline gap-2">
                    <span className="text-lg font-bold text-[#A64B3C]">{formatVnd(flashPrice)}</span>
                    <span className="text-xs text-[#9A968A] line-through">{formatVnd(p.price)}</span>
                  </div>

                  <button
                    disabled={p.flash_sale_stock <= 0}
                    onClick={() => {
                      addItem(p, 1, true);
                      setAddedId(p.id);
                      setTimeout(() => setAddedId(null), 1000);
                    }}
                    className="w-full py-2.5 rounded-full bg-[#A64B3C] hover:bg-[#8C3D30] disabled:opacity-40 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                    {addedId === p.id ? 'Đã thêm giá cuối ngày' : clockState.ctaLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
