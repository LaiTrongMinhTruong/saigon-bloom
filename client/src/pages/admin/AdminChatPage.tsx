import { useEffect, useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { api } from '../../lib/api';
import type { SupportMessage } from '../../types';

interface Thread {
  user_id: number;
  full_name: string;
  email: string;
  unread_count: number;
  last_content: string;
  latest_order_code: string | null;
}

interface ContactItem {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  inquiry_type: string;
  message: string;
  status: 'new' | 'replied';
  created_at: string;
}

const INQUIRY_LABELS: Record<string, string> = {
  general: 'Tư vấn chung / Đơn hàng',
  corporate_bulk: 'Đặt hoa Doanh nghiệp / Sự kiện',
  feedback: 'Góp ý dịch vụ',
};

export function AdminChatPage() {
  const [tab, setTab] = useState<'chat' | 'contacts'>('chat');
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [reply, setReply] = useState('');
  const [contacts, setContacts] = useState<ContactItem[]>([]);

  const loadThreads = () => {
    api.get('/admin/chat/threads').then((res) => {
      const list = (res.data.threads || []) as Thread[];
      setThreads(list);
      if (!selectedUserId && list[0]) setSelectedUserId(list[0].user_id);
    }).catch(() => {});
  };

  const loadContacts = () => {
    api.get('/admin/contacts').then((res) => setContacts(res.data.contacts || [])).catch(() => {});
  };

  useEffect(() => {
    loadThreads();
    loadContacts();
    const interval = setInterval(loadThreads, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!selectedUserId) return;
    const fetchMsgs = () => {
      api.get(`/admin/chat/messages/${selectedUserId}`).then((res) => setMessages(res.data.messages || [])).catch(() => {});
    };
    fetchMsgs();
    const interval = setInterval(fetchMsgs, 3000);
    return () => clearInterval(interval);
  }, [selectedUserId]);

  const sendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !reply.trim()) return;
    const activeThread = threads.find((t) => t.user_id === selectedUserId);
    const res = await api.post(`/admin/chat/messages/${selectedUserId}`, {
      content: reply.trim(),
      order_code: activeThread?.latest_order_code || undefined,
    });
    setMessages((prev) => [...prev, res.data.message]);
    setReply('');
    loadThreads();
  };

  const markReplied = async (id: number) => {
    await api.patch(`/admin/contacts/${id}`);
    loadContacts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#B38844] font-semibold">Chăm sóc khách hàng</div>
          <h1 className="font-serif-display text-4xl font-semibold text-[#2D3A2E] mt-1">Live Chat & Yêu cầu Liên hệ</h1>
        </div>

        <div className="flex border border-[#D8C8AE] bg-white text-xs">
          <button
            onClick={() => setTab('chat')}
            className={`px-4 py-2 cursor-pointer ${tab === 'chat' ? 'bg-[#2D3A2E] text-white' : 'text-[#2D3A2E]'}`}
          >
            Live Chat ({threads.length})
          </button>
          <button
            onClick={() => setTab('contacts')}
            className={`px-4 py-2 cursor-pointer ${tab === 'contacts' ? 'bg-[#2D3A2E] text-white' : 'text-[#2D3A2E]'}`}
          >
            Form Liên hệ / Doanh nghiệp ({contacts.length})
          </button>
        </div>
      </div>

      {tab === 'chat' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E4D9C7] min-h-[480px]">
          {/* Thread List */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E4D9C7] divide-y divide-[#F0E8DA]">
            {threads.length === 0 ? (
              <div className="p-6 text-xs text-[#7A7C70]">Chưa có hội thoại nào.</div>
            ) : (
              threads.map((t) => (
                <button
                  key={t.user_id}
                  onClick={() => setSelectedUserId(t.user_id)}
                  className={`w-full text-left p-4 hover:bg-[#FBF7F0] transition cursor-pointer ${
                    selectedUserId === t.user_id ? 'bg-[#F3ECE0]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#2D3A2E]">{t.full_name}</span>
                    {Number(t.unread_count) > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#A64B3C] text-white text-[10px]">
                        {t.unread_count} mới
                      </span>
                    )}
                  </div>
                  {t.latest_order_code && (
                    <div className="text-[11px] text-[#B38844] font-mono mt-0.5">Đơn #{t.latest_order_code}</div>
                  )}
                  <p className="text-xs text-[#666A60] truncate mt-1">{t.last_content}</p>
                </button>
              ))
            )}
          </div>

          {/* Chat Pane */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
              {messages.map((m) => (
                <div key={m.id} className={`flex flex-col ${m.sender_role === 'admin' ? 'items-end' : 'items-start'}`}>
                  {m.order_code && <span className="text-[10px] text-[#8E8A7E] mb-0.5">Đơn #{m.order_code}</span>}
                  <div
                    className={`max-w-[78%] px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.sender_role === 'admin'
                        ? 'bg-[#2D3A2E] text-white'
                        : 'bg-[#F3ECE0] text-[#2D3A2E]'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
            </div>

            {selectedUserId && (
              <form onSubmit={sendReply} className="p-3.5 border-t border-[#E4D9C7] flex gap-2 bg-[#FBF7F0]">
                <input
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Nhập câu trả lời CSKH cho khách..."
                  className="flex-1 px-3.5 py-2 bg-white border border-[#D8C8AE] text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D3A2E] text-white text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Gửi
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.length === 0 ? (
            <div className="bg-white border border-[#E4D9C7] p-8 text-center text-xs text-[#7A7C70]">
              Chưa có yêu cầu nào gửi từ trang /contact.
            </div>
          ) : (
            contacts.map((c) => (
              <div key={c.id} className="bg-white border border-[#E4D9C7] p-5 flex flex-wrap justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm text-[#2D3A2E]">{c.full_name}</strong>
                    <span className="px-2 py-0.5 bg-[#F3ECE0] text-[#2D3A2E]">
                      {INQUIRY_LABELS[c.inquiry_type] || c.inquiry_type}
                    </span>
                    <span className={c.status === 'new' ? 'text-[#A64B3C] font-semibold' : 'text-[#5A6B58]'}>
                      {c.status === 'new' ? 'Chưa phản hồi' : 'Đã phản hồi'}
                    </span>
                  </div>
                  <div className="text-[#7A7C70]">{c.email} • {c.phone}</div>
                  <p className="text-sm text-[#2D3A2E] pt-1">{c.message}</p>
                </div>
                {c.status === 'new' && (
                  <button
                    onClick={() => markReplied(c.id)}
                    className="self-start px-4 py-2 rounded-full bg-[#2D3A2E] text-white text-xs cursor-pointer"
                  >
                    Đánh dấu đã phản hồi
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
