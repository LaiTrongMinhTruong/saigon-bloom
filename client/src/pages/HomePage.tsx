import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [flashProducts, setFlashProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState<number | null>(null);
  const { addItem } = useCart();

  useEffect(() => {
    Promise.all([api.get('/products?addon=0'), api.get('/products?flashSale=1')])
      .then(([allRes, flashRes]) => {
        setProducts((allRes.data.products || []).slice(0, 8));
        setFlashProducts((flashRes.data.products || []).slice(0, 4));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleQuickAdd = (p: Product, flash = false) => {
    addItem(p, 1, flash);
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div>
      {/* Editorial Vintage Hero — Bright, Natural, Photographic */}
      <section className="bg-[#F3ECE0] border-b border-[#E4D9C7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-18 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#A64B3C] font-semibold">
              <span className="w-6 h-[1px] bg-[#A64B3C]" />
              Atelier Hoa Tươi • Nội thành TP.HCM
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[58px] font-semibold text-[#2D3A2E] leading-[1.08]">
              Những bó hoa kể chuyện,{' '}
              <span className="italic font-normal text-[#A64B3C]">tươi nguyên</span> từng khoảnh khắc.
            </h1>

            <p className="text-[#565B52] text-base leading-relaxed max-w-xl font-light">
              Mỗi sáng sớm, hoa được tuyển chọn trực tiếp từ vườn Đà Lạt và cắm tay tại Sài Gòn. Quý khách được <strong className="font-medium text-[#2D3A2E]">xem và duyệt ảnh bó hoa thật trước khi giao</strong>, kèm thiệp điện tử QR giữ trọn riêng tư không lộ giá.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-[#FBF7F0] text-sm font-medium tracking-wide transition"
              >
                Xem bộ sưu tập
                <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
              </Link>
              <Link
                to="/ai-scan"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#2D3A2E]/35 bg-[#FBF7F0] hover:border-[#2D3A2E] text-[#2D3A2E] text-sm font-medium transition"
              >
                Tra cứu loài hoa qua ảnh
              </Link>
            </div>

            {/* Quiet Craft Stats */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#DFD3BF] max-w-lg">
              <div>
                <div className="font-serif-display text-2xl font-bold text-[#2D3A2E]">2–4 giờ</div>
                <div className="text-xs text-[#6E7268] mt-0.5">Giao hỏa tốc TP.HCM</div>
              </div>
              <div>
                <div className="font-serif-display text-2xl font-bold text-[#2D3A2E]">100%</div>
                <div className="text-xs text-[#6E7268] mt-0.5">Duyệt ảnh hoa thật</div>
              </div>
              <div>
                <div className="font-serif-display text-2xl font-bold text-[#2D3A2E]">Hoàn tiền</div>
                <div className="text-xs text-[#6E7268] mt-0.5">Hoặc đổi mới trong 2h</div>
              </div>
            </div>
          </div>

          {/* Editorial Asymmetric Photography Collage */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-end">
            <div className="col-span-8">
              <div className="p-2.5 bg-white border border-[#E4D9C7] shadow-sm">
                <div className="aspect-[4/5] overflow-hidden bg-[#EAE2D6]">
                  <img
                    src="/images/flowers/hero-main.jpg"
                    alt="Bó hoa tươi nghệ thuật SaigonBloom"
                    className="w-full h-full object-cover hover:scale-[1.03] transition duration-700"
                  />
                </div>
                <div className="pt-2.5 px-1 flex items-center justify-between text-[11px] text-[#7A7C70] italic">
                  <span>Bó hoa thủ công cắt sớm</span>
                  <span className="font-serif-display not-italic text-[#2D3A2E]">No. 01 — Đà Lạt</span>
                </div>
              </div>
            </div>
            <div className="col-span-4 space-y-4">
              <div className="p-2 bg-white border border-[#E4D9C7] shadow-xs">
                <div className="aspect-[3/4] overflow-hidden bg-[#EAE2D6]">
                  <img
                    src="/images/flowers/hero-side.jpg"
                    alt="Hoa cắm nhà SaigonBloom"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="bg-[#2D3A2E] text-[#FBF7F0] p-4 border border-[#2D3A2E]">
                <div className="text-[10px] uppercase tracking-[0.2em] text-[#D8C8AE]">Đặc quyền tinh tế</div>
                <p className="font-serif-display text-lg leading-snug mt-1">
                  Thiệp QR ẩn giá & chia sẻ khoảnh khắc nhận ưu đãi 15%
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Editorial Pillars (Clean Typographic Index — No AI Icons) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-[#E4D9C7] divide-y sm:divide-y-0 sm:divide-x divide-[#E4D9C7]">
          {[
            {
              num: '01',
              to: '/ai-scan',
              title: 'Tra cứu ý nghĩa hoa qua ảnh',
              desc: 'Tải một bức ảnh hoa bất kỳ để hiểu thông điệp, dịp tặng phù hợp và tìm mẫu tương tự có sẵn tại tiệm.',
            },
            {
              num: '02',
              to: '/flash-sale',
              title: 'Giải cứu hoa cuối ngày',
              desc: 'Mở bán từ 17h–20h hằng ngày với mức giá giảm 30–40%, dành cho khách yêu hoa cắm nhà và giảm lãng phí.',
            },
            {
              num: '03',
              to: '/reminders',
              title: 'Sổ nhắc dịp đặc biệt',
              desc: 'Lưu sinh nhật người thân, ngày kỷ niệm để nhận thư nhắc trước 3 ngày kèm ưu đãi đặt sớm.',
            },
            {
              num: '04',
              to: '/share-voucher',
              title: 'Chia sẻ tinh tế nhận Voucher',
              desc: 'Đăng ảnh hoa kèm #SaigonBloom không lộ giá tiền để nhận ngay mã ưu đãi 15% cho lần tặng tiếp theo.',
            },
          ].map((item) => (
            <Link
              key={item.num}
              to={item.to}
              className="group p-6 hover:bg-[#F6F0E4] transition flex flex-col justify-between"
            >
              <div>
                <div className="font-serif-display text-2xl italic text-[#B38844]">{item.num}</div>
                <h3 className="font-serif-display text-xl font-semibold text-[#2D3A2E] mt-2 group-hover:text-[#A64B3C] transition">
                  {item.title}
                </h3>
                <p className="text-xs text-[#666A60] mt-2 leading-relaxed font-light">{item.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2D3A2E] mt-4 group-hover:translate-x-1 transition">
                Khám phá <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Curated Collection Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">
              Tuyển chọn trong tuần
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#2D3A2E] mt-1">
              Bộ sưu tập hoa tươi thủ công
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm text-[#2D3A2E] border-b border-[#2D3A2E] pb-0.5 hover:text-[#A64B3C] hover:border-[#A64B3C] transition inline-flex items-center gap-1.5"
          >
            Xem toàn bộ tiệm hoa <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] bg-[#EFE8DC] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <article key={p.id} className="vintage-card flex flex-col">
                <Link to={`/products/${p.slug}`} className="relative aspect-[4/5] bg-[#EFE8DC] overflow-hidden block">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="w-full h-full object-cover hover:scale-105 transition duration-700"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#FBF7F0]/90 text-[11px] tracking-wide text-[#2D3A2E] border border-[#E4D9C7]">
                    {p.color_tone}
                  </span>
                </Link>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-[11px] text-[#8E8A7E] tracking-wide">
                    {p.occasions.slice(0, 2).join(' • ')}
                  </div>
                  <Link
                    to={`/products/${p.slug}`}
                    className="font-serif-display text-xl font-semibold text-[#2D3A2E] hover:text-[#A64B3C] leading-snug mt-1 transition"
                  >
                    {p.name}
                  </Link>
                  <p className="text-xs text-[#666A60] mt-1.5 line-clamp-2 font-light leading-relaxed">{p.meaning}</p>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#F0E8DA]">
                    <div>
                      <div className="text-base font-semibold text-[#2D3A2E]">{formatVnd(p.price)}</div>
                      {p.original_price && p.original_price > p.price && (
                        <div className="text-[11px] text-[#9A968A] line-through">{formatVnd(p.original_price)}</div>
                      )}
                    </div>
                    <button
                      onClick={() => handleQuickAdd(p)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                        addedId === p.id
                          ? 'bg-[#A64B3C] text-white'
                          : 'bg-[#F3ECE0] text-[#2D3A2E] hover:bg-[#2D3A2E] hover:text-[#FBF7F0]'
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
      </section>

      {/* End-of-Day Flash Sale Editorial Section */}
      {flashProducts.length > 0 && (
        <section className="bg-[#F3ECE0] border-y border-[#E4D9C7] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
              <div className="max-w-xl">
                <div className="text-[11px] uppercase tracking-[0.22em] text-[#A64B3C] font-semibold">
                  Khung giờ 17:00 – 20:00 mỗi ngày
                </div>
                <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#2D3A2E] mt-1">
                  Giải cứu hoa tươi cuối ngày
                </h2>
                <p className="text-sm text-[#5E635A] mt-2 font-light leading-relaxed">
                  Thay vì để những cành hoa cắt sớm lỡ hẹn vào cuối buổi, SaigonBloom gói mộc giấy kraft với mức giá giảm 30–40% cho quý khách mang về tự cắm trang trí góc nhà.
                </p>
              </div>
              <Link
                to="/flash-sale"
                className="px-6 py-3 rounded-full bg-[#A64B3C] hover:bg-[#8C3D30] text-[#FBF7F0] text-sm font-medium transition inline-flex items-center gap-2"
              >
                Vào phiên giải cứu <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {flashProducts.map((p) => (
                <div key={p.id} className="bg-white border border-[#E4D9C7] flex flex-col">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#EFE8DC]">
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#A64B3C] text-[#FBF7F0] text-[11px] font-medium">
                      Còn {p.flash_sale_stock} bó
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <Link to={`/products/${p.slug}`} className="font-serif-display text-lg font-semibold text-[#2D3A2E] hover:text-[#A64B3C]">
                      {p.name}
                    </Link>
                    <div className="mt-auto pt-3 flex items-baseline gap-2">
                      <span className="text-base font-bold text-[#A64B3C]">{formatVnd(p.flash_sale_price || p.price)}</span>
                      <span className="text-xs text-[#9A968A] line-through">{formatVnd(p.price)}</span>
                    </div>
                    <button
                      onClick={() => handleQuickAdd(p, true)}
                      className="mt-3 w-full py-2 rounded-full border border-[#A64B3C] text-[#A64B3C] hover:bg-[#A64B3C] hover:text-white text-xs font-medium transition cursor-pointer"
                    >
                      {addedId === p.id ? 'Đã thêm vào giỏ' : 'Đặt giá giải cứu'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trust Manifesto Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
        <div className="bg-white border border-[#E4D9C7] p-8 md:p-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2.5">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#B38844] font-semibold">Cam kết I</div>
            <h3 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">Thanh toán 100% — An tâm 100%</h3>
            <p className="text-sm text-[#666A60] leading-relaxed font-light">
              Không thu tiền từ người nhận quà và loại bỏ rủi ro bom hàng hoa tươi. Đổi mới miễn phí trong 2 giờ hoặc hoàn tiền 100% nếu hoa dập, héo hay trễ hẹn.
            </p>
          </div>
          <div className="space-y-2.5">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#B38844] font-semibold">Cam kết II</div>
            <h3 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">Duyệt ảnh thật trước khi giao</h3>
            <p className="text-sm text-[#666A60] leading-relaxed font-light">
              Hoàn thiện xong, thợ cắm hoa chụp ảnh thực tế gửi lên đơn hàng để quý khách xem và bấm xác nhận trước khi shipper rời tiệm.
            </p>
          </div>
          <div className="space-y-2.5">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#B38844] font-semibold">Cam kết III</div>
            <h3 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">Chuyên biệt tại TP. Hồ Chí Minh</h3>
            <p className="text-sm text-[#666A60] leading-relaxed font-light">
              Chỉ phục vụ nội & ngoại thành TP.HCM giúp chủ động đội ngũ giao hỏa tốc 2–4 giờ, bảo toàn trọn vẹn hương sắc từ kho lạnh đến tay người thương.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
