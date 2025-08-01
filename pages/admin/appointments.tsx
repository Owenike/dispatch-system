// pages/admin/appointments.tsx
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import dayjs from 'dayjs'

interface Appointment {
  store_name: string
  master_name: string
  service_name: string
  customer_name: string
  start_time: string
  end_time: string
}

export default function AdminAppointmentsPage() {
  const companyId = '72a3c0be-2ea5-4686-b2f7-a46a04008275'
  const [appointments, setAppointments] = useState<Appointment[]>([])

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    const { data, error } = await supabase
      .from('appointments')
      .select(`
        start_time,
        end_time,
        customer_name,
        masters(name),
        services(name),
        stores(name)
      `)
      .eq('company_id', companyId)
      .order('start_time', { ascending: false })

    if (error) {
      console.error('讀取失敗', error)
      return
    }

    const list: Appointment[] = (data || []).map((item: any) => ({
      store_name: item.stores.name,
      master_name: item.masters.name,
      service_name: item.services.name,
      customer_name: item.customer_name,
      start_time: dayjs(item.start_time).format('YYYY-MM-DD HH:mm'),
      end_time: dayjs(item.end_time).format('HH:mm'),
    }))

    setAppointments(list)
  }

  return (
    <div className="min-h-screen p-6 bg-white text-gray-800">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-gray-900">📋 所有預約紀錄</h1>

        {appointments.length === 0 ? (
          <p className="text-gray-600">尚無資料</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border text-sm text-left">
              <thead className="bg-gray-100 text-gray-800">
                <tr>
                  <th className="px-4 py-2">分店</th>
                  <th className="px-4 py-2">師傅</th>
                  <th className="px-4 py-2">時間</th>
                  <th className="px-4 py-2">服務</th>
                  <th className="px-4 py-2">顧客</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-4 py-2">{a.store_name}</td>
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
          </div>
        )}
      </div>
    </div>
  )
}
