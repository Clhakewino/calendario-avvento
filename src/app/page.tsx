'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const random = Math.random().toString(36).substring(2, 8);
  return base ? `${base}-${random}` : random;
}

export default function HomePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-24');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Inserisci un titolo per il calendario.');
      return;
    }

    if (endDate < startDate) {
      setError('La data di fine deve essere uguale o successiva alla data di inizio.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const slug = generateSlug(title);

      const { error: insertError } = await supabase
        .from('calendars')
        .insert({
          slug,
          title: title.trim(),
          start_date: startDate,
          end_date: endDate,
        });

      if (insertError) {
        throw insertError;
      }

      router.push(`/edit/${slug}`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Errore durante la creazione del calendario. Verifica la configurazione Supabase.';
      setError(message);
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-rose-950 via-red-950 to-stone-950 text-stone-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-stone-900/80 border border-amber-500/20 p-8 shadow-2xl backdrop-blur">
        <div className="text-center mb-8">
          <span className="inline-block text-3xl mb-2" aria-hidden="true">
            🎄
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-amber-200">
            Calendario dell&apos;Avvento
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            Crea il tuo calendario personalizzato, aggiungi foto e messaggi e condividilo.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-stone-300 mb-1.5">
              Titolo del calendario
            </label>
            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Es. Il nostro Avvento 2026"
              className="w-full rounded-lg bg-stone-800 border border-stone-700 px-3.5 py-2.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-stone-300 mb-1.5">
                Data inizio
              </label>
              <input
                id="startDate"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg bg-stone-800 border border-stone-700 px-3 py-2.5 text-sm text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
              />
            </div>

            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-stone-300 mb-1.5">
                Data fine
              </label>
              <input
                id="endDate"
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg bg-stone-800 border border-stone-700 px-3 py-2.5 text-sm text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-950/50 border border-red-800/50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-semibold py-2.5 text-sm transition cursor-pointer"
          >
            {loading ? 'Creazione in corso...' : 'Crea calendario'}
          </button>
        </form>
      </div>
    </main>
  );
}
