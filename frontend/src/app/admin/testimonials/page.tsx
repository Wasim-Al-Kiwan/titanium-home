'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import { api, setAuthToken } from '@/lib/api';

type ContentLang = 'en' | 'ar';

export default function AdminTestimonialsPage() {
  const { token } = useAuth();
  const [lang, setLang] = useState<ContentLang>('en');
  const [items, setItems] = useState<Array<{ id: string; clientName: string; content: string }>>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    nameEn: '', titleEn: '', contentEn: '',
    nameAr: '', titleAr: '', contentAr: '',
  });

  const load = async () => {
    if (!token) return;
    setAuthToken(token);
    const { data } = await api.get('/testimonials/admin/all', { params: { lang } });
    setItems(data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [token, lang]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setAuthToken(token);
    await api.post('/testimonials', {
      isPublished: true,
      translations: [
        { languageCode: 'en', clientName: form.nameEn, clientTitle: form.titleEn, content: form.contentEn },
        { languageCode: 'ar', clientName: form.nameAr, clientTitle: form.titleAr, content: form.contentAr },
      ],
    });
    setShowForm(false);
    load();
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-3xl text-charcoal">Testimonials</h1>
        <div className="flex gap-3">
          <div className="flex rounded border border-beige">
            {(['en', 'ar'] as ContentLang[]).map((l) => (
              <button key={l} onClick={() => setLang(l)} className={`px-4 py-2 text-xs uppercase ${lang === l ? 'bg-charcoal text-warm-white' : ''}`}>{l}</button>
            ))}
          </div>
          <button onClick={() => setShowForm(!showForm)} className="bg-charcoal px-6 py-2 text-xs text-warm-white uppercase">Add New</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-8 border border-beige bg-beige/10 p-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <input placeholder="Client Name (EN)" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="border-b border-beige bg-transparent py-2" required />
            <input placeholder="Client Name (AR)" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} className="border-b border-beige bg-transparent py-2" required />
            <textarea placeholder="Content (EN)" value={form.contentEn} onChange={(e) => setForm({ ...form, contentEn: e.target.value })} className="border-b border-beige bg-transparent py-2" rows={3} required />
            <textarea placeholder="Content (AR)" value={form.contentAr} onChange={(e) => setForm({ ...form, contentAr: e.target.value })} className="border-b border-beige bg-transparent py-2" rows={3} required />
          </div>
          <button type="submit" className="bg-gold px-8 py-2 text-xs uppercase">Save</button>
        </form>
      )}

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="border border-beige p-6">
            <p className="font-medium">{item.clientName}</p>
            <p className="mt-2 text-soft-gray italic">&ldquo;{item.content}&rdquo;</p>
          </div>
        ))}
      </div>
    </div>
  );
}
