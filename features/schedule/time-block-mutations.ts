import { createServerClient } from '@/lib/supabase/server';
import type { TimeBlockInput } from '@/types/schedule';

export async function addTimeBlock(input: TimeBlockInput): Promise<void> {
  const supabase = await createServerClient();
  const { error } = await supabase.from('time_blocks').insert({
    start_date: input.start_date,
    end_date: input.end_date,
    start_time: input.start_time,
    end_time: input.end_time,
    reason: input.reason?.trim() || null,
  });
  if (error) throw new Error(error.message);
}

export async function removeTimeBlock(id: string): Promise<void> {
  const supabase = await createServerClient();
  const { error } = await supabase.from('time_blocks').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
