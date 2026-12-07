import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveProfileImage } from '../lib/media';
import { useAuth } from '../context/AuthContext';

export const ChatsPage = () => {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/chats')
      .then((res) => {
        if (active) setChats(res.data.chats || []);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load chats')))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="mb-8 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
        Order Messages
      </h1>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200 dark:bg-emerald-950/40" />
          ))}
        </div>
      ) : chats.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 p-14 text-center dark:border-emerald-800/50">
          <MessageCircle className="mx-auto mb-3 h-10 w-10 text-emerald-600" />
          <p className="font-display text-lg font-bold">No conversations yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Open an order with farmer products in Order History to start chatting!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {chats.map((chat) => {
            const isBuyer = chat.buyer?._id === user?._id;
            const other = isBuyer ? chat.seller : chat.buyer;
            const lastMsg = chat.messages?.[chat.messages.length - 1];
            return (
              <Link
                key={chat._id}
                to={`/chats/${chat._id}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-400 dark:border-emerald-800/40 dark:bg-[#0f1b14]"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={resolveProfileImage(other?.userImage)}
                    alt={other?.firstname || 'User'}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {other?.firstname} {other?.lastname}
                      {other?.farmName ? ` (${other.farmName})` : ''}
                    </h3>
                    <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {lastMsg ? lastMsg.text : 'No messages yet — say hello!'}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 font-mono text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  #{chat.orderId?.orderId?.slice(-6).toUpperCase() || 'ORDER'}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
