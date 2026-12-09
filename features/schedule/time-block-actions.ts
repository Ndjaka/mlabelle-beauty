'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentAuthUser } from '@/features/auth/queries';
import { isAdminUser } from '@/features/auth/utils';
import { addTimeBlock, removeTimeBlock } from './time-block-mutations';
import { validateTimeBlockInput } from './time-block-utils';
import type { TimeBlockInput } from '@/types/schedule';
import type { ActionResult } from '@/types/action';

export async function addTimeBlockAction(input: TimeBlockInput): Promise<ActionResult> {
  if (!isAdminUser(await getCurrentAuthUser())) {
    return { success: false, error: 'Accès non autorisé.' };
  }
  const error = validateTimeBlockInput(input);
  if (error) return { success: false, error };
  try {
    await addTimeBlock(input);
  } catch (error) {
    console.error('Failed to add time block', error);
    return { success: false, error: 'Impossible d’ajouter ce blocage. Veuillez réessayer.' };
  }
  revalidatePath('/schedule');
  revalidatePath('/booking/[date]', 'page');
  revalidatePath('/booking/[date]/confirm', 'page');
  return { success: true };
}

export async function removeTimeBlockAction(id: string): Promise<ActionResult> {
  if (!isAdminUser(await getCurrentAuthUser())) {
    return { success: false, error: 'Accès non autorisé.' };
  }
  try {
    await removeTimeBlock(id);
  } catch (error) {
    console.error('Failed to remove time block', error);
    return { success: false, error: 'Impossible de supprimer ce blocage. Veuillez réessayer.' };
  }
  revalidatePath('/schedule');
  revalidatePath('/booking/[date]', 'page');
  revalidatePath('/booking/[date]/confirm', 'page');
  return { success: true };
}
