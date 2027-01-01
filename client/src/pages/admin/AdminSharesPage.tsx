import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

interface AdminShare {
  id: number;
  customer_name: string;
  customer_email: string;
  order_code: string | null;
  platform: string;
  post_url: string | null;
  screenshot_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  issued_voucher_code: string | null;
}

export function AdminSharesPage() {
  const [shares, setShares] = useState<AdminShare[]>([]);
  const [notice, setNotice] = useState('');

  const load = () => {
    api.get('/admin/shares').then((res) => setShares(res.data.shares || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const review = async (id: number, decision: 'approved' | 'rejected') => {
    const res = await api.post(`/admin/shares/${id}/review`, { decision });
    setNotice(res.data.message);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">Marketing UGC & Truyền miệng</div>
        <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E] mt-1">
          Duyệt minh chứng #SaigonBloom (1-click cấp Voucher 15%)
        </h1>
      </div>

      {notice && <div className="p-3.5 bg-[#E6EFE6] border border-[#2D3A2E]/30 text-xs text-[#2D3A2E]">{notice}</div>}

      <div className="space-y-4">
        {shares.map((s) => (
          <div key={s.id} className="bg-white border border-[#E4D9C7] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2">
                <strong className="text-sm text-[#2D3A2E]">{s.customer_name}</strong>
                <span className="uppercase px-2 py-0.5 bg-[#F3ECE0] text-[#2D3A2E]">{s.platform}</span>
                {s.order_code && <span className="font-mono text-[#7A7C70]">Đơn {s.order_code}</span>}
              </div>
              {s.post_url && (
                <a href={s.post_url} target="_blank" rel="noreferrer" className="text-[#A64B3C] underline block">
                  {s.post_url}
                </a>
              )}
              {s.screenshot_url && (
                <img src={s.screenshot_url} alt="Minh chứng" className="w-36 h-24 object-cover border border-[#E4D9C7] mt-2" />
              )}
            </div>

            <div>
              {s.status === 'pending' ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => review(s.id, 'approved')}
                    className="px-4 py-2 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-white text-xs font-medium cursor-pointer"
                  >
                    Duyệt & Phát Voucher 15%
                  </button>
                  <button
                    onClick={() => review(s.id, 'rejected')}
                    className="px-4 py-2 rounded-full border border-[#A64B3C] text-[#A64B3C] text-xs cursor-pointer"
                  >
                    Từ chối
                  </button>
                </div>
              ) : (
                <div className="text-right text-xs">
                  <div className={s.status === 'approved' ? 'text-[#2D3A2E] font-semibold' : 'text-[#A64B3C]'}>
                    {s.status === 'approved' ? 'Đã duyệt' : 'Đã từ chối'}
                  </div>
                  {s.issued_voucher_code && (
                    <div className="font-mono font-bold text-[#B38844] mt-0.5">Mã: {s.issued_voucher_code}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
