import { useState } from 'react'
import api from '../services/api'
import { Upload as UploadIcon, Plus, Trash2, Loader2, CheckCircle, Camera } from 'lucide-react'

export default function Upload() {
  const [activeTab, setActiveTab] = useState('receipt')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState([{ name: '', brand: '', price: '', category: '', date: '' }])
  const [manualResult, setManualResult] = useState(null)

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    setResult(null)
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target.result)
    reader.readAsDataURL(f)
  }

  const handleReceiptUpload = async () => {
    if (!file) return
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await api.post('/api/uploads/receipt', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(res.data)
    } catch (err) {
      alert('업로드 실패: ' + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  const addItem = () => setItems([...items, { name: '', brand: '', price: '', category: '', date: '' }])
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i))
  const updateItem = (i, key, val) => {
    const next = [...items]
    next[i] = { ...next[i], [key]: val }
    setItems(next)
  }

  const handleManualSubmit = async () => {
    const valid = items.filter(it => it.name.trim())
    if (!valid.length) { alert('상품명을 입력해주세요'); return }
    setLoading(true)
    try {
      const payload = {
        source: 'manual',
        items: valid.map(it => ({
          ...it,
          price: it.price ? parseInt(it.price) : null,
        }))
      }
      const res = await api.post('/api/uploads/purchase-history', payload)
      setManualResult(res.data)
    } catch (err) {
      alert('저장 실패: ' + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">구매내역 분석</h1>
          <p className="text-gray-500 text-sm mt-1">구매 내역을 분석해 AI가 취향을 자동 업데이트합니다</p>
        </div>

        {/* 탭 */}
        <div className="flex bg-white border border-gray-200 rounded-xl p-1 mb-6">
          <button
            onClick={() => setActiveTab('receipt')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'receipt' ? 'bg-purple-600 text-white' : 'text-gray-500'
            }`}
          >
            영수증 이미지 업로드
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'manual' ? 'bg-purple-600 text-white' : 'text-gray-500'
            }`}
          >
            직접 입력
          </button>
        </div>

        {activeTab === 'receipt' && (
          <div className="space-y-4">
            <div className="card p-6">
              <label className="block cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                {preview ? (
                  <div className="relative">
                    <img src={preview} alt="영수증" className="w-full max-h-64 object-contain rounded-xl" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl opacity-0 hover:opacity-100 transition-opacity">
                      <p className="text-white text-sm">클릭하여 변경</p>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-purple-400 transition-colors">
                    <Camera className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">영수증 이미지 업로드</p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP 지원</p>
                  </div>
                )}
              </label>
            </div>

            {file && (
              <button
                onClick={handleReceiptUpload}
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadIcon className="w-4 h-4" />}
                {loading ? 'AI 분석 중...' : '영수증 분석 시작'}
              </button>
            )}

            {result && (
              <div className="card p-5 space-y-4">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">분석 완료!</span>
                </div>
                {result.summary && (
                  <div className="bg-purple-50 rounded-xl p-4 text-sm text-purple-800">
                    <p className="font-medium mb-1">구매 패턴 분석</p>
                    <p>{result.summary}</p>
                  </div>
                )}
                {result.items?.length > 0 && (
                  <div>
                    <p className="font-medium text-sm text-gray-700 mb-2">인식된 상품 ({result.items.length}개)</p>
                    <div className="space-y-2">
                      {result.items.map((item, i) => (
                        <div key={i} className="flex justify-between items-center py-2 border-b border-gray-100 text-sm">
                          <span className="font-medium">{item.name}</span>
                          <span className="text-gray-500">{item.price ? `${Number(item.price).toLocaleString()}원` : '-'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {result.style_tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {result.style_tags.map(tag => (
                      <span key={tag} className="tag bg-purple-100 text-purple-700 text-xs">#{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'manual' && (
          <div className="space-y-4">
            <div className="card p-5">
              <div className="space-y-3">
                {items.map((item, i) => (
                  <div key={i} className="p-3 bg-gray-50 rounded-xl">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-medium text-gray-500">상품 {i + 1}</span>
                      {items.length > 1 && (
                        <button onClick={() => removeItem(i)} className="text-red-400 hover:text-red-600">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input className="input-field text-sm py-2 col-span-2" placeholder="상품명 *"
                        value={item.name} onChange={e => updateItem(i, 'name', e.target.value)} />
                      <input className="input-field text-sm py-2" placeholder="브랜드"
                        value={item.brand} onChange={e => updateItem(i, 'brand', e.target.value)} />
                      <input className="input-field text-sm py-2" placeholder="가격 (숫자)"
                        type="number" value={item.price} onChange={e => updateItem(i, 'price', e.target.value)} />
                      <input className="input-field text-sm py-2" placeholder="카테고리 (예: 상의)"
                        value={item.category} onChange={e => updateItem(i, 'category', e.target.value)} />
                      <input className="input-field text-sm py-2" placeholder="구매일 (예: 2024-01)"
                        value={item.date} onChange={e => updateItem(i, 'date', e.target.value)} />
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={addItem} className="mt-3 flex items-center gap-1.5 text-sm text-purple-600 hover:text-purple-700">
                <Plus className="w-4 h-4" />
                상품 추가
              </button>
            </div>

            <button
              onClick={handleManualSubmit}
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'AI 분석 중...' : '저장 및 취향 분석'}
            </button>

            {manualResult && (
              <div className="card p-5">
                <div className="flex items-center gap-2 text-green-600 mb-3">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">분석 완료! 취향이 업데이트되었습니다</span>
                </div>
                {manualResult.ai_analysis && (
                  <div className="bg-purple-50 rounded-xl p-4 text-sm text-purple-800">
                    <p className="font-medium mb-1">스타일 분석</p>
                    <p>{manualResult.ai_analysis}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
