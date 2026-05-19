import { Link } from 'react-router-dom'
import { Sparkles, Search, TrendingUp, ShoppingBag, ArrowRight, Star } from 'lucide-react'

const features = [
  {
    icon: Sparkles,
    title: 'AI 취향 분석',
    desc: '구매 내역과 설문을 바탕으로 Claude AI가 당신만의 패션 취향을 분석합니다',
    color: 'bg-purple-100 text-purple-600',
  },
  {
    icon: Search,
    title: '멀티 플랫폼 크롤링',
    desc: '무신사, 지그재그, W컨셉, 29CM 등 주요 패션 플랫폼을 자동으로 탐색합니다',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: TrendingUp,
    title: '개인 맞춤 추천',
    desc: '취향, 브랜드, 가격대에 맞는 상품을 우선순위에 따라 추천합니다',
    color: 'bg-green-100 text-green-600',
  },
  {
    icon: ShoppingBag,
    title: '영수증 분석',
    desc: '구매 영수증 이미지를 업로드하면 AI가 자동으로 구매 패턴을 분석합니다',
    color: 'bg-orange-100 text-orange-600',
  },
]

const platforms = ['무신사', '지그재그', 'W컨셉', '29CM']

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="pt-24 pb-20 px-4 bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 text-sm font-medium px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            Claude AI 기반 패션 추천
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            당신만을 위한<br />
            <span className="text-purple-600">AI 패션 스타일리스트</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
            구매 성향을 분석하고, 주요 패션 플랫폼에서 딱 맞는 옷을 자동으로 찾아드립니다
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="btn-primary text-base py-3 px-8 flex items-center justify-center gap-2">
              무료로 시작하기
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="btn-secondary text-base py-3 px-8">
              로그인
            </Link>
          </div>

          {/* Platform badges */}
          <div className="mt-12 flex items-center justify-center gap-3 flex-wrap">
            <span className="text-sm text-gray-400">연동 플랫폼:</span>
            {platforms.map(p => (
              <span key={p} className="text-sm font-medium bg-white border border-gray-200 px-3 py-1 rounded-full shadow-sm">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">왜 StyleMatch인가요?</h2>
            <p className="text-gray-500 text-lg">AI가 만드는 나만의 패션 큐레이션 경험</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card p-6 text-center">
                <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-20 px-4 bg-gradient-to-r from-purple-600 to-purple-800">
        <div className="max-w-2xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 text-yellow-300 fill-current" />
            ))}
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            지금 바로 시작해보세요
          </h2>
          <p className="text-purple-200 mb-8">무료로 취향을 분석하고 맞춤 추천을 받아보세요</p>
          <Link to="/register" className="bg-white text-purple-700 font-bold py-3 px-8 rounded-xl hover:bg-purple-50 transition-colors inline-flex items-center gap-2">
            무료 회원가입
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
