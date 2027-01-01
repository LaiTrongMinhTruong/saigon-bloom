import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingBag } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';

const OCCASIONS = ['Tất cả', 'Sinh nhật', 'Tỏ tình–Kỷ niệm', 'Xin lỗi', 'Khai trương', 'Cảm ơn'];
const TONES = ['Tất cả', 'Đỏ nồng nàn', 'Hồng pastel', 'Vàng rực rỡ', 'Trắng tinh khôi'];

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [occasion, setOccasion] = useState('Tất cả');
  const [tone, setTone] = useState('Tất cả');
  const [sort, setSort] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [addedId, setAddedId] = useState<number | null>(null);
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ addon: '0' });
    if (q.trim()) params.set('q', q.trim());
    if (occasion !== 'Tất cả') params.set('occasion', occasion);
    if (tone !== 'Tất cả') params.set('tone', tone);

    api
      .get(`/products?${params.toString()}`)
      .then((res) => setProducts(res.data.products || []))
      .finally(() => setLoading(false));
  }, [q, occasion, tone]);

  const sorted = useMemo(() => {
    const arr = [...products];
    if (sort === 'price_asc') arr.sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') arr.sort((a, b) => b.price - a.price);
    return arr;
  }, [products, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4D9C7] pb-6">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">SaigonBloom Atelier</div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#2D3A2E] mt-1">
            Bộ sưu tập hoa tươi
          </h1>
        </div>
        <div className="text-xs text-[#666A60]">
          Đang hiển thị <strong>{sorted.length}</strong> mẫu hoa cắt mới mỗi sáng
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#E4D9C7] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#8E8A7E] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.6} />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm hoa hồng, hướng dương, tulip, ý nghĩa..."
              className="w-full pl-10 pr-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm focus:outline-none focus:border-[#2D3A2E]"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>Tông màu: {t}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as 'default' | 'price_asc' | 'price_desc')}
              className="w-full px-3.5 py-2.5 bg-[#FBF7F0] border border-[#D8C8AE] text-sm"
            >
              <option value="default">Sắp xếp: Nổi bật</option>
              <option value="price_asc">Giá: Thấp đến Cao</option>
              <option value="price_desc">Giá: Cao đến Thấp</option>
            </select>
          </div>
        </div>

        {/* Occasion Pills */}
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              onClick={() => setOccasion(occ)}
              className={`px-3.5 py-1.5 rounded-full text-xs transition cursor-pointer ${
                occasion === occ
                  ? 'bg-[#2D3A2E] text-[#FBF7F0] font-medium'
                  : 'bg-[#F3ECE0] text-[#5A6056] hover:bg-[#E8DEC9]'
              }`}
            >
              {occ}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[3/4] bg-[#EFE8DC] animate-pulse" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="bg-white border border-[#E4D9C7] p-12 text-center text-sm text-[#666A60]">
          Không tìm thấy bó hoa phù hợp bộ lọc. Bạn thử đổi tông màu hoặc bấm vào Bé Cúc ở góc phải để được gợi ý nhé!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sorted.map((p) => (
            <article key={p.id} className="vintage-card flex flex-col">
              <Link to={`/products/${p.slug}`} className="relative aspect-[4/5] bg-[#EFE8DC] overflow-hidden block">
                <img src={p.image_url} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition duration-700" />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#FBF7F0]/90 text-[11px] text-[#2D3A2E] border border-[#E4D9C7]">
                  {p.color_tone}
                </span>
                {p.is_flash_sale && p.flash_sale_stock > 0 && (
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#A64B3C] text-white text-[10px] tracking-wide">
                    Có suất Giải cứu cuối ngày
                  </span>
                )}
              </Link>
              <div className="p-4 flex-1 flex flex-col">
                <div className="text-[11px] text-[#8E8A7E]">{p.occasions.slice(0, 2).join(' • ')}</div>
                <Link to={`/products/${p.slug}`} className="font-serif-display text-xl font-semibold text-[#2D3A2E] hover:text-[#A64B3C] mt-1 leading-snug">
                  {p.name}
                </Link>
                <p className="text-xs text-[#666A60] mt-1.5 line-clamp-2 font-light">{p.meaning}</p>
                <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#F0E8DA]">
                  <div>
                    <div className="text-base font-semibold text-[#2D3A2E]">{formatVnd(p.price)}</div>
                    {p.original_price && p.original_price > p.price && (
                      <div className="text-[11px] text-[#9A968A] line-through">{formatVnd(p.original_price)}</div>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      addItem(p, 1);
                      setAddedId(p.id);
                      setTimeout(() => setAddedId(null), 1000);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                      addedId === p.id
                        ? 'bg-[#A64B3C] text-white'
                        : 'bg-[#F3ECE0] text-[#2D3A2E] hover:bg-[#2D3A2E] hover:text-white'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                    {addedId === p.id ? 'Đã thêm' : 'Chọn mua'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
