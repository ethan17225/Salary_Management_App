import 'server-only';
import { cookies } from 'next/headers';
import { todayIso } from './utils';

export async function getUserTodayIso(): Promise<string> {
  const cookieStore = await cookies();
  return todayIso(cookieStore.get('tz')?.value);
}
