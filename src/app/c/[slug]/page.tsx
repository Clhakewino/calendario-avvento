import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import CalendarViewer from '@/components/CalendarViewer';
import type { Calendar, CalendarDay } from '@/types/calendar';

async function PublicCalendarContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: calendar } = await supabase
    .from('calendars')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!calendar) {
    notFound();
  }

  const { data: days } = await supabase
    .from('calendar_days')
    .select('*')
    .eq('calendar_id', calendar.id);

  return (
    <CalendarViewer
      calendar={calendar as Calendar}
      days={(days ?? []) as CalendarDay[]}
    />
  );
}

export default function PublicCalendarPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-stone-950 text-amber-200 flex items-center justify-center">
          Caricamento calendario...
        </div>
      }
    >
      <PublicCalendarContent params={params} />
    </Suspense>
  );
}
