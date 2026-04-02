import NewsCard from './NewsCard'

export default function NewsGrid() {
  const dummyNews = [
    { id: 1, title: "대체투자 시장 전망", date: "2026-03-26", category: "Market" },
    { id: 2, title: "신규 리츠 상장 소식", date: "2026-03-25", category: "REITs" },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {dummyNews.map((news) => (
        <NewsCard key={news.id} {...news} />
      ))}
    </div>
  )
}