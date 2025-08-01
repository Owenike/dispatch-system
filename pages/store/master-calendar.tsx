// pages/store/master-calendar.tsx
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'
dayjs.extend(isoWeek)

interface CalendarItem {
  master_name: string
  service_name: string
  customer_name: string
  start_time: string
  end_time: string
  date: string
}

export default function MasterCalendarPage() {
  const companyId = '72a3c0be-2ea5-4686-b2f7-a46a04008275'

  const [items, setItems] = useState<CalendarItem[]>([])
  const [currentWeekStart, setCurrentWeekStart] = useState(dayjs().startOf('week').add(1, 'day')) // 週一

  const fetchData = async () => {
    const start = currentWeekStart.startOf('day')
    const end = start.add(7, 'day')

    const { data, error } = await supabase
      .from('appointments')
      .select(`
        start_time,
        end_time,
        customer_name,
        masters(name),
        services(name)
      `)
      .eq('company_id', companyId)
      .gte('start_time', start.toISOString())
      .lt('start_time', end.toISOString())
      .order('start_time', { ascending: true })

    if (error) {
      console.error('讀取錯誤', error)
      return
    }

    const formatted: CalendarItem[] = (data || []).map((item: any) => ({
      master_name: item.masters.name,
      service_name: item.services.name,
      customer_name: item.customer_name,
      start_time: dayjs(item.start_time).format('HH:mm'),
      end_time: dayjs(item.end_time).format('HH:mm'),
      date: dayjs(item.start_time).format('YYYY-MM-DD (dd)'),
    }))

    setItems(formatted)
  }

  useEffect(() => {
    fetchData()
  }, [currentWeekStart])

  return (
    <div className="min-h-screen p-6 bg-white text-gray-800">
      <h1 className="text-2xl font-bold mb-4 text-gray-900">🗓 師傅本週行事曆</h1>

      <div className="mb-4 flex gap-4">
        <button
          onClick={() => setCurrentWeekStart(currentWeekStart.subtract(7, 'day'))}
          className="bg-gray-200 px-3 py-1 rounded"
        >
          ← 上一週
        </button>
        <button
          onClick={() => setCurrentWeekStart(dayjs().startOf('week').add(1, 'day'))}
          className="bg-gray-200 px-3 py-1 rounded"
        >
          本週
        </button>
        <button
          onClick={() => setCurrentWeekStart(currentWeekStart.add(7, 'day'))}
          className="bg-gray-200 px-3 py-1 rounded"
        >
          下一週 →
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-gray-600">本週尚無排程</p>
      ) : (
        <table className="w-full border text-sm text-left">
          <thead className="bg-gray-100 text-gray-800">
            <tr>
              <th className="px-4 py-2">日期</th>
              <th className="px-4 py-2">師傅</th>
              <th className="px-4 py-2">時間</th>
              <th className="px-4 py-2">服務</th>
              <th className="px-4 py-2">顧客</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2">{a.date}</td>
                <td className="px-4 py-2">{a.master_name}</td>
                <td className="px-4 py-2">
                  {a.start_time} ~ {a.end_time}
                </td>
                <td className="px-4 py-2">{a.service_name}</td>
                <td className="px-4 py-2">{a.customer_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
