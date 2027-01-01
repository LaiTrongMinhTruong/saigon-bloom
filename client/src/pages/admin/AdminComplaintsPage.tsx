import { useEffect, useState } from 'react';
import { api, formatVnd } from '../../lib/api';

interface AdminComplaint {
  id: number;
  order_code: string;
  total_amount: number;
  customer_name: string;
  customer_phone: string | null;
  reason: string;
  description: string;
  evidence_photo_url: string | null;
  resolution_choice: 'replace_2h' | 'refund_100';
  status: 'pending' | 'processing' | 'resolved';
  admin_response: string | null;
}

export function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<AdminComplaint[]>([]);
  const [notice, setNotice] = useState('');

  const load = () => {
    api.get('/admin/complaints').then((res) => setComplaints(res.data.complaints || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const resolve = async (c: AdminComplaint) => {
    const responseText =
      c.resolution_choice === 'refund_100'
        ? `SaigonBloom đã hoàn tiền 100% (${formatVnd(c.total_amount)}) về tài khoản quý khách.`
        : 'SaigonBloom đã cắm bó hoa mới và điều phối shipper giao đổi miễn phí trong 2 giờ.';
    await api.patch(`/admin/complaints/${c.id}`, { status: 'resolved', admin_response: responseText });
    setNotice(`Đã hoàn tất xử lý Cam kết 100% cho đơn ${c.order_code}.`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#A64B3C] font-semibold">Bảo chứng niềm tin</div>
        <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E] mt-1">
          Xử lý Cam kết 100% (Đổi mới 2h / Hoàn tiền)
        </h1>
      </div>

      {notice && <div className="p-3.5 bg-[#E6EFE6] border border-[#2D3A2E]/30 text-xs text-[#2D3A2E]">{notice}</div>}

      {complaints.length === 0 ? (
        <div className="bg-white border border-[#E4D9C7] p-8 text-center text-xs text-[#7A7C70]">
          Hiện chưa có yêu cầu khiếu nại chất lượng nào.
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div key={c.id} className="bg-white border border-[#E4D9C7] p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-[#2D3A2E]">{c.order_code}</span>
                  <span className="text-[#A64B3C] font-semibold">{formatVnd(c.total_amount)}</span>
                  <span className="px-2 py-0.5 bg-[#FBECE8] text-[#A64B3C]">
                    {c.resolution_choice === 'refund_100' ? 'Yêu cầu Hoàn tiền 100%' : 'Yêu cầu Đổi mới 2h'}
                  </span>
                </div>
                <div className="text-[#7A7C70]">{c.customer_name} • {c.customer_phone || 'Không có SĐT'}</div>
                <div className="font-medium text-[#2D3A2E]">Lý do: {c.reason}</div>
                <p className="text-[#565B52]">{c.description}</p>
                {c.evidence_photo_url && (
                  <img src={c.evidence_photo_url} alt="Bằng chứng" className="w-40 h-28 object-cover border border-[#E4D9C7] mt-2" />
                )}
              </div>

              <div>
                {c.status !== 'resolved' ? (
                  <button
                    onClick={() => resolve(c)}
                    className="px-5 py-2.5 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-white text-xs font-medium cursor-pointer"
                  >
                    Xác nhận đã xử lý 100%
                  </button>
                ) : (
                  <div className="text-xs text-[#2D3A2E] font-medium">Đã hoàn tất • {c.admin_response}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
