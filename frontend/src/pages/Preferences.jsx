import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { Check, Loader2, Sparkles } from 'lucide-react'

const STYLES = ['캐주얼', '스트릿', '미니멀', '포멀', '스포티', '빈티지', '페미닌', '시크', '아메카지', '워크웨어']
const BRANDS = ['나이키', '아디다스', '뉴발란스', '무신사스탠다드', '리바이스', '커버낫', '아더에러', '반스', '컨버스', '마르디메크르디']
const COLORS = ['블랙', '화이트', '그레이', '네이비', '베이지', '브라운', '카키', '블루', '핑크', '레드']
const CATEGORIES = ['상의', '하의', '아우터', '원피스/셋업', '신발', '가방', '악세서리']

function MultiSelect({ items, selected, onChange, colorClass = 'bg-purple-50 border-purple-500 text-purple-700' }) {
  const toggle = (item) => {
    onChange(selected.includes(item) ? selected.filter(s => s !== item) : [...selected, item])
  }
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(item => (
        <button
          key={item}
          type="button"
          onClick={() => toggle(item)}
          className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-all ${
            selected.includes(item)
              ? colorClass
              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          {selected.includes(item) && <Check className="w-3 h-3 inline mr-1" />}
          {item}
        </button>
      ))}
    </div>
  )
}

export default function Preferences() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [aiDesc, setAiDesc] = useState('')
  const [aiSummary, setAiSummary] = useState('')
  const [pref, setPref] = useState({
    styles: [],
    brands: [],
    colors: [],
    sizes: { top: '', bottom: '', shoes: '' },
    price_min: 0,
    price_max: 200000,
    genders: 'unisex',
  })

  useEffect(() => {
    api.get('/api/preferences/').then(res => {
      const d = res.data
      setPref({
        styles: d.styles || [],
        brands: d.brands || [],
        colors: d.colors || [],
        sizes: d.sizes || { top: '', bottom: '', shoes: '' },
        price_min: d.price_min || 0,
        price_max: d.price_max || 200000,
        genders: d.genders || 'unisex',
      })
      if (d.ai_style_summary) setAiSummary(d.ai_style_summary)
    }).catch(() => {})
  }, [])

  const handleSave = async () => {
    setLoading(true)
    setSaved(false)
    try {
      await api.put('/api/preferences/', pref)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      alert('저장 실패: ' + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  const handleAiAnalyze = async () => {
    if (!aiDesc.trim()) return
    setAiLoading(true)
    try {
      const res = await api.post('/api/preferences/analyze-style', { description: aiDesc })
      setAiSummary(res.data.summary)
    } catch (err) {
      alert('AI 분석 실패: ' + (err.response?.data?.detail || err.message))
    } finally {
      setAiLoading(false)
    }
  }

  const handleSaveAndGo = async () => {
    await handleSave()
    navigate('/recommendations')
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">나의 패션 취향</h1>
          <p className="text-gray-500 mt-2">취향을 설정할수록 더 정확한 추천을 받을 수 있어요</p>
        </div>

        <div className="space-y-6">
          {/* AI 스타일 분석 */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <h2 className="font-bold text-gray-900">AI 스타일 분석</h2>
            </div>
            <textarea
              className="input-field resize-none h-24 mb-3"
              placeholder="예: 나는 주로 블랙 오버핏 티셔츠에 와이드 팬츠를 즐겨 입고, 스트릿과 캐주얼 감성을 좋아해요..."
              value={aiDesc}
              onChange={e => setAiDesc(e.target.value)}
            />
            <button
              onClick={handleAiAnalyze}
              disabled={aiLoading || !aiDesc.trim()}
              className="btn-primary flex items-center gap-2"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {aiLoading ? 'AI 분석 중...' : 'AI로 스타일 분석'}
            </button>
            {aiSummary && (
              <div className="mt-4 bg-purple-50 border border-purple-200 rounded-xl p-4 text-sm text-purple-800">
                <p className="font-medium mb-1">AI 스타일 분석 결과</p>
                <p>{aiSummary}</p>
              </div>
            )}
          </div>

          {/* 성별 */}
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 mb-4">성별 (의류 필터용)</h2>
            <div className="flex gap-3">
              {[['male', '남성'], ['female', '여성'], ['unisex', '모두']].map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setPref({ ...pref, genders: val })}
                  className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                    pref.genders === val
                      ? 'bg-purple-50 border-purple-500 text-purple-700'
                      : 'bg-white border-gray-200 text-gray-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 스타일 */}
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 mb-1">선호 스타일</h2>
            <p className="text-xs text-gray-400 mb-4">여러 개 선택 가능</p>
            <MultiSelect items={STYLES} selected={pref.styles} onChange={v => setPref({ ...pref, styles: v })} />
          </div>

          {/* 브랜드 */}
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 mb-1">선호 브랜드</h2>
            <p className="text-xs text-gray-400 mb-4">여러 개 선택 가능</p>
            <MultiSelect
              items={BRANDS}
              selected={pref.brands}
              onChange={v => setPref({ ...pref, brands: v })}
              colorClass="bg-blue-50 border-blue-500 text-blue-700"
            />
          </div>

          {/* 색상 */}
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 mb-1">선호 색상</h2>
            <p className="text-xs text-gray-400 mb-4">여러 개 선택 가능</p>
            <MultiSelect
              items={COLORS}
              selected={pref.colors}
              onChange={v => setPref({ ...pref, colors: v })}
              colorClass="bg-gray-900 border-gray-900 text-white"
            />
          </div>

          {/* 사이즈 */}
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 mb-4">내 사이즈</h2>
            <div className="grid grid-cols-3 gap-3">
              {[['top', '상의'], ['bottom', '하의'], ['shoes', '신발']].map(([key, label]) => (
                <div key={key}>
                  <label className="text-xs text-gray-500 mb-1 block">{label}</label>
                  <input
                    type="text"
                    className="input-field text-sm py-2"
                    placeholder={key === 'shoes' ? '270' : key === 'bottom' ? '30' : 'M'}
                    value={pref.sizes[key] || ''}
                    onChange={e => setPref({ ...pref, sizes: { ...pref.sizes, [key]: e.target.value } })}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 가격대 */}
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 mb-4">가격대 설정</h2>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">최소</label>
                <input
                  type="number"
                  className="input-field text-sm py-2"
                  value={pref.price_min}
                  onChange={e => setPref({ ...pref, price_min: Number(e.target.value) })}
                  step="10000" min="0"
                />
              </div>
              <span className="text-gray-400 mt-5">~</span>
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">최대</label>
                <input
                  type="number"
                  className="input-field text-sm py-2"
                  value={pref.price_max}
                  onChange={e => setPref({ ...pref, price_max: Number(e.target.value) })}
                  step="10000" min="0"
                />
              </div>
              <span className="text-gray-500 mt-5 text-sm whitespace-nowrap">원</span>
            </div>
            <p className="text-sm text-gray-400 mt-2">
              {pref.price_min.toLocaleString()}원 ~ {pref.price_max.toLocaleString()}원
            </p>
          </div>

          {/* 저장 버튼 */}
          <div className="flex gap-3">
            <button onClick={handleSave} className="btn-secondary flex-1" disabled={loading}>
              {loading ? '저장 중...' : saved ? '저장됨 ✓' : '저장'}
            </button>
            <button onClick={handleSaveAndGo} className="btn-primary flex-1" disabled={loading}>
              저장하고 추천 받기
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
