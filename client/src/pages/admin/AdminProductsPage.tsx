import { useEffect, useState } from 'react';
import { api, formatVnd } from '../../lib/api';

interface AdminProduct {
  id: number;
  name: string;
  price: number;
  stock: number;
  image_url: string;
  is_addon: boolean;
  is_flash_sale: boolean;
  flash_sale_price: number | null;
  flash_sale_stock: number;
}

export function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [notice, setNotice] = useState('');

  const load = () => {
    api.get('/admin/products').then((res) => setProducts(res.data.products || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const saveProduct = async (p: AdminProduct) => {
    await api.patch(`/admin/products/${p.id}`, {
      price: p.price,
      stock: p.stock,
      is_flash_sale: p.is_flash_sale,
      flash_sale_price: p.is_flash_sale ? p.flash_sale_price || Math.round(p.price * 0.65) : null,
      flash_sale_stock: p.flash_sale_stock,
    });
    setNotice(`Đã lưu cấu hình cho "${p.name}".`);
    load();
  };

  const updateLocal = (id: number, patch: Partial<AdminProduct>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">Tối ưu tồn kho tươi sống</div>
        <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E] mt-1">
          Sản phẩm & Bật/Tắt Flash Sale cuối ngày
        </h1>
      </div>

      {notice && <div className="p-3.5 bg-[#E6EFE6] border border-[#2D3A2E]/30 text-xs text-[#2D3A2E]">{notice}</div>}

      <div className="bg-white border border-[#E4D9C7] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F3ECE0] border-b border-[#E4D9C7] text-[#2D3A2E]">
            <tr>
              <th className="p-3.5">Sản phẩm</th>
              <th className="p-3.5">Giá gốc</th>
              <th className="p-3.5">Tồn kho</th>
              <th className="p-3.5">Giải cứu cuối ngày</th>
              <th className="p-3.5">Giá giải cứu</th>
              <th className="p-3.5">SL giải cứu</th>
              <th className="p-3.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0E8DA]">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <img src={p.image_url} alt={p.name} className="w-10 h-10 object-cover shrink-0" />
                    <div>
                      <div className="font-medium text-[#2D3A2E]">{p.name}</div>
                      {p.is_addon && <span className="text-[10px] text-[#B38844]">Quà bán kèm</span>}
                    </div>
                  </div>
                </td>
                <td className="p-3.5">{formatVnd(p.price)}</td>
                <td className="p-3.5">
                  <input
                    type="number"
                    value={p.stock}
                    onChange={(e) => updateLocal(p.id, { stock: Number(e.target.value) })}
                    className="w-16 px-2 py-1 bg-[#FBF7F0] border border-[#D8C8AE]"
                  />
                </td>
                <td className="p-3.5">
                  {!p.is_addon && (
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={p.is_flash_sale}
                        onChange={(e) =>
                          updateLocal(p.id, {
                            is_flash_sale: e.target.checked,
                            flash_sale_price: p.flash_sale_price || Math.round(p.price * 0.65),
                            flash_sale_stock: p.flash_sale_stock || 5,
                          })
                        }
                        className="accent-[#A64B3C]"
                      />
                      <span className={p.is_flash_sale ? 'text-[#A64B3C] font-semibold' : 'text-[#7A7C70]'}>
                        {p.is_flash_sale ? 'Đang bật' : 'Tắt'}
                      </span>
                    </label>
                  )}
                </td>
                <td className="p-3.5">
                  {!p.is_addon && p.is_flash_sale && (
                    <input
                      type="number"
                      value={p.flash_sale_price || 0}
                      onChange={(e) => updateLocal(p.id, { flash_sale_price: Number(e.target.value) })}
                      className="w-24 px-2 py-1 bg-[#FBF7F0] border border-[#D8C8AE]"
                    />
                  )}
                </td>
                <td className="p-3.5">
                  {!p.is_addon && p.is_flash_sale && (
                    <input
                      type="number"
                      value={p.flash_sale_stock}
                      onChange={(e) => updateLocal(p.id, { flash_sale_stock: Number(e.target.value) })}
                      className="w-16 px-2 py-1 bg-[#FBF7F0] border border-[#D8C8AE]"
                    />
                  )}
                </td>
                <td className="p-3.5 text-right">
                  <button
                    onClick={() => saveProduct(p)}
                    className="px-3.5 py-1.5 rounded-full bg-[#2D3A2E] text-white text-[11px] hover:bg-[#1E281F] cursor-pointer"
                  >
                    Lưu
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
