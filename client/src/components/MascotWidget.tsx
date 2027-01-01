import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, Copy, Send, ShoppingBag, X } from 'lucide-react';
import { api, formatVnd } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Product, SupportMessage } from '../types';

interface Recommendation {
  product: Product;
  score: number;
  reason: string;
}

const RECIPIENTS = ['Người yêu', 'Mẹ', 'Bạn bè', 'Sếp & Đối tác', 'Tự cắm nhà'];
const OCCASIONS = ['Sinh nhật', 'Tỏ tình–Kỷ niệm', 'Xin lỗi', 'Khai trương', 'Cảm ơn'];
const BUDGETS = [
  { value: 'under_400', label: 'Dưới 400.000đ' },
  { value: '400_700', label: '400.000đ – 700.000đ' },
  { value: '700_1200', label: '700.000đ – 1.200.000đ' },
  { value: 'over_1200', label: 'Trên 1.200.000đ' },
];
const TONES = ['Đỏ nồng nàn', 'Hồng pastel', 'Vàng rực rỡ', 'Trắng tinh khôi', 'Ngẫu nhiên'];

export function openSupportChat(orderCode?: string) {
  window.dispatchEvent(new CustomEvent('saigonbloom:open-chat', { detail: { orderCode } }));
}

export function MascotWidget() {
  const { user } = useAuth();
  const { totalItems, addItem } = useCart();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'quiz' | 'chat'>('quiz');
  const [showBubble, setShowBubble] = useState(false);

  // Eye tracking state
  const mascotRef = useRef<HTMLButtonElement | null>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  // Quiz state
  const [step, setStep] = useState(1);
  const [recipient, setRecipient] = useState('');
  const [occasion, setOccasion] = useState('');
  const [budget, setBudget] = useState('');
  const [tone, setTone] = useState('');
  const [loadingRec, setLoadingRec] = useState(false);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [cardMessages, setCardMessages] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Live Chat state
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [attachedOrder, setAttachedOrder] = useState<string>('');
  const [sendingChat, setSendingChat] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Cursor eye-tracking (Desktop) + natural periodic blink
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!mascotRef.current) return;
      const rect = mascotRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
      const dist = Math.min(3.2, Math.hypot(e.clientX - cx, e.clientY - cy) / 90);
      setPupil({ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 4500);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      clearInterval(blinkInterval);
    };
  }, []);

  // Behavioral hesitation trigger (BR-06: once per session after 12s on browsing pages)
  useEffect(() => {
    if (isOpen || totalItems > 0) return;
    if (sessionStorage.getItem('sb_mascot_prompted')) return;
    if (!['/', '/products'].includes(location.pathname)) return;

    const timer = setTimeout(() => {
      if (!sessionStorage.getItem('sb_mascot_prompted')) {
        setShowBubble(true);
        sessionStorage.setItem('sb_mascot_prompted', '1');
      }
    }, 12000);
    return () => clearTimeout(timer);
  }, [location.pathname, isOpen, totalItems]);

  // Listen to global open-chat event (BR-07 from Checkout / Order Detail / Contact)
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ orderCode?: string }>).detail;
      if (detail?.orderCode) setAttachedOrder(detail.orderCode);
      setActiveTab('chat');
      setShowBubble(false);
      setIsOpen(true);
    };
    window.addEventListener('saigonbloom:open-chat', handler);
    return () => window.removeEventListener('saigonbloom:open-chat', handler);
  }, []);

  // Poll Live Chat messages every 3s when chat tab is open
  useEffect(() => {
    if (!isOpen || activeTab !== 'chat' || !user) return;
    const fetchMessages = () => {
      api
        .get('/support/messages')
        .then((res) => setMessages(res.data.messages || []))
        .catch(() => {});
    };
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [isOpen, activeTab, user]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeTab, isOpen]);

  const runRecommend = async (selectedTone: string) => {
    setTone(selectedTone);
    setStep(5);
    setLoadingRec(true);
    try {
      const res = await api.post('/mascot/recommend', {
        recipient,
        occasion,
        budget,
        tone: selectedTone,
      });
      setRecs(res.data.recommendations || []);
      setCardMessages(res.data.cardMessages || []);
    } catch {
      setRecs([]);
    } finally {
      setLoadingRec(false);
    }
  };

  const resetQuiz = () => {
    setStep(1);
    setRecipient('');
    setOccasion('');
    setBudget('');
    setTone('');
    setRecs([]);
  };

  const sendChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;
    setSendingChat(true);
    try {
      const res = await api.post('/support/messages', {
        content: chatInput.trim(),
        order_code: attachedOrder || undefined,
      });
      setMessages((prev) => [...prev, res.data.message]);
      setChatInput('');
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Expanded Vintage Botanical Assistant Panel */}
      {isOpen && (
        <div className="mb-3 w-[345px] sm:w-[390px] max-h-[80vh] bg-[#FBF7F0] border border-[#D8C8AE] shadow-xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#2D3A2E] text-[#FBF7F0] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="font-serif-display text-lg font-semibold leading-tight">Bé Cúc — Trợ lý tiệm hoa</div>
              <div className="text-[11px] text-[#CFC8BA]">Chọn hoa 15 giây & Hỗ trợ trực tiếp</div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 text-[#CFC8BA] hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 2-in-1 Tabs */}
          <div className="grid grid-cols-2 border-b border-[#E4D9C7] bg-[#F3ECE0] text-xs font-medium">
            <button
              onClick={() => setActiveTab('quiz')}
              className={`py-2.5 transition cursor-pointer ${
                activeTab === 'quiz'
                  ? 'bg-[#FBF7F0] text-[#2D3A2E] border-b-2 border-[#A64B3C]'
                  : 'text-[#6E7268] hover:text-[#2D3A2E]'
              }`}
            >
              Gợi ý chọn hoa (15s)
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`py-2.5 transition cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-[#FBF7F0] text-[#2D3A2E] border-b-2 border-[#A64B3C]'
                  : 'text-[#6E7268] hover:text-[#2D3A2E]'
              }`}
            >
              Chat nhân viên CSKH
            </button>
          </div>

          {/* TAB 1: Guided Selling 4-Step Quiz */}
          {activeTab === 'quiz' && (
            <div className="p-4 overflow-y-auto space-y-4 text-sm">
              {step <= 4 && (
                <div className="flex items-center justify-between text-[11px] text-[#7A7C70]">
                  <span>Bước {step} / 4</span>
                  {step > 1 && (
                    <button onClick={resetQuiz} className="underline hover:text-[#2D3A2E] cursor-pointer">
                      Chọn lại
                    </button>
                  )}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-3">
                  <p className="font-serif-display text-lg text-[#2D3A2E]">Bạn muốn gửi bó hoa này cho ai?</p>
                  <div className="grid grid-cols-2 gap-2">
                    {RECIPIENTS.map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          setRecipient(r);
                          setStep(2);
                        }}
                        className="px-3 py-2.5 bg-white border border-[#E4D9C7] hover:border-[#2D3A2E] text-xs font-medium text-[#2D3A2E] text-left transition cursor-pointer"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <p className="font-serif-display text-lg text-[#2D3A2E]">Nhân dịp gì đặc biệt vậy ạ?</p>
                  <div className="grid grid-cols-2 gap-2">
                    {OCCASIONS.map((o) => (
                      <button
                        key={o}
                        onClick={() => {
                          setOccasion(o);
                          setStep(3);
                        }}
                        className="px-3 py-2.5 bg-white border border-[#E4D9C7] hover:border-[#2D3A2E] text-xs font-medium text-[#2D3A2E] text-left transition cursor-pointer"
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <p className="font-serif-display text-lg text-[#2D3A2E]">Ngân sách dự kiến của bạn?</p>
                  <div className="space-y-2">
                    {BUDGETS.map((b) => (
                      <button
                        key={b.value}
                        onClick={() => {
                          setBudget(b.value);
                          setStep(4);
                        }}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#E4D9C7] hover:border-[#2D3A2E] text-xs font-medium text-[#2D3A2E] text-left transition cursor-pointer"
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  <p className="font-serif-display text-lg text-[#2D3A2E]">Tông màu người nhận yêu thích?</p>
                  <div className="grid grid-cols-2 gap-2">
                    {TONES.map((t) => (
                      <button
                        key={t}
                        onClick={() => runRecommend(t)}
                        className="px-3 py-2.5 bg-white border border-[#E4D9C7] hover:border-[#A64B3C] text-xs font-medium text-[#2D3A2E] text-left transition cursor-pointer"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-[#666A60]">
                      Gợi ý cho <strong>{recipient}</strong> • <strong>{occasion}</strong>
                    </div>
                    <button onClick={resetQuiz} className="text-xs text-[#A64B3C] underline cursor-pointer">
                      Tìm mẫu khác
                    </button>
                  </div>

                  {loadingRec ? (
                    <div className="py-8 text-center text-xs text-[#666A60]">Đang tuyển chọn 3 bó hoa hợp nhất...</div>
                  ) : (
                    <div className="space-y-3">
                      {recs.map(({ product, reason }) => (
                        <div key={product.id} className="bg-white border border-[#E4D9C7] p-2.5 flex gap-3">
                          <img src={product.image_url} alt={product.name} className="w-16 h-20 object-cover shrink-0 bg-[#EFE8DC]" />
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/products/${product.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="font-serif-display text-base font-semibold text-[#2D3A2E] hover:text-[#A64B3C] block truncate"
                            >
                              {product.name}
                            </Link>
                            <p className="text-[11px] text-[#666A60] line-clamp-2 mt-0.5">{reason}</p>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#A64B3C]">{formatVnd(product.price)}</span>
                              <button
                                onClick={() => addItem(product, 1)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2D3A2E] text-white text-[11px] hover:bg-[#1E281F] cursor-pointer"
                              >
                                <ShoppingBag className="w-3 h-3" /> Chọn
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {cardMessages.length > 0 && (
                        <div className="bg-[#F3ECE0] border border-[#E4D9C7] p-3 space-y-2">
                          <div className="text-[11px] uppercase tracking-wider font-semibold text-[#2D3A2E]">
                            Gợi ý lời chúc in thiệp QR
                          </div>
                          {cardMessages.slice(0, 2).map((msg, idx) => (
                            <div key={idx} className="bg-white/80 p-2 text-[11px] text-[#4F554C] flex items-start justify-between gap-2">
                              <span className="italic">"{msg}"</span>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(msg);
                                  setCopiedIdx(idx);
                                  setTimeout(() => setCopiedIdx(null), 1500);
                                }}
                                className="text-[#2D3A2E] hover:text-[#A64B3C] shrink-0 cursor-pointer"
                                title="Sao chép lời chúc"
                              >
                                {copiedIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Live Chat with Staff */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[380px]">
              {!user ? (
                <div className="p-6 text-center space-y-3 my-auto">
                  <p className="font-serif-display text-lg text-[#2D3A2E]">
                    Đăng nhập để trò chuyện trực tiếp cùng tiệm hoa
                  </p>
                  <p className="text-xs text-[#666A60] font-light">
                    Lịch sử hội thoại và mã đơn hàng của bạn sẽ được lưu liền mạch để nhân viên hỗ trợ nhanh nhất.
                  </p>
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="inline-block px-5 py-2 rounded-full bg-[#2D3A2E] text-[#FBF7F0] text-xs font-medium"
                  >
                    Đăng nhập ngay
                  </Link>
                </div>
              ) : (
                <>
                  {attachedOrder && (
                    <div className="px-3.5 py-2 bg-[#F6EDD9] border-b border-[#E4D9C7] flex items-center justify-between text-[11px] text-[#6E501E]">
                      <span>Đang trao đổi về đơn: <strong>{attachedOrder}</strong></span>
                      <button onClick={() => setAttachedOrder('')} className="underline cursor-pointer">Gỡ</button>
                    </div>
                  )}

                  <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                    {messages.length === 0 ? (
                      <div className="text-center text-xs text-[#7A7C70] py-10 font-light">
                        Xin chào {user.full_name}! Cần tư vấn thanh toán 100%, đổi giấy gói hay chỉnh sửa bó hoa trước khi giao, hãy nhắn ngay cho SaigonBloom nhé.
                      </div>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className={`flex flex-col ${m.sender_role === 'customer' ? 'items-end' : 'items-start'}`}
                        >
                          {m.order_code && (
                            <span className="text-[10px] text-[#8E8A7E] mb-0.5">Đơn #{m.order_code}</span>
                          )}
                          <div
                            className={`max-w-[82%] px-3 py-2 text-xs leading-relaxed ${
                              m.sender_role === 'customer'
                                ? 'bg-[#2D3A2E] text-[#FBF7F0]'
                                : 'bg-white border border-[#E4D9C7] text-[#2D3A2E]'
                            }`}
                          >
                            {m.content}
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={chatBottomRef} />
                  </div>

                  <form onSubmit={sendChat} className="p-2.5 bg-white border-t border-[#E4D9C7] flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Nhập tin nhắn cho nhân viên..."
                      className="flex-1 px-3 py-2 bg-[#FBF7F0] border border-[#E4D9C7] text-xs focus:outline-none focus:border-[#2D3A2E]"
                    />
                    <button
                      type="submit"
                      disabled={sendingChat || !chatInput.trim()}
                      className="px-3 py-2 bg-[#2D3A2E] text-[#FBF7F0] hover:bg-[#1E281F] disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </button>
                  </form>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Proactive Hesitation Speech Bubble */}
      {showBubble && !isOpen && (
        <div className="mb-2.5 max-w-[260px] bg-white border border-[#D8C8AE] shadow-md p-3.5 relative">
          <button
            onClick={() => setShowBubble(false)}
            className="absolute top-2 right-2 text-[#8E8A7E] hover:text-[#2D3A2E] cursor-pointer"
            aria-label="Đóng gợi ý"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <p className="text-xs text-[#2D3A2E] leading-relaxed pr-4">
            Bạn đang phân vân chọn hoa tặng ai à? Để <strong>Bé Cúc</strong> gợi ý mẫu chuẩn ý nghĩa trong 15 giây nhé!
          </p>
          <button
            onClick={() => {
              setShowBubble(false);
              setActiveTab('quiz');
              setIsOpen(true);
            }}
            className="mt-2 text-xs font-semibold text-[#A64B3C] underline underline-offset-4 cursor-pointer"
          >
            Gợi ý giúp mình →
          </button>
        </div>
      )}

      {/* Hand-drawn Vintage Daisy Mascot Button with Real-time Cursor Eye Tracking */}
      <button
        ref={mascotRef}
        onClick={() => {
          setShowBubble(false);
          setIsOpen((v) => !v);
        }}
        title="Trợ lý chọn hoa & Chat với SaigonBloom"
        className="group relative w-16 h-16 rounded-full bg-[#FBF7F0] border-2 border-[#2D3A2E] shadow-lg hover:scale-105 transition flex items-center justify-center cursor-pointer"
      >
        <svg viewBox="0 0 80 80" className="w-14 h-14">
          {/* Vintage Cream Petals */}
          <g fill="#F3ECE0" stroke="#2D3A2E" strokeWidth="1.6">
            <ellipse cx="40" cy="14" rx="7" ry="11" />
            <ellipse cx="40" cy="66" rx="7" ry="11" />
            <ellipse cx="14" cy="40" rx="11" ry="7" />
            <ellipse cx="66" cy="40" rx="11" ry="7" />
            <ellipse cx="21" cy="21" rx="8" ry="8" transform="rotate(-45 21 21)" />
            <ellipse cx="59" cy="21" rx="8" ry="8" transform="rotate(45 59 21)" />
            <ellipse cx="21" cy="59" rx="8" ry="8" transform="rotate(45 21 59)" />
            <ellipse cx="59" cy="59" rx="8" ry="8" transform="rotate(-45 59 59)" />
          </g>
          {/* Warm Ochre Center Face */}
          <circle cx="40" cy="40" r="19" fill="#E6C687" stroke="#2D3A2E" strokeWidth="1.8" />
          {/* Soft Terracotta Blush */}
          <ellipse cx="29" cy="44" rx="3.2" ry="1.8" fill="#D58A78" opacity="0.7" />
          <ellipse cx="51" cy="44" rx="3.2" ry="1.8" fill="#D58A78" opacity="0.7" />
          {/* Eyes following cursor */}
          {blink ? (
            <g stroke="#2D3A2E" strokeWidth="2" strokeLinecap="round" fill="none">
              <path d="M30 38 Q33 40 36 38" />
              <path d="M44 38 Q47 40 50 38" />
            </g>
          ) : (
            <g>
              <circle cx="33" cy="38" r="4.6" fill="#FFFFFF" stroke="#2D3A2E" strokeWidth="1.3" />
              <circle cx={33 + pupil.x} cy={38 + pupil.y} r="2.2" fill="#2D3A2E" />
              <circle cx="47" cy="38" r="4.6" fill="#FFFFFF" stroke="#2D3A2E" strokeWidth="1.3" />
              <circle cx={47 + pupil.x} cy={38 + pupil.y} r="2.2" fill="#2D3A2E" />
            </g>
          )}
          {/* Gentle Smile */}
          <path d="M35 46 Q40 50.5 45 46" fill="none" stroke="#2D3A2E" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
