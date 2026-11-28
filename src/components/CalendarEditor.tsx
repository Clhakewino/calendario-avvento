'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatDayLabel, getDateRange } from '@/lib/dates';
import type { Calendar, CalendarDay } from '@/types/calendar';

interface CalendarEditorProps {
  calendar: Calendar;
  initialDays: CalendarDay[];
}

export default function CalendarEditor({ calendar, initialDays }: CalendarEditorProps) {
  const dates = getDateRange(calendar.start_date, calendar.end_date);
  const [daysMap, setDaysMap] = useState<Record<string, CalendarDay>>(() => {
    const map: Record<string, CalendarDay> = {};
    for (const d of initialDays) {
      map[d.day_date] = d;
    }
    return map;
  });

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openDay(date: string) {
    const existing = daysMap[date];
    setSelectedDate(date);
    setMessage(existing?.message ?? '');
    setPhotoFile(null);
    setError(null);
  }

  async function handleSaveDay(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDate) return;

    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      let photoUrl = daysMap[selectedDate]?.photo_url ?? null;

      if (photoFile) {
        const ext = photoFile.name.split('.').pop() || 'jpg';
        const filePath = `${calendar.id}/${selectedDate}-${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('calendar-photos')
          .upload(filePath, photoFile, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('calendar-photos')
          .getPublicUrl(filePath);

        photoUrl = publicUrlData.publicUrl;
      }

      const { data: savedDay, error: upsertError } = await supabase
        .from('calendar_days')
        .upsert(
          {
            calendar_id: calendar.id,
            day_date: selectedDate,
            message: message.trim() || null,
            photo_url: photoUrl,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'calendar_id,day_date' }
        )
        .select()
        .single();

      if (upsertError) throw upsertError;

      setDaysMap((prev) => ({
        ...prev,
        [selectedDate]: savedDay as CalendarDay,
      }));
      setSelectedDate(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore durante il salvataggio.');
    } finally {
      setSaving(false);
    }
  }

  async function copyShareLink() {
    const url = `${window.location.origin}/c/${calendar.slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-rose-950 via-red-950 to-stone-950 text-stone-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-amber-500/20">
          <div>
            <p className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
              Editor Calendario
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-amber-100 mt-1">
              {calendar.title}
            </h1>
            <p className="text-sm text-stone-400 mt-1">
              Dal {formatDayLabel(calendar.start_date)} al {formatDayLabel(calendar.end_date)} ({dates.length} giorni)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={copyShareLink}
              className="rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold px-4 py-2 text-sm transition cursor-pointer"
            >
              {copied ? 'Link copiato!' : 'Copia link condivisibile'}
            </button>
            <a
              href={`/c/${calendar.slug}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-amber-500/40 hover:bg-amber-500/10 text-amber-200 px-4 py-2 text-sm transition"
            >
              Anteprima
            </a>
          </div>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {dates.map((date, idx) => {
            const dayData = daysMap[date];
            const hasContent = Boolean(dayData?.message || dayData?.photo_url);

            return (
              <button
                key={date}
                type="button"
                onClick={() => openDay(date)}
                className={`group relative rounded-xl p-4 text-left border transition cursor-pointer min-h-[110px] flex flex-col justify-between ${
                  hasContent
                    ? 'bg-emerald-950/60 border-emerald-500/40 hover:border-emerald-400'
                    : 'bg-stone-900/70 border-stone-700/70 hover:border-amber-400/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-amber-200">{idx + 1}</span>
                  {hasContent && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                      Pronto
                    </span>
                  )}
                </div>
                <div className="text-xs text-stone-400 mt-2">
                  {formatDayLabel(date)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-stone-900 border border-amber-500/30 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-amber-200">
                Casella del {formatDayLabel(selectedDate)}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="text-stone-400 hover:text-stone-200 text-sm cursor-pointer"
              >
                Chiudi
              </button>
            </div>

            <form onSubmit={handleSaveDay} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-300 mb-1.5">
                  Messaggio
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Scrivi un pensiero, una dedica o una sorpresa..."
                  className="w-full rounded-lg bg-stone-800 border border-stone-700 px-3 py-2 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-300 mb-1.5">
                  Foto (opzionale)
                </label>
                {daysMap[selectedDate]?.photo_url && !photoFile && (
                  <img
                    src={daysMap[selectedDate].photo_url!}
                    alt="Anteprima foto"
                    className="w-full h-40 object-cover rounded-lg mb-2 border border-stone-700"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-stone-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-stone-800 file:text-amber-200 hover:file:bg-stone-700 cursor-pointer"
                />
              </div>

              {error && (
                <p className="text-sm text-red-400 bg-red-950/50 border border-red-800/50 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="rounded-lg px-4 py-2 text-sm text-stone-300 hover:bg-stone-800 cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-semibold px-4 py-2 text-sm cursor-pointer"
                >
                  {saving ? 'Salvataggio...' : 'Salva casella'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
