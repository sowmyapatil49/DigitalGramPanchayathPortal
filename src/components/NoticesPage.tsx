import { useState } from 'react';
import { Calendar, Info, MapPin, Megaphone } from 'lucide-react';
import type { NoticeCategory, NoticeRecord } from '../types';

interface NoticesPageProps {
  notices: NoticeRecord[];
}

const FILTER_OPTIONS: Array<'All' | NoticeCategory> = [
  'All',
  'Gram Sabha',
  'Public Notice',
  'Development Update',
];

export function NoticesPage({ notices }: NoticesPageProps) {
  const [filter, setFilter] = useState<'All' | NoticeCategory>('All');

  const filtered =
    filter === 'All' ? notices : notices.filter((n) => n.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-emerald-800">
            Official Bulletin · Sundarpur Gram Panchayat
          </p>
          <h1 className="text-3xl font-display font-bold text-slate-900">
            Announcements & Notifications
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Stay informed on upcoming Gram Sabha assemblies, public notices, health camps, and village development progress.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setFilter(opt)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === opt
                  ? 'bg-white text-blue-900 font-semibold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-blue-200 bg-blue-50/60 rounded-lg p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
        <Info className="w-4 h-4 text-blue-800 mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-blue-950">Demo Data Notice:</strong> Gram Sabha meeting schedules, public announcements, and development updates listed below are sample demonstration notices (plus any newly published notices from the Admin Console).
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-600 bg-slate-50">
          No announcements found in this category.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((notice) => (
            <article
              key={notice.id}
              className={`border rounded-lg p-6 bg-white space-y-2.5 ${
                notice.isImportant ? 'border-blue-300 bg-blue-50/20' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums font-medium text-slate-700">
                    {notice.date}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-blue-800">{notice.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Issued by {notice.publishedBy}</span>
                </div>
                {notice.isImportant && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                    <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Priority Notice</span>
                  </span>
                )}
              </div>

              <h2 className="text-xl font-display font-bold text-slate-900">
                {notice.title}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed max-w-4xl">
                {notice.summary}
              </p>

              {(notice.meetingTime || notice.venue) && (
                <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                  {notice.meetingTime && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-800" aria-hidden="true" />
                      <span>{notice.meetingTime}</span>
                    </span>
                  )}
                  {notice.venue && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      <span>{notice.venue}</span>
                    </span>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
