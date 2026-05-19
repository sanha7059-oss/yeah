import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import ProductCard from '../components/ProductCard'
import { Sparkles, Settings, Upload, RefreshCw, TrendingUp, ShoppingBag, Heart } from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [aiComment, setAiComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [crawling, setCrawling] = useState(false)
  const [stats, setStats] = useState({ total: 0 })

  const loadRecommendations = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/products/recommendations?limit=8')
      setProducts(res.data.products)
      setStats({ total: res.data.total })
      if (res.data.ai_comment) setAiComment(res.data.ai_comment)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCrawl = async () => {
    setCrawling(true)
    try {
      await api.post('/api/products/crawl', { platforms: ['musinsa', 'zigzag', 'wconcept', '29cm'], keywords: [], max_items: 50 })
      await loadRecommendations()
    } catch (err) {
      console.error(err)
    } finally {
      setCrawling(false)
    }
  }

  useEffect(() => { loadRecommendations() }, [])

  const quickActions = [
    { to: '/preferences', icon: Settings, label: '취향 설정', color: 'bg-purple-100 text-purple-600' },
    { to: '/upload', icon: Upload, label: '구매내역 분석', color: 'bg-blue-100 text-blue-600' },
    { to: '/recommendations', icon: TrendingUp, label: '전체 추천', color: 'bg-green-100 text-green-600' },
    { to: '/wishlist', icon: Heart, label: '위시리스트', color: 'bg-pink-100 text-pink-600' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* 인사 */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            안녕하세요, {user?.username}님! 👋
          </h1>
          <p className="text-gray-500 mt-1">오늘의 맞춤 패션 추천을 확인해보세요</p>
        </div>

        {/* 빠른 메뉴 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {quickActions.map(({ to, icon: Icon, label, color }) => (
            <Link key={to} to={to} className="card p-4 flex items-center gap-3 hover:scale-105 transition-transform">
              <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="font-medium text-sm text-gray-700">{label}</span>
            </Link>
          ))}
        </div>

        {/* AI 멘트 */}
        {aiComment && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 rounded-2xl p-4 mb-6 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-purple-800">{aiComment}</p>
          </div>
        )}

        {/* 추천 상품 */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">맞춤 추천 상품</h2>
            <p className="text-sm text-gray-400">{stats.total}개의 상품 중 취향에 맞는 상품</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCrawl}
              disabled={crawling}
              className="btn-secondary text-sm py-2 px-4 flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${crawling ? 'animate-spin' : ''}`} />
              {crawling ? '수집 중...' : '상품 갱신'}
            </button>
            <Link to="/recommendations" className="btn-primary text-sm py-2 px-4">
              더보기
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="aspect-[4/5] bg-gray-200 animate-pulse" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2" />
                  <div className="h-4 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">아직 추천 상품이 없어요</p>
            <button onClick={handleCrawl} className="btn-primary">상품 수집 시작</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
