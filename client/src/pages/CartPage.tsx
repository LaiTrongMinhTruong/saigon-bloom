import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatVnd } from '../lib/api';

export function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const shipping = subtotal >= 500000 || subtotal === 0 ? 0 : 30000;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E]">Giỏ hoa của bạn</h1>

      {items.length === 0 ? (
        <div className="bg-white border border-[#E4D9C7] p-12 text-center space-y-4">
          <p className="font-serif-display text-2xl text-[#2D3A2E]">Giỏ hoa đang trống</p>
          <p className="text-xs text-[#666A60]">Hãy khám phá bộ sưu tập hoa tươi cắt sáng sớm hoặc dùng Bé Cúc gợi ý nhé.</p>
          <Link to="/products" className="inline-block px-6 py-3 rounded-full bg-[#2D3A2E] text-white text-sm font-medium">
            Xem bộ sưu tập hoa
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-3">
            {items.map((item) => (
              <div key={item.product.id} className="bg-white border border-[#E4D9C7] p-4 flex gap-4 items-center">
                <img src={item.product.image_url} alt={item.product.name} className="w-20 h-24 object-cover shrink-0 bg-[#EFE8DC]" />
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product.slug}`} className="font-serif-display text-xl font-semibold text-[#2D3A2E] hover:text-[#A64B3C]">
                    {item.product.name}
                  </Link>
                  <div className="text-sm font-semibold text-[#A64B3C] mt-1">
                    {formatVnd(item.unitPrice)}
                    {item.unitPrice < item.product.price && (
                      <span className="ml-2 text-xs text-[#8E8A7E] line-through font-normal">
                        {formatVnd(item.product.price)}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="inline-flex items-center border border-[#D8C8AE]">
                      <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="px-2.5 py-1 text-xs cursor-pointer">−</button>
                      <span className="px-3 text-xs font-medium">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="px-2.5 py-1 text-xs cursor-pointer">+</button>
                    </div>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="text-xs text-[#8E8A7E] hover:text-[#A64B3C] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Xóa
                    </button>
                  </div>
                </div>
                <div className="text-right font-semibold text-sm text-[#2D3A2E] shrink-0">
                  {formatVnd(item.unitPrice * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 bg-white border border-[#E4D9C7] p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#2D3A2E]">Tóm tắt đơn hoa</h2>
            <div className="space-y-2 text-sm text-[#565B52] border-b border-[#EFE8DC] pb-4">
              <div className="flex justify-between">
                <span>Tạm tính</span>
                <span>{formatVnd(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Giao hỏa tốc TP.HCM</span>
                <span>{shipping === 0 ? 'Miễn phí' : formatVnd(shipping)}</span>
              </div>
              {shipping > 0 && (
                <div className="text-[11px] text-[#B38844]">
                  Mua thêm {formatVnd(500000 - subtotal)} để được miễn phí giao hỏa tốc nội thành TP.HCM.
                </div>
              )}
            </div>
            <div className="flex justify-between items-baseline">
              <span className="font-medium text-[#2D3A2E]">Tổng cộng</span>
              <span className="font-serif-display text-2xl font-bold text-[#A64B3C]">{formatVnd(subtotal + shipping)}</span>
            </div>
            <Link
              to="/checkout"
              className="block w-full text-center py-3 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-[#FBF7F0] text-sm font-medium transition"
            >
              Tiến hành đặt hàng & Thanh toán 100%
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
