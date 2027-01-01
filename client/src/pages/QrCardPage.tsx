import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';

interface CardData {
  order_code: string;
  receiver_name: string;
  sender_name: string;
  is_anonymous: boolean;
  card_message: string;
  delivery_date: string;
  photo_url: string;
  bouquets: Array<{ name: string; meaning?: string }>;
}

export function QrCardPage() {
  const { orderCode } = useParams();
  const [card, setCard] = useState<CardData | null>(null);
  const [opened, setOpened] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/cards/${orderCode}`)
      .then((res) => setCard(res.data.card))
      .finally(() => setLoading(false));
  }, [orderCode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3ECE0] flex items-center justify-center text-sm text-[#666A60]">
        Đang mở phong bì thiệp hoa...
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-[#F3ECE0] flex items-center justify-center p-6 text-center">
        <div className="space-y-4">
          <h1 className="font-serif-display text-3xl text-[#2D3A2E]">Không tìm thấy thiệp điện tử</h1>
          <Link to="/" className="inline-block px-5 py-2.5 rounded-full bg-[#2D3A2E] text-white text-xs">
            Ghé thăm SaigonBloom
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3ECE0] py-10 px-4 flex items-center justify-center">
      {!opened ? (
        /* Vintage Sealed Envelope View */
        <div className="max-w-md w-full bg-[#FBF7F0] border border-[#D8C8AE] p-10 text-center shadow-lg space-y-6">
          <div className="text-[11px] uppercase tracking-[0.26em] text-[#B38844] font-semibold">SaigonBloom Atelier</div>
          <div className="w-16 h-16 rounded-full bg-[#A64B3C] text-[#FBF7F0] font-serif-display text-2xl italic flex items-center justify-center mx-auto shadow-inner border-4 border-[#F3ECE0]">
            SB
          </div>
          <div className="space-y-1.5">
            <div className="text-xs text-[#7A7C70]">Thân gửi đến</div>
            <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E]">{card.receiver_name}</h1>
            <p className="text-xs text-[#666A60] italic">Từ {card.sender_name}</p>
          </div>
          <button
            onClick={() => setOpened(true)}
            className="px-8 py-3 rounded-full bg-[#2D3A2E] hover:bg-[#1E281F] text-[#FBF7F0] text-sm font-medium tracking-wide transition cursor-pointer"
          >
            Mở thiệp lời chúc
          </button>
        </div>
      ) : (
        /* Opened Editorial Stationery Card — STRICTLY NO PRICES (BR-03) */
        <div className="max-w-xl w-full bg-[#FBF7F0] border border-[#D8C8AE] shadow-xl p-6 sm:p-10 space-y-7">
          <div className="border border-[#E4D9C7] p-6 sm:p-8 bg-white space-y-6">
            <div className="text-center space-y-1">
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#B38844] font-semibold">
                SaigonBloom • Thiệp điện tử
              </div>
              <div className="text-xs text-[#8E8A7E]">
                {new Date(card.delivery_date).toLocaleDateString('vi-VN')}
              </div>
            </div>

            <div className="aspect-[16/10] overflow-hidden bg-[#EFE8DC] border border-[#E4D9C7]">
              <img src={card.photo_url} alt="Bó hoa dành tặng bạn" className="w-full h-full object-cover" />
            </div>

            <div className="space-y-3 text-center">
              <div className="font-serif-display text-2xl text-[#2D3A2E]">
                Thân gửi <span className="italic text-[#A64B3C]">{card.receiver_name}</span>,
              </div>
              <p className="font-serif-display text-xl sm:text-2xl italic text-[#2D3A2E] leading-relaxed px-2">
                “{card.card_message}”
              </p>
              <div className="pt-2 text-sm text-[#666A60]">
                — Với trọn yêu thương, <strong className="text-[#2D3A2E]">{card.sender_name}</strong>
              </div>
            </div>

            {card.bouquets[0]?.meaning && (
              <div className="pt-4 border-t border-[#EFE8DC] text-center space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#B38844]">{card.bouquets[0].name}</div>
                <p className="text-xs text-[#7A7C70] italic font-light">{card.bouquets[0].meaning}</p>
              </div>
            )}
          </div>

          {/* Viral Referral Loop CTA (Recipient -> New Customer) */}
          <div className="bg-[#2D3A2E] text-[#FBF7F0] p-5 text-center space-y-2.5">
            <div className="font-serif-display text-xl">Bạn yêu thích bó hoa này chứ?</div>
            <p className="text-xs text-[#D6CFC2] font-light">
              Chụp ảnh khoảnh khắc nhận hoa đăng lên mạng xã hội kèm <strong>#SaigonBloom</strong> để nhận ngay <strong>Voucher giảm 15%</strong> cho lần tặng hoa đầu tiên của riêng bạn!
            </p>
            <div className="pt-1 flex flex-wrap justify-center gap-2.5">
              <Link
                to="/share-voucher"
                className="px-5 py-2 rounded-full bg-[#FBF7F0] text-[#2D3A2E] text-xs font-semibold hover:bg-[#E8D6C8] transition"
              >
                Chia sẻ nhận Voucher 15%
              </Link>
              <Link
                to="/"
                className="px-5 py-2 rounded-full border border-[#D6CFC2]/50 text-[#FBF7F0] text-xs hover:bg-white/10 transition"
              >
                Ghé tiệm SaigonBloom
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
