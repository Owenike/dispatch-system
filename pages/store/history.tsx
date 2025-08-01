// pages/store/history.tsx
import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import dayjs from 'dayjs'

interface RecordItem {
  store_name: string
  master_name: string
  service_name: string
  start_time: string
  end_time: string
}

export default function BookingHistoryPage() {
  const companyId = '72a3c0be-2ea5-4686-b2f7-a46a04008275'
  const [phone, setPhone] = useState('')
  const [records, setRecords] = useState<RecordItem[]>([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    setLoading(true)
    setSearched(true)
    setRecords([])

    const { data, error } = await supabase
      .from('appointments')
      .select(`
        start_time,
        end_time,
        customer_phone,
        masters(name),
        services(name),
        stores(name)
      `)
      .eq('company_id', companyId)
      .eq('customer_phone', phone)
      .order('start_time', { ascending: false })

    if (error) {
      console.error('讀取錯誤', error)
      setLoading(false)
      return
    }

    const list = (data || []).map((item: any) => ({
      store_name: item.stores.name,
      master_name: item.masters.name,
      service_name: item.services.name,
      start_time: dayjs(item.start_time).format('YYYY-MM-DD HH:mm'),
      end_time: dayjs(item.end_time).format('HH:mm'),
    }))

    setRecords(list)
    setLoading(false)
  }

  return (
    <div className="min-h-screen p-6 bg-white text-gray-800">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">🔍 查詢預約紀錄</h1>

        <div className="flex flex-col sm:flex-row gap-2 mb-6">
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="請輸入電話"
            className="border px-4 py-2 rounded w-full sm:w-80"
          />
          <button
            onClick={handleSearch}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            查詢
          </button>
        </div>

        {loading && <p className="text-gray-600">查詢中...</p>}

        {searched && !loading && (
          <>
            {records.length === 0 ? (
              <p className="text-gray-600">查無紀錄</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border text-sm text-left">
                  <thead className="bg-gray-100 text-gray-800">
                    <tr>
                      <th className="px-4 py-2">分店</th>
                      <th className="px-4 py-2">師傅</th>
                      <th className="px-4 py-2">時間</th>
                      <th className="px-4 py-2">服務</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r, i) => (
                      <tr key={i} className="border-t">
                        <td className="px-4 py-2">{r.store_name}</td>
                        <td className="px-4 py-2">{r.master_name}</td>
                        <td className="px-4 py-2">
                          {r.start_time} ~ {r.end_time}
                        </td>
                        <td className="px-4 py-2">{r.service_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
