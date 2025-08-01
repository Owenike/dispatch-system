// pages/admin/manage.tsx
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

const companyId = '72a3c0be-2ea5-4686-b2f7-a46a04008275'

export default function AdminManagePage() {
  const [masters, setMasters] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [newMasterName, setNewMasterName] = useState('')
  const [newServiceName, setNewServiceName] = useState('')
  const [newServiceMinutes, setNewServiceMinutes] = useState(60)

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    const { data: m } = await supabase
      .from('masters')
      .select('*')
      .eq('company_id', companyId)

    const { data: s } = await supabase
      .from('services')
      .select('*')
      .eq('company_id', companyId)

    setMasters(m || [])
    setServices(s || [])
  }

  const addMaster = async () => {
    if (!newMasterName) return
    await supabase.from('masters').insert({
      company_id: companyId,
      name: newMasterName,
    })
    setNewMasterName('')
    fetchAll()
  }

  const toggleMaster = async (id: string, is_active: boolean) => {
    await supabase.from('masters').update({ is_active: !is_active }).eq('id', id)
    fetchAll()
  }

  const addService = async () => {
    if (!newServiceName) return
    await supabase.from('services').insert({
      company_id: companyId,
      name: newServiceName,
      duration_minutes: newServiceMinutes,
    })
    setNewServiceName('')
    setNewServiceMinutes(60)
    fetchAll()
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white text-gray-800">
      <h1 className="text-2xl font-bold mb-4">🧑‍🔧 師傅 / 服務管理</h1>

      {/* 新增師傅 */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">新增師傅</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={newMasterName}
            onChange={(e) => setNewMasterName(e.target.value)}
            placeholder="師傅名稱"
            className="border px-3 py-2 w-60"
          />
          <button onClick={addMaster} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            新增
          </button>
        </div>
      </div>

      {/* 師傅清單 */}
      <h2 className="text-lg font-semibold mb-2">師傅清單</h2>
      <table className="w-full border text-sm mb-10">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2">姓名</th>
            <th className="px-4 py-2">狀態</th>
            <th className="px-4 py-2">操作</th>
          </tr>
        </thead>
        <tbody>
          {masters.map((m) => (
            <tr key={m.id} className="border-t">
              <td className="px-4 py-2">{m.name}</td>
              <td className="px-4 py-2">{m.is_active ? '啟用中' : '已停用'}</td>
              <td className="px-4 py-2">
                <button
                  onClick={() => toggleMaster(m.id, m.is_active)}
                  className="text-sm text-blue-600 underline"
                >
                  {m.is_active ? '停用' : '啟用'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 新增服務 */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">新增服務項目</h2>
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={newServiceName}
            onChange={(e) => setNewServiceName(e.target.value)}
            placeholder="服務名稱"
            className="border px-3 py-2 w-60"
          />
          <input
            type="number"
            value={newServiceMinutes}
            onChange={(e) => setNewServiceMinutes(Number(e.target.value))}
            className="border px-3 py-2 w-28"
            placeholder="時長(分鐘)"
            min={1}
          />
          <button onClick={addService} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            新增
          </button>
        </div>
      </div>

      {/* 服務清單 */}
      <h2 className="text-lg font-semibold mb-2">服務清單</h2>
      <table className="w-full border text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2">名稱</th>
            <th className="px-4 py-2">時長</th>
          </tr>
        </thead>
        <tbody>
          {services.map((s) => (
            <tr key={s.id} className="border-t">
              <td className="px-4 py-2">{s.name}</td>
              <td className="px-4 py-2">{s.duration_minutes} 分鐘</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
