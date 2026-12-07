import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { ArrowLeft, CheckCheck, Send } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveProfileImage } from '../lib/media';
import { useAuth } from '../context/AuthContext';

export const ChatRoomPage = () => {
  const { chatId } = useParams();
  const { user } = useAuth();
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    let active = true;
    api
      .get(`/chats/${chatId}`)
      .then((res) => {
        if (!active) return;
        setChat(res.data.chat);
        setMessages(res.data.chat.messages || []);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load chat')))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [chatId]);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || '';
    const socketUrl =
      import.meta.env.VITE_SOCKET_URL ||
      (apiBase.startsWith('http') ? apiBase.replace(/\/api\/?$/, '') : '/');
    const socket = io(socketUrl, { withCredentials: true });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('joinChat', chatId);
    });

    socket.on('newMessage', (msg) => {
      setMessages((prev) => {
        if (msg._id && prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [chatId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setText('');
    if (socketRef.current?.connected) {
      socketRef.current.emit('sendMessage', { chatId, text: trimmed });
      return;
    }

    try {
      const { data } = await api.post(`/chats/${chatId}/message`, { text: trimmed });
      setMessages((prev) => [...prev, data.message]);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send message'));
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-[520px] animate-pulse rounded-3xl bg-slate-200 dark:bg-emerald-950/40" />
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="py-20 text-center">
        <p className="font-bold">Chat not found</p>
        <Link to="/chats" className="mt-4 inline-block text-emerald-600 underline">
          Back to Chats
        </Link>
      </div>
    );
  }

  const isBuyer = chat.buyer?._id === user?._id;
  const other = isBuyer ? chat.seller : chat.buyer;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl dark:border-emerald-800/40 dark:bg-[#0f1b14]">
        {/* Chat Header */}
        <div className="flex items-center gap-3.5 bg-emerald-800 px-5 py-4 text-white">
          <Link to="/chats" className="rounded-full p-1.5 hover:bg-white/15">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <img
            src={resolveProfileImage(other?.userImage)}
            alt={other?.firstname}
            className="h-10 w-10 rounded-full border border-white/30 object-cover"
          />
          <div>
            <h1 className="font-display text-base font-bold">
              {other?.firstname} {other?.lastname}
            </h1>
            <p className="text-xs text-emerald-200">
              Order #{chat.orderId?.orderId?.slice(-6).toUpperCase()}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex h-[460px] flex-col gap-3 overflow-y-auto bg-slate-50 p-5 dark:bg-[#09120d]">
          {messages.map((msg, idx) => {
            const senderId = msg.sender?._id || msg.sender;
            const isMine = senderId === user?._id;
            return (
              <div
                key={msg._id || idx}
                className={`flex max-w-[78%] flex-col ${isMine ? 'self-end' : 'self-start'}`}
              >
                {!isMine && (
                  <span className="mb-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {msg.sender?.firstname || other?.firstname}
                  </span>
                )}
                <div
                  className={`rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    isMine
                      ? 'rounded-tr-sm bg-emerald-600 text-white'
                      : 'rounded-tl-sm bg-white text-slate-800 dark:bg-[#13231a] dark:text-slate-100'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                  <div
                    className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                      isMine ? 'text-emerald-100' : 'text-slate-400'
                    }`}
                  >
                    <span>
                      {new Date(msg.sentAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {isMine && <CheckCheck className="h-3 w-3" />}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-3 border-t border-slate-200 bg-white p-4 dark:border-emerald-900/50 dark:bg-[#0f1b14]"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-5 py-3 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800/60 dark:bg-[#09120d] dark:text-white"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md transition hover:bg-emerald-700"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
