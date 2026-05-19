import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import ProductCard from '../components/ProductCard'
import { Filter, Search, ChevronDown, Loader2 } from 'lucide-react'

const PLATFORMS = [
  { value: '', label: '전체 플랫폼' },
  { value: 'musinsa', label: '무신사' },
  { value: 'zigzag', label: '지그재그' },
  { value: 'wconcept', label: 'W컨셉' },
  { value: '29cm', label: '29CM' },
]

const CATEGORIES = [
  { value: '', label: '전체 카테고리' },
  { value: '상의', label: '상의' },
  { value: '하의', label: '하의' },
  { value: '아우터', label: '아우터' },
  { value: '원피스', label: '원피스/셋업' },
  { value: '신발', label: '신발' },
  { value: '가방', label: '가방' },
  { value: '악세서리', label: '악세서리' },
]

export default function Recommendations() {
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [aiComment, setAiComment] = useState('')
  const [platform, setPlatform] = useState('')
  const [category, setCategory] = useState('')
  const [searchQ, setSearchQ] = useState('')
  const [page, setPage] = useState(0)
  const LIMIT = 20

  const load = useCallback(async (reset = false) => {
    setLoading(true)
    try {
      const offset = reset ? 0 : page * LIMIT
      let url = `/api/products/recommendations?limit=${LIMIT}&offset=${offset}`
      if (platform) url += `&platform=${platform}`
      if (category) url += `&category=${encodeURIComponent(category)}`
      const res = await api.get(url)
      if (reset) {
        setProducts(res.data.products)
        setPage(0)
      } else {
        setProducts(prev => [...prev, ...res.data.products])
      }
      setTotal(res.data.total)
      if (res.data.ai_comment) setAiComment(res.data.ai_comment)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [platform, category, page])

  useEffect(() => { load(true) }, [platform, category])

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQ.trim()) return
    setLoading(true)
    try {
      const res = await api.get(`/api/products/search?q=${encodeURIComponent(searchQ)}&limit=40`)
      setProducts(res.data.products)
      setTotal(res.data.total)
      setAiComment('')
    } finally {
      setLoading(false)
    }
  }

  const loadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    load(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">맞춤 추천</h1>
          <p className="text-gray-500 text-sm mt-1">총 {total}개 상품</p>
        </div>

        {/* 검색 & 필터 */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="input-field pl-9"
                placeholder="상품명, 브랜드 검색..."
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary px-4">검색</button>
          </form>

          <div className="flex gap-2">
            <div className="relative">
              <select
                className="appearance-none input-field pr-8 py-2 text-sm"
                value={platform}
                onChange={e => setPlatform(e.target.value)}
              >
                {PLATFORMS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select
                className="appearance-none input-field pr-8 py-2 text-sm"
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* AI 멘트 */}
        {aiComment && (
          <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 mb-5 text-sm text-purple-700 flex gap-2">
            <span>✨</span>
            <p>{aiComment}</p>
          </div>
        )}

        {/* 상품 그리드 */}
        {loading && products.length === 0 ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Filter className="w-10 h-10 mx-auto mb-3" />
            <p>조건에 맞는 상품이 없어요</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            {products.length < total && (
              <div className="text-center mt-8">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="btn-secondary px-8 flex items-center gap-2 mx-auto"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  더 불러오기 ({products.length}/{total})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
