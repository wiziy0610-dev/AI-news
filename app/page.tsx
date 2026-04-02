"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";

type NewsItem = {
  id: string;
  category: string;
  source: string;
  title: string;
  date: string;
  summary: string;
  link: string;
  origin?: string;
};

type WeeklyInsight = {
  headline: string;
  keywords: string[];
  articleCount: number;
};

type NewsApiResponse = {
  updatedAt: string;
  news: NewsItem[];
  weeklyInsights: Record<string, WeeklyInsight>;
};

export default function Home() {
  const [selectedMenu, setSelectedMenu] = useState("Home");
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [updatedAt, setUpdatedAt] = useState("");
  const [weeklyInsights, setWeeklyInsights] = useState<Record<string, WeeklyInsight>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchNews = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch("/api/news", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("뉴스를 불러오지 못했습니다.");
      }

      const data: NewsApiResponse = await response.json();
      setNewsList(data.news);
      setUpdatedAt(data.updatedAt);
      setWeeklyInsights(data.weeklyInsights);
    } catch {
      setError("뉴스를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const filteredNews = useMemo(() => {
    if (selectedMenu === "Home") return newsList;
    return newsList.filter((news) => news.category === selectedMenu);
  }, [selectedMenu, newsList]);

  const currentInsight =
    selectedMenu === "Home" ? null : weeklyInsights[selectedMenu];

  return (
    <main style={{ backgroundColor: "#f9fafb", minHeight: "100vh" }}>
      <Header selectedMenu={selectedMenu} onSelectMenu={setSelectedMenu} />

      <section
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "32px 20px 96px",
        }}
      >
        <div
          style={{
            marginBottom: "28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <p
              style={{
                margin: "0 0 8px 0",
                fontSize: "14px",
                fontWeight: 600,
                color: "#2563eb",
              }}
            >
              DAILY ALTERNATIVE INVESTMENT NEWS
            </p>

            <h2
              style={{
                margin: 0,
                fontSize: "30px",
                fontWeight: 800,
                color: "#111827",
              }}
            >
              {selectedMenu === "Home"
                ? "대체투자 시장 뉴스를 한눈에"
                : `${selectedMenu} 뉴스 모아보기`}
            </h2>

            <p
              style={{
                marginTop: "12px",
                fontSize: "16px",
                lineHeight: 1.6,
                color: "#4b5563",
              }}
            >
              부동산, 인프라, 리츠, PE, 해외 시장 뉴스를 모아보는 대체투자 뉴스 허브입니다.
            </p>
          </div>

          <button
            onClick={() => fetchNews(true)}
            disabled={loading || refreshing}
            style={{
              border: "1px solid #d1d5db",
              backgroundColor: "#ffffff",
              color: "#111827",
              borderRadius: "10px",
              padding: "10px 16px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: loading || refreshing ? "not-allowed" : "pointer",
              opacity: loading || refreshing ? 0.6 : 1,
            }}
          >
            {refreshing ? "새로고침 중..." : "새로고침"}
          </button>
        </div>

        {selectedMenu !== "Home" && currentInsight && (
          <div
            style={{
              backgroundColor: "#eff6ff",
              border: "1px solid #bfdbfe",
              borderRadius: "16px",
              padding: "20px",
              marginBottom: "24px",
            }}
          >
            <p
              style={{
                margin: "0 0 10px 0",
                fontSize: "13px",
                fontWeight: 700,
                color: "#2563eb",
              }}
            >
              최근 1주일 핵심 이슈
            </p>

            <h3
              style={{
                margin: "0 0 10px 0",
                fontSize: "18px",
                lineHeight: 1.5,
                fontWeight: 700,
                color: "#111827",
              }}
            >
              {currentInsight.headline}
            </h3>

            <p
              style={{
                margin: "0 0 12px 0",
                fontSize: "14px",
                color: "#4b5563",
              }}
            >
              최근 7일 기사 {currentInsight.articleCount}건 기준
            </p>

            {currentInsight.keywords.length > 0 && (
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                }}
              >
                {currentInsight.keywords.map((keyword) => (
                  <span
                    key={keyword}
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #dbeafe",
                      borderRadius: "999px",
                      padding: "6px 12px",
                      fontSize: "13px",
                      color: "#1d4ed8",
                      fontWeight: 600,
                    }}
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: "16px",
              padding: "32px",
              color: "#6b7280",
              fontSize: "16px",
            }}
          >
            뉴스를 불러오는 중...
          </div>
        ) : error ? (
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #fecaca",
              borderRadius: "16px",
              padding: "32px",
              color: "#dc2626",
              fontSize: "16px",
            }}
          >
            {error}
          </div>
        ) : (
          <>
            {filteredNews.length === 0 ? (
              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "16px",
                  padding: "32px",
                  color: "#6b7280",
                  fontSize: "16px",
                }}
              >
                아직 해당 카테고리 뉴스가 없습니다.
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                  gap: "24px",
                  alignItems: "stretch",
                }}
              >
                {filteredNews.map((news) => (
                  <a
                    key={news.id}
                    href={news.link}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      textDecoration: "none",
                      color: "inherit",
                      display: "block",
                    }}
                  >
                    <article
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "16px",
                        padding: "20px",
                        boxShadow: "0 4px 14px rgba(0,0,0,0.04)",
                        cursor: "pointer",
                        height: "320px",
                        display: "grid",
                        gridTemplateRows: "auto 76px auto 1fr auto",
                        rowGap: "12px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: "12px",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: "13px",
                            fontWeight: 700,
                            color: "#2563eb",
                          }}
                        >
                          {news.category}
                        </p>
                       </div>

                      <h3
                        style={{
                          margin: 0,
                          fontSize: "17px",
                          lineHeight: 1.45,
                          fontWeight: 700,
                          color: "#111827",
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {news.title}
                      </h3>

                      <p
                        style={{
                          margin: 0,
                          fontSize: "14px",
                          color: "#6b7280",
                        }}
                      >
                        {news.date}
                      </p>

                      <p
                        style={{
                          margin: 0,
                          fontSize: "15px",
                          lineHeight: 1.65,
                          color: "#374151",
                          display: "-webkit-box",
                          WebkitLineClamp: 4,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          alignSelf: "start",
                        }}
                      >
                        {news.summary}
                      </p>

                      <div
                        style={{
                          marginTop: "2px",
                          paddingTop: "10px",
                          borderTop: "1px solid #f3f4f6",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          
                        }}
                      >
                        <span
                          style={{
                            fontSize: "12px",
      			    fontWeight: 600,
      		            color: "#2563eb",
      			    flexShrink: 0,
                          }}
                        >
                          원문 보기
                        </span>
                      </div>
                    </article>
                  </a>
                ))}
              </div>
            )}

            <div
              style={{
                marginTop: "56px",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  color: "#6b7280",
                }}
              >
                마지막 업데이트: {updatedAt || "-"}
              </p>
            </div>
          </>
        )}
      </section>
    </main>
  );
}