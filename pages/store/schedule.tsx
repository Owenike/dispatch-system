// pages/store/schedule.tsx
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import dayjs from 'dayjs'

interface ScheduleItem {
  master_name: string
  service_name: string
  customer_name: string
  start_time: string
  end_time: string
}

export default function SchedulePage() {
  const companyId = '72a3c0be-2ea5-4686-b2f7-a46a04008275'
  const today = dayjs().format('YYYY-MM-DD')

  const [schedules, setSchedules] = useState<ScheduleItem[]>([])

  useEffect(() => {
    fetchSchedule()
  }, [])

  const fetchSchedule = async () => {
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
      .gte('start_time', `${today}T00:00:00`)
      .lt('start_time', `${today}T23:59:59`)
      .order('start_time', { ascending: true })

    if (error) {
      console.error('讀取失敗', error)
      return
    }

    const formatted: ScheduleItem[] = (data || []).map((item: any) => ({
      master_name: item.masters.name,
      service_name: item.services.name,
      customer_name: item.customer_name,
      start_time: dayjs(item.start_time).format('HH:mm'),
      end_time: dayjs(item.end_time).format('HH:mm'),
    }))

    setSchedules(formatted)
  }

  return (
    <div className="min-h-screen p-6 bg-white text-gray-800">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-gray-900">📅 今日師傅排程</h1>

        {schedules.length === 0 ? (
          <p className="text-gray-600">今天尚無預約</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border text-left text-sm">
              <thead className="bg-gray-100 text-gray-800">
                <tr>
                  <th className="px-4 py-2">師傅</th>
                  <th className="px-4 py-2">時間</th>
                  <th className="px-4 py-2">服務項目</th>
                  <th className="px-4 py-2">顧客姓名</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((s, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-4 py-2">{s.master_name}</td>
                    <td className="px-4 py-2">
                      {s.start_time} ~ {s.end_time}
                    </td>
                    <td className="px-4 py-2">{s.service_name}</td>
                    <td className="px-4 py-2">{s.customer_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
