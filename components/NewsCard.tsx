export default function NewsCard({ title, date, category }: { title: string, date: string, category: string }) {
  return (
    <div className="border p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <span className="text-xs font-semibold text-blue-600 uppercase">{category}</span>
      <h3 className="text-xl font-bold mt-2 mb-4">{title}</h3>
      <p className="text-gray-500 text-sm">{date}</p>
    </div>
  )
}