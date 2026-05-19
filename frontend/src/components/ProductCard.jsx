import { useState } from 'react'
import { Heart, ExternalLink, Tag } from 'lucide-react'
import api from '../services/api'

const PLATFORM_COLORS = {
  musinsa: 'bg-blue-100 text-blue-700',
  zigzag: 'bg-pink-100 text-pink-700',
  wconcept: 'bg-purple-100 text-purple-700',
  '29cm': 'bg-orange-100 text-orange-700',
}

export default function ProductCard({ product, isSaved: initialSaved = false, onSaveChange }) {
  const [saved, setSaved] = useState(initialSaved)
  const [loading, setLoading] = useState(false)

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post(`/api/products/${product.id}/save`)
      setSaved(res.data.saved)
      onSaveChange?.(product.id, res.data.saved)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card group overflow-hidden">
      <div className="relative overflow-hidden bg-gray-100 aspect-[4/5]">
        <img
          src={product.image_url || `https://picsum.photos/seed/${product.id}/400/500`}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { e.target.src = `https://picsum.photos/seed/${product.id}/400/500` }}
        />
        {product.discount_rate > 0 && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            -{Math.round(product.discount_rate)}%
          </div>
        )}
        <button
          onClick={handleSave}
          disabled={loading}
          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all ${
            saved ? 'bg-red-500 text-white' : 'bg-white text-gray-400 hover:text-red-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
        <div className="absolute bottom-2 left-2">
          <span className={`tag text-xs ${PLATFORM_COLORS[product.platform] || 'bg-gray-100 text-gray-600'}`}>
            {product.platform}
          </span>
        </div>
      </div>

      <div className="p-3">
        {product.brand && (
          <p className="text-xs font-medium text-purple-600 mb-0.5">{product.brand}</p>
        )}
        <p className="text-sm font-medium text-gray-900 line-clamp-2 leading-snug mb-2">
          {product.title}
        </p>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-base font-bold text-gray-900">
            {product.price.toLocaleString()}원
          </span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-xs text-gray-400 line-through">
              {product.original_price.toLocaleString()}원
            </span>
          )}
        </div>

        {product.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {product.tags.slice(0, 3).map(tag => (
              <span key={tag} className="tag bg-gray-100 text-gray-500 text-xs py-0.5 px-2">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <a
          href={product.product_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 w-full py-2 bg-gray-900 hover:bg-gray-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          구매하러 가기
        </a>
      </div>
    </div>
  )
}
