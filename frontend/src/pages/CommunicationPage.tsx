import React, { useState } from 'react';
import { Bell, Send, Check } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { Notice } from '../types/erp';
import { Badge, Button, Card, PageHeader } from '../components/ui';

export const CommunicationPage: React.FC = () => {
  const { state, currentUser, publishNotice, markNoticeRead } = useErp();
  const canPost = !['STUDENT', 'PARENT'].includes(currentUser.role);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<Notice['category']>('NOTICE');
  const [audience, setAudience] = useState(
    currentUser.role === 'FACULTY' ? 'CSE Sem 3 Sec A (CS-301)' : 'All Students & Parents'
  );

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    publishNotice({ title: title.trim(), body: body.trim(), category, audience });
    setTitle('');
    setBody('');
  };

  return (
    <div>
      <PageHeader
        title="Communication & Notices"
        subtitle="Institutional news, circulars, holiday alerts & targeted notifications (WF-011)"
        badge="OBS-011 / 015 · MOD-COM"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {canPost && (
          <Card className="lg:col-span-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <Send className="h-4 w-4 text-brand-600" /> Publish Notice
            </h2>
            <form onSubmit={handlePost} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">Title</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Notice headline..." className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as Notice['category'])} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                    {(['NEWS', 'NOTICE', 'CIRCULAR', 'HOLIDAY', 'EXAM', 'FEE', 'PLACEMENT'] as const).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Target Audience</label>
                  <input value={audience} onChange={(e) => setAudience(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Message</label>
                <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write announcement details..." className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <Button type="submit" className="w-full"><Send className="h-4 w-4" /> Publish Announcement</Button>
            </form>
          </Card>
        )}

        <div className={`space-y-3 ${canPost ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          {state.notices.map((n) => {
            const read = n.readBy.includes(currentUser.id);
            return (
              <Card key={n.id} className={!read ? 'border-brand-300 bg-brand-50/20' : ''}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={n.category === 'EXAM' ? 'rose' : n.category === 'HOLIDAY' ? 'emerald' : 'brand'}>
                      {n.category}
                    </Badge>
                    {!read && <Badge tone="amber">Unread</Badge>}
                    {n.pinned && <Badge tone="violet">Pinned</Badge>}
                  </div>
                  <span className="text-xs text-slate-400">{n.postedAt}</span>
                </div>
                <h3 className="mt-2 flex items-center gap-2 text-base font-bold text-slate-900">
                  <Bell className="h-4 w-4 text-brand-600" /> {n.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{n.body}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                  <span>By <strong>{n.postedBy}</strong> ({n.postedByRole}) · Audience: {n.audience}</span>
                  {!read && (
                    <Button size="sm" variant="secondary" onClick={() => markNoticeRead(n.id)}>
                      <Check className="h-3.5 w-3.5" /> Mark Read
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
