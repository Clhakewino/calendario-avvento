export interface Calendar {
  id: string;
  slug: string;
  title: string;
  start_date: string; // YYYY-MM-DD
  end_date: string;   // YYYY-MM-DD
  created_at: string;
}

export interface CalendarDay {
  id: string;
  calendar_id: string;
  day_date: string;   // YYYY-MM-DD
  message: string | null;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
}
