'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import { adminFetchMessages } from '@/lib/api';
import { api, setAuthToken } from '@/lib/api';

interface Message {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const { token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);

  const load = async () => {
    if (!token) return;
    const data = await adminFetchMessages(token);
    setMessages(data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [token]);

  const markRead = async (id: string) => {
    if (!token) return;
    setAuthToken(token);
    await api.patch(`/contact/admin/messages/${id}/read`);
    load();
  };

  const remove = async (id: string) => {
    if (!token || !confirm('Delete message?')) return;
    setAuthToken(token);
    await api.delete(`/contact/admin/messages/${id}`);
    load();
  };

  return (
    <div>
      <h1 className="font-display mb-8 text-3xl text-charcoal">Contact Messages</h1>
      <div className="space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`border p-6 ${msg.isRead ? 'border-beige/50 bg-beige/5' : 'border-gold/30 bg-gold/5'}`}
          >
            <div className="mb-2 flex items-start justify-between">
              <div>
                <p className="font-medium text-charcoal">{msg.name}</p>
                <p className="text-sm text-soft-gray">{msg.email}</p>
              </div>
              <span className="text-xs text-soft-gray">
                {new Date(msg.createdAt).toLocaleDateString()}
              </span>
            </div>
            {msg.subject && <p className="mb-2 text-sm font-medium">{msg.subject}</p>}
            <p className="mb-4 text-charcoal/80">{msg.message}</p>
            <div className="flex gap-4">
              {!msg.isRead && (
                <button onClick={() => markRead(msg.id)} className="text-xs text-gold uppercase">
                  Mark Read
                </button>
              )}
              <button onClick={() => remove(msg.id)} className="text-xs text-red-600 uppercase">
                Delete
              </button>
            </div>
          </div>
        ))}
        {messages.length === 0 && (
          <p className="text-soft-gray">No messages yet.</p>
        )}
      </div>
    </div>
  );
}
