import { useState, useEffect } from 'react'
import api from '../services/api'
import ProductCard from '../components/ProductCard'
import { Heart, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Wishlist() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/products/saved')
      .then(res => setProducts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleSaveChange = (productId, saved) => {
    if (!saved) setProducts(prev => prev.filter(p => p.id !== productId))
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-pink-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">위시리스트</h1>
            <p className="text-sm text-gray-400">{products.length}개 상품 저장됨</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="aspect-[4/5] bg-gray-200 animate-pulse" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 bg-gray-200 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <ShoppingBag className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">저장된 상품이 없어요</p>
            <p className="text-sm text-gray-400 mb-6">마음에 드는 상품에 하트를 눌러보세요</p>
            <Link to="/recommendations" className="btn-primary">추천 상품 보기</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                isSaved={true}
                onSaveChange={handleSaveChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
