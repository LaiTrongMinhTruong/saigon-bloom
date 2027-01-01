import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import type { Voucher } from '../types';

const SOURCE_LABEL: Record<Voucher['source'], string> = {
  system: 'Ưu đãi cửa hàng',
  social_share: 'Thưởng Share #SaigonBloom',
  early_bird: 'Ưu đãi đặt sớm Sổ nhắc dịp',
};

export function VouchersPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    api.get('/vouchers').then((res) => setVouchers(res.data.vouchers || [])).catch(() => {});
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">Kho ưu đãi</div>
          <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E] mt-1">Ví Voucher SaigonBloom</h1>
        </div>
        <Link to="/share-voucher" className="text-sm text-[#A64B3C] underline underline-offset-4">
          Chia sẻ #SaigonBloom kiếm thêm mã 15% →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {vouchers.map((v) => (
          <div
            key={v.id}
            className={`bg-white border border-[#E4D9C7] p-5 flex items-center justify-between gap-4 ${
              v.is_used ? 'opacity-50' : ''
            }`}
          >
            <div className="space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-[#B38844] font-semibold">
                {SOURCE_LABEL[v.source]}
              </div>
              <div className="font-serif-display text-2xl font-bold text-[#2D3A2E]">
                {v.discount_type === 'percent' ? `Giảm ${v.discount_value}%` : `Giảm ${formatVnd(v.discount_value)}`}
              </div>
              <div className="text-xs text-[#666A60] font-light">
                Đơn tối thiểu {formatVnd(v.min_order_value)}
                {v.max_discount && v.discount_type === 'percent' ? ` • Tối đa ${formatVnd(v.max_discount)}` : ''}
              </div>
              <div className="text-[11px] text-[#8E8A7E]">
                HSD: {new Date(v.expires_at).toLocaleDateString('vi-VN')}
              </div>
            </div>

            <div className="text-right space-y-2 shrink-0">
              <div className="px-3 py-1.5 bg-[#F3ECE0] border border-dashed border-[#B38844] font-mono text-sm font-bold text-[#2D3A2E]">
                {v.code}
              </div>
              {v.is_used ? (
                <div className="text-[11px] text-[#8E8A7E]">Đã sử dụng</div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(v.code).catch(() => {});
                    setCopied(v.code);
                    setTimeout(() => setCopied(''), 2000);
                  }}
                  className={`inline-flex items-center gap-1 text-xs font-medium cursor-pointer transition ${
                    copied === v.code ? 'text-[#2D3A2E] font-semibold' : 'text-[#A64B3C] hover:underline'
                  }`}
                >
                  {copied === v.code ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Đã sao chép!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Sao chép mã
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
