// pages/admin/settings.tsx
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function AdminSettings() {
  const companyId = '72a3c0be-2ea5-4686-b2f7-a46a04008275' // 你的公司 ID

  const [preBlockHours, setPreBlockHours] = useState<number>(1)
  const [postBlockHours, setPostBlockHours] = useState<number>(1)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from('company_settings')
        .select('*')
        .eq('company_id', companyId)
        .single()

      if (data) {
        setPreBlockHours(data.pre_block_hours)
        setPostBlockHours(data.post_block_hours)
      } else {
        console.log('尚未建立設定，使用預設值')
      }

      if (error) {
        console.error('讀取錯誤', error.message)
      }
    }

    fetchSettings()
  }, [])

  const handleSave = async () => {
    setLoading(true)
    setMessage('')

    const { error } = await supabase.from('company_settings').upsert({
      company_id: companyId,
      pre_block_hours: preBlockHours,
      post_block_hours: postBlockHours,
    })

    if (error) {
      setMessage('❌ 儲存失敗')
      console.error(error)
    } else {
      setMessage('✅ 儲存成功')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen p-8 bg-white text-gray-800">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">公司派遣封鎖設定</h1>

      <div className="mb-5">
        <label className="block font-semibold text-gray-700 mb-1">
          服務前封鎖幾小時：
        </label>
        <input
          type="number"
          min={0}
          value={preBlockHours}
          onChange={(e) => setPreBlockHours(Number(e.target.value))}
          className="border border-gray-400 rounded px-3 py-2 w-60 text-lg"
        />
      </div>

      <div className="mb-6">
        <label className="block font-semibold text-gray-700 mb-1">
          服務後封鎖幾小時：
        </label>
        <input
          type="number"
          min={0}
          value={postBlockHours}
          onChange={(e) => setPostBlockHours(Number(e.target.value))}
          className="border border-gray-400 rounded px-3 py-2 w-60 text-lg"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="bg-blue-600 text-white px-6 py-2 rounded text-lg hover:bg-blue-700 transition"
      >
        {loading ? '儲存中...' : '儲存設定'}
      </button>

      {message && (
        <p className="mt-4 font-medium text-green-700 text-lg">{message}</p>
      )}
    </div>
  )
}
