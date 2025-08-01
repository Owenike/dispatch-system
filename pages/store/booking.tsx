import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import dayjs from 'dayjs'

const companyId = '72a3c0be-2ea5-4686-b2f7-a46a04008275'
const storeId = 'fc4179f2-c89d-4f5d-a6a1-4a04a57a220b'

interface Master {
  id: string
  name: string
}

interface Service {
  id: string
  name: string
  duration_minutes: number
}

export default function BookingPage() {
  const [masters, setMasters] = useState<Master[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [selectedMaster, setSelectedMaster] = useState('')
  const [selectedService, setSelectedService] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [message, setMessage] = useState('')
  const [blockedTimes, setBlockedTimes] = useState<string[]>([])
  const [preBlock, setPreBlock] = useState(1)
  const [postBlock, setPostBlock] = useState(1)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    if (selectedMaster && ready) {
      fetchBlockedTimes(selectedMaster)
    }
  }, [selectedMaster, ready])

  const fetchInitialData = async () => {
    const { data: m } = await supabase
      .from('masters')
      .select('id, name')
      .eq('company_id', companyId)
      .eq('is_active', true)

    const { data: s } = await supabase
      .from('services')
      .select('id, name, duration_minutes')
      .eq('company_id', companyId)

    const { data: config } = await supabase
      .from('company_settings')
      .select('pre_block_hours, post_block_hours')
      .eq('company_id', companyId)
      .single()

    setMasters(m || [])
    setServices(s || [])
    setPreBlock(config?.pre_block_hours || 1)
    setPostBlock(config?.post_block_hours || 1)
    setReady(true)
  }

  const fetchBlockedTimes = async (masterId: string) => {
    const { data: appointments } = await supabase
      .from('appointments')
      .select('start_time, end_time')
      .eq('company_id', companyId)
      .eq('master_id', masterId)

    const timesToBlock: string[] = []

    appointments?.forEach((a) => {
      const start = dayjs(a.start_time).subtract(preBlock, 'hour')
      const end = dayjs(a.end_time).add(postBlock, 'hour')
      let current = start.startOf('hour').clone()

      while (current.isBefore(end)) {
        timesToBlock.push(current.format('HH:mm'))
        current = current.add(30, 'minute')
      }
    })

    setBlockedTimes(timesToBlock)
  }

  const handleSubmit = async () => {
    setMessage('')

    if (!selectedMaster || !selectedService || !selectedTime || !customerName || !customerPhone) {
      setMessage('❌ 請填寫所有欄位')
      return
    }

    const service = services.find((s) => s.id === selectedService)

    if (!service) {
      setMessage('❌ 找不到對應服務設定')
      return
    }

    const startTimeISO = dayjs(`${dayjs().format('YYYY-MM-DD')}T${selectedTime}`).toISOString()
    const endTime = dayjs(startTimeISO).add(service.duration_minutes, 'minute').toISOString()

    const { error } = await supabase.from('appointments').insert({
      company_id: companyId,
      store_id: storeId,
      master_id: selectedMaster,
      service_id: selectedService,
      customer_name: customerName,
      customer_phone: customerPhone,
      start_time: startTimeISO,
      end_time: endTime // ✅ 修正處
    })

    if (error) {
      setMessage('❌ 預約失敗')
      console.error(JSON.stringify(error, null, 2))
    } else {
      setMessage('✅ 預約成功')
      setSelectedMaster('')
      setSelectedService('')
      setSelectedTime('')
      setCustomerName('')
      setCustomerPhone('')
    }
  }

  const timeOptions = Array.from({ length: 24 * 2 }, (_, i) =>
    dayjs().startOf('day').add(i * 30, 'minute').format('HH:mm')
  )

  return (
    <div className="min-h-screen p-6 bg-white text-gray-800">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">預約服務</h1>

        <label className="block mb-2 font-medium">選擇師傅</label>
        <select
          className="w-full border px-3 py-2 mb-4 rounded"
          value={selectedMaster}
          onChange={(e) => setSelectedMaster(e.target.value)}
        >
          <option value="">請選擇</option>
          {masters.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>

        <label className="block mb-2 font-medium">選擇服務</label>
        <select
          className="w-full border px-3 py-2 mb-4 rounded"
          value={selectedService}
          onChange={(e) => setSelectedService(e.target.value)}
        >
          <option value="">請選擇</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <label className="block mb-2 font-medium">選擇時間</label>
        <select
          className="w-full border px-3 py-2 mb-4 rounded"
          value={selectedTime}
          onChange={(e) => setSelectedTime(e.target.value)}
        >
          <option value="">請選擇</option>
          {timeOptions.map((time) => (
            <option
              key={time}
              value={time}
              disabled={blockedTimes.includes(time)}
            >
              {time} {blockedTimes.includes(time) ? '（已被封鎖）' : ''}
            </option>
          ))}
        </select>

        <label className="block mb-2 font-medium">顧客姓名</label>
        <input
          type="text"
          className="w-full border px-3 py-2 mb-4 rounded"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />

        <label className="block mb-2 font-medium">顧客電話</label>
        <input
          type="text"
          className="w-full border px-3 py-2 mb-4 rounded"
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
        />

        <button
          onClick={handleSubmit}
          className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
        >
          提交預約
        </button>

        {message && <p className="mt-4 font-medium">{message}</p>}
      </div>
    </div>
  )
}
