import { SchedulePage } from '@/components/ui/dashboard/schedule/schedule-page'
import { getAllDaysOff, getAllScheduleRules } from '@/features/schedule/queries'
import { getAllTimeBlocks } from '@/features/schedule/time-block-queries'

export default async function ScheduleRoute() {
  const [rules, daysOff, timeBlocks] = await Promise.all([
    getAllScheduleRules(),
    getAllDaysOff(),
    getAllTimeBlocks(),
  ])

  return <SchedulePage rules={rules} daysOff={daysOff} timeBlocks={timeBlocks} />
}
