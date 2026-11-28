'use client';

import { useState } from 'react';
import { formatDayLabel, getDateRange, getTodayLocal, isDayUnlocked } from '@/lib/dates';
import type { Calendar, CalendarDay } from '@/types/calendar';

interface CalendarViewerProps {
  calendar: Calendar;
  days: CalendarDay[];
}

export default function CalendarViewer({ calendar, days }: CalendarViewerProps) {
  const dates = getDateRange(calendar.start_date, calendar.end_date);
  const today = getTodayLocal();

  const daysMap: Record<string, CalendarDay> = {};
  for (const d of days) {
    daysMap[d.day_date] = d;
  }

  const [openedDate, setOpenedDate] = useState<string | null>(null);
  const openedDay = openedDate ? daysMap[openedDate] : null;

  return (
    <main className="min-h-screen bg-gradient-to-b from-rose-950 via-red-950 to-stone-950 text-stone-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-10">
          <span className="inline-block text-4xl mb-2" aria-hidden="true">
            🎄
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-amber-100">
            {calendar.title}
          </h1>
          <p className="text-sm text-stone-400 mt-2">
            Dal {formatDayLabel(calendar.start_date)} al {formatDayLabel(calendar.end_date)} — apri una casella al giorno!
          </p>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {dates.map((date, idx) => {
            const unlocked = isDayUnlocked(date, today);

            return (
              <button
                key={date}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && setOpenedDate(date)}
                className={`relative rounded-xl p-4 text-left border transition min-h-[115px] flex flex-col justify-between ${
                  unlocked
                    ? 'bg-gradient-to-br from-amber-500/20 to-rose-900/40 border-amber-400/50 hover:border-amber-300 hover:scale-[1.02] cursor-pointer shadow-lg'
                    : 'bg-stone-900/50 border-stone-800 text-stone-500 cursor-not-allowed opacity-70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-2xl font-bold ${
                      unlocked ? 'text-amber-200' : 'text-stone-600'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-base" aria-hidden="true">
                    {unlocked ? '🎁' : '🔒'}
                  </span>
                </div>
                <div className="text-xs mt-2">
                  {unlocked ? (
                    <span className="text-amber-300/90 font-medium">
                      {formatDayLabel(date)} • Apri
                    </span>
                  ) : (
                    <span className="text-stone-500">
                      Disponibile il {formatDayLabel(date)}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {openedDate && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpenedDate(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-stone-900 border border-amber-500/30 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-amber-200">
                {formatDayLabel(openedDate)}
              </h2>
              <button
                type="button"
                onClick={() => setOpenedDate(null)}
                className="text-stone-400 hover:text-stone-200 text-sm cursor-pointer"
              >
                Chiudi
              </button>
            </div>

            {openedDay?.photo_url && (
              <img
                src={openedDay.photo_url}
                alt={`Sorpresa del ${formatDayLabel(openedDate)}`}
                className="w-full max-h-72 object-cover rounded-xl mb-4 border border-stone-700"
              />
            )}

            {openedDay?.message ? (
              <p className="text-stone-200 text-sm leading-relaxed whitespace-pre-wrap bg-stone-800/60 rounded-xl p-4 border border-stone-700/60">
                {openedDay.message}
              </p>
            ) : (
              !openedDay?.photo_url && (
                <p className="text-stone-400 text-sm italic">
                  Nessuna sorpresa inserita per questo giorno.
                </p>
              )
            )}
          </div>
        </div>
      )}
    </main>
  );
}
