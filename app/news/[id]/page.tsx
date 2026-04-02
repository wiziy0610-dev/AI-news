import Link from "next/link";
import { newsList } from "../../../data/news";

type NewsDetailPageProps = {
  params: {
    id: string;
  };
};

export default function NewsDetailPage({ params }: NewsDetailPageProps) {
  const news = newsList.find((item) => item.id === params.id);

  if (!news) {
    return (
      <main
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          padding: "60px 20px",
        }}
      >
        <h1 style={{ fontSize: "32px", marginBottom: "16px" }}>
          뉴스를 찾을 수 없습니다
        </h1>
        <Link href="/" style={{ color: "#2563eb", textDecoration: "none" }}>
          홈으로 돌아가기
        </Link>
      </main>
    );
  }

  return (
    <main
      style={{
        backgroundColor: "#f9fafb",
        minHeight: "100vh",
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "20px",
          padding: "40px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
        }}
      >
        <Link
          href="/"
          style={{
            display: "inline-block",
            marginBottom: "24px",
            color: "#2563eb",
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          ← 홈으로 돌아가기
        </Link>

        <p
          style={{
            margin: "0 0 12px 0",
            fontSize: "14px",
            fontWeight: 700,
            color: "#2563eb",
          }}
        >
          {news.category}
        </p>

        <h1
          style={{
            margin: "0 0 16px 0",
            fontSize: "38px",
            lineHeight: 1.3,
            color: "#111827",
          }}
        >
          {news.title}
        </h1>

        <p
          style={{
            margin: "0 0 24px 0",
            fontSize: "15px",
            color: "#6b7280",
          }}
        >
          {news.date}
        </p>

        <p
          style={{
            margin: "0 0 24px 0",
            fontSize: "18px",
            lineHeight: 1.7,
            color: "#374151",
            fontWeight: 500,
          }}
        >
          {news.summary}
        </p>

        <div
          style={{
            borderTop: "1px solid #e5e7eb",
            paddingTop: "24px",
            fontSize: "17px",
            lineHeight: 1.9,
            color: "#1f2937",
          }}
        >
          {news.content}
        </div>
      </div>
    </main>
  );
}