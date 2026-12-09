import { createServerClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/service-role';
import { formatSalonDateKey } from '@/features/booking/salon-time';
import { countTimeBlockConflicts, getTimeBlockRange } from './time-block-utils';
import type { TimeRange } from '@/types/booking';
import type { TimeBlockWithConflicts } from '@/types/schedule';

export async function getTimeBlocksForDate(date: Date): Promise<TimeRange[]> {
  // Only availability times leave this trusted query; private reasons stay private.
  const supabase = createServiceRoleClient();
  const dateKey = formatSalonDateKey(date);
  const { data, error } = await supabase
    .from('time_blocks')
    .select('start_date, end_date, start_time, end_time')
    .lte('start_date', dateKey)
    .gte('end_date', dateKey);
  if (error) throw new Error(error.message);
  return (data ?? []).flatMap((block) => {
    const range = getTimeBlockRange(block, dateKey);
    return range ? [range] : [];
  });
}

export async function getAllTimeBlocks(): Promise<TimeBlockWithConflicts[]> {
  const supabase = await createServerClient();
  const now = new Date();
  const { data, error } = await supabase
    .from('time_blocks')
    .select('id, start_date, end_date, start_time, end_time, reason')
    .gte('end_date', formatSalonDateKey(now))
    .order('start_date')
    .order('start_time');
  if (error) throw new Error(error.message);
  if (!data?.length) return [];

  const lastEnd = data.map((block) => getTimeBlockRange(block, block.end_date)?.end)
    .reduce<Date>((latest, end) => end && end > latest ? end : latest, now);
  const { data: bookings, error: bookingsError } = await supabase
    .from('bookings')
    .select('starts_at, ends_at, status')
    .in('status', ['pending', 'confirmed'])
    .gt('ends_at', now.toISOString())
    .lt('starts_at', lastEnd.toISOString());
  if (bookingsError) throw new Error(bookingsError.message);

  return data.map((block) => ({
    ...block,
    reason: block.reason ?? undefined,
    conflictCount: countTimeBlockConflicts(block, bookings ?? []),
  }));
}
