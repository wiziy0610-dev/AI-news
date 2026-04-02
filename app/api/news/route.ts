import { NextResponse } from "next/server";
import Parser from "rss-parser";
import * as cheerio from "cheerio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Category = "부동산" | "인프라" | "리츠" | "PE" | "해외";

type RawArticle = {
  id: string;
  title: string;
  summary: string;
  link: string;
  pubDate: string;
  category: Category;
  source: string;
  origin: string;
};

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

const parser = new Parser({
  customFields: {
    item: [
      ["media:content", "mediaContent", { keepArray: true }],
      ["media:thumbnail", "mediaThumbnail", { keepArray: true }],
      ["description", "description"],
      ["content:encoded", "contentEncoded"],
      ["source", "source"],
    ],
  },
});

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36";

const SOURCE_LABELS: Record<string, string> = {
  "seoulpi.io": "서울프라퍼티인사이트",
  "www.seoulpi.io": "서울프라퍼티인사이트",
  "dealbook.co.kr": "딜북뉴스",
  "www.dealbook.co.kr": "딜북뉴스",
  "investchosun.com": "인베스트조선",
  "www.investchosun.com": "인베스트조선",
  "news.mt.co.kr": "머니투데이",
  "mt.co.kr": "머니투데이",
  "newsis.com": "뉴시스",
  "yna.co.kr": "연합뉴스",
  "mk.co.kr": "매일경제",
  "stock.mk.co.kr": "매일경제",
  "hankyung.com": "한국경제",
  "sedaily.com": "서울경제",
  "edaily.co.kr": "이데일리",
  "ir.edaily.co.kr": "이데일리",
  "fnnews.com": "파이낸셜뉴스",
  "biz.chosun.com": "조선비즈",
  "n.news.naver.com": "네이버뉴스",
};

const FEEDS: Array<{
  category: Category;
  origin: string;
  url: string;
}> = [
  {
    category: "부동산",
    origin: "Google News RSS",
    url: googleNewsRss(
      ["상업용 부동산", "오피스", "물류센터", "호텔", "개발사업", "PF", "리파이낸싱"],
      [
        "hankyung.com",
        "mk.co.kr",
        "sedaily.com",
        "edaily.co.kr",
        "mt.co.kr",
        "biz.chosun.com",
        "n.news.naver.com",
        "seoulpi.io",
        "dealbook.co.kr",
      ]
    ),
  },
  {
    category: "인프라",
    origin: "Google News RSS",
    url: googleNewsRss(
      [
        "인프라",
        "SOC",
        "민자사업",
        "BTO",
        "BTL",
        "도로",
        "고속도로",
        "철도",
        "GTX",
        "항만",
        "공항",
        "전력망",
        "송전망",
        "해상풍력",
        "태양광",
        "데이터센터",
      ],
      [
        "investchosun.com",
        "dealbook.co.kr",
        "hankyung.com",
        "mk.co.kr",
        "sedaily.com",
        "edaily.co.kr",
        "mt.co.kr",
        "biz.chosun.com",
        "n.news.naver.com",
      ]
    ),
  },
  {
    category: "리츠",
    origin: "Google News RSS",
    url: googleNewsRss(
      ["리츠", "REITs", "상장리츠", "공모리츠"],
      [
        "seoulpi.io",
        "hankyung.com",
        "mk.co.kr",
        "sedaily.com",
        "edaily.co.kr",
        "mt.co.kr",
        "n.news.naver.com",
      ]
    ),
  },
  {
    category: "PE",
    origin: "Google News RSS",
    url: googleNewsRss(
      ["사모펀드", "PE", "PEF", "인수금융", "PDF", "메자닌"],
      [
        "investchosun.com",
        "dealbook.co.kr",
        "hankyung.com",
        "mk.co.kr",
        "edaily.co.kr",
        "mt.co.kr",
      ]
    ),
  },
  {
    category: "해외",
    origin: "Google News RSS",
    url: googleNewsRss(
      [
        "global infrastructure fund",
        "data center investment",
        "commercial real estate",
        "REIT",
        "private equity real estate",
      ],
      []
    ),
  },
];

function googleNewsRss(keywords: string[], sites: string[]) {
  const keywordPart =
    keywords.length === 1
      ? `"${keywords[0]}"`
      : keywords.map((k) => `"${k}"`).join(" OR ");

  const sitePart =
    sites.length > 0
      ? ` (${sites.map((s) => `site:${s}`).join(" OR ")})`
      : "";

  const query = encodeURIComponent(`${keywordPart}${sitePart}`);
  return `https://news.google.com/rss/search?q=${query}&hl=ko&gl=KR&ceid=KR:ko`;
}

function normalizeWhitespace(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function stripHtml(html: string) {
  const $ = cheerio.load(html || "");
  return normalizeWhitespace($.text());
}

function hostnameOf(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

function guessSourceFromUrl(url: string) {
  const host = hostnameOf(url);
  return SOURCE_LABELS[host] || host.replace(/^www\./, "") || "미상";
}

function toISODate(input?: string) {
  if (!input) return new Date().toISOString();
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
}

function formatDate(dateString: string) {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function makeId(title: string, link: string, source: string) {
  return Buffer.from(`${title}__${link}__${source}`)
    .toString("base64")
    .slice(0, 80);
}

function cleanTitle(rawTitle: string) {
  if (!rawTitle) return "";

  let title = normalizeWhitespace(rawTitle);

  // 앞쪽 [속보], [단독] 같은 머리표 제거
  title = title.replace(/^\[[^\]]+\]\s*/g, "");

  // 뒤쪽 도메인 제거
  title = title.replace(/\s*[-|｜]\s*[A-Za-z0-9.-]+\.(co\.kr|com|net|kr)\s*$/gi, "");
  title = title.replace(/\s+[A-Za-z0-9.-]+\.(co\.kr|com|net|kr)\s*$/gi, "");

  // 뒤쪽 언론사명 제거
  title = title.replace(
    /\s*[-|｜]\s*(이데일리TV|이데일리IR|이데일리|매거진한경|한경비즈니스|한국경제TV|한국경제|매일경제TV|매일경제|머니투데이방송|머니투데이|서울경제TV|서울경제|연합뉴스TV|연합뉴스|조선비즈|파이낸셜뉴스|뉴시스|네이버뉴스|Naver News)\s*$/gi,
    ""
  );

  // 제목 끝의 반복 언론사/도메인 잔여물 제거
  title = title.replace(
    /\s+(이데일리TV|이데일리IR|이데일리|매거진한경|한경비즈니스|한국경제TV|한국경제|매일경제TV|매일경제|머니투데이방송|머니투데이|서울경제TV|서울경제|연합뉴스TV|연합뉴스|조선비즈|파이낸셜뉴스|뉴시스)\s*$/gi,
    ""
  );

  // 양끝 기호 정리
  title = title.replace(/[\s\-|｜:]+$/g, "").trim();

  return title;
}

function cleanSummary(rawSummary: string) {
  if (!rawSummary) return "";

  let summary = normalizeWhitespace(rawSummary);

  // 뒤쪽 도메인 제거
  summary = summary.replace(/\s+[A-Za-z0-9.-]+\.(co\.kr|com|net|kr)\s*$/gi, "");

  // 뒤쪽 언론사명 제거
  summary = summary.replace(
    /\s+(이데일리TV|이데일리IR|이데일리|매거진한경|한경비즈니스|한국경제TV|한국경제|매일경제TV|매일경제|머니투데이방송|머니투데이|서울경제TV|서울경제|연합뉴스TV|연합뉴스|조선비즈|파이낸셜뉴스|뉴시스|네이버뉴스)\s*$/gi,
    ""
  );

  // 불필요한 반복 공백/기호 정리
  summary = summary.replace(/[\s\-|｜:]+$/g, "").trim();

  return summary;
}





function normalizeTitleForDedupe(title: string) {
  return cleanTitle(title)
    .toLowerCase()
    .replace(/\[[^\]]*\]/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/[“”"'‘’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "")
    .trim();
}

function categorizeByText(title: string, summary: string, fallback: Category): Category {
  const text = `${title} ${summary}`.toLowerCase();

  const infraKeywords = [
    "인프라",
    "soc",
    "민자",
    "bto",
    "btl",
    "도로",
    "고속도로",
    "철도",
    "gtx",
    "항만",
    "공항",
    "전력망",
    "송전망",
    "해상풍력",
    "태양광",
    "데이터센터",
    "발전소",
    "ess",
  ];
  const reitsKeywords = ["리츠", "reits", "reit", "공모리츠", "상장리츠"];
  const peKeywords = ["사모펀드", "pef", "pdf", "인수금융", "바이아웃", "메자닌"];
  const realEstateKeywords = [
    "부동산",
    "오피스",
    "물류센터",
    "호텔",
    "개발",
    "임대",
    "공실",
    "리파이낸싱",
  ];

  if (infraKeywords.some((k) => text.includes(k))) return "인프라";
  if (reitsKeywords.some((k) => text.includes(k))) return "리츠";
  if (peKeywords.some((k) => text.includes(k))) return "PE";
  if (realEstateKeywords.some((k) => text.includes(k))) return "부동산";

  return fallback;
}

async function fetchRssFeed(feed: (typeof FEEDS)[number]): Promise<RawArticle[]> {
  try {
    const parsed = await parser.parseURL(feed.url);

    return (parsed.items || [])
      .map((item: any) => {
        const link = item.link || "";
        const summary = cleanSummary(
  stripHtml(
    item.contentSnippet || item.content || item.description || item.contentEncoded || "")
        );

        const source =
          typeof item.source === "string"
            ? item.source
            : item.source?.["_"] || item.source?.title || guessSourceFromUrl(link);

        const title = cleanTitle(item.title || "");
        const category = categorizeByText(title, summary, feed.category);

        return {
          id: makeId(title, link, source || guessSourceFromUrl(link)),
          title,
          summary,
          link,
          pubDate: toISODate(item.pubDate || item.isoDate),
          category,
          source: source || guessSourceFromUrl(link),
          origin: feed.origin,
        };
      })
      .filter((a) => a.title && a.link);
  } catch (error) {
    console.error("[RSS FETCH ERROR]", feed.url, error);
    return [];
  }
}

async function fetchHtml(url: string) {
  const res = await fetch(url, {
    headers: {
      "user-agent": USER_AGENT,
      "accept-language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
    },
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status}`);
  }

  return res.text();
}

async function scrapeSeoulpi(): Promise<RawArticle[]> {
  try {
    const html = await fetchHtml("https://seoulpi.io/");
    const $ = cheerio.load(html);
    const results: RawArticle[] = [];

    $("a[href*='/article/'], a[href*='/reitsfocus/article/'], a[href*='/cityfolio/article/']").each((_, el) => {
      const href = $(el).attr("href");
      const title = cleanTitle($(el).text());

      if (!href || !title || title.length < 8) return;

      const link = href.startsWith("http") ? href : `https://seoulpi.io${href}`;
      const category = categorizeByText(title, "", "부동산");

      results.push({
        id: makeId(title, link, "서울프라퍼티인사이트"),
        title,
        summary: "",
        link,
        pubDate: new Date().toISOString(),
        category,
        source: "서울프라퍼티인사이트",
        origin: "직접수집",
      });
    });

    return dedupe(results).slice(0, 30);
  } catch (error) {
    console.error("[SEOULPI SCRAPE ERROR]", error);
    return [];
  }
}

async function scrapeDealbook(): Promise<RawArticle[]> {
  try {
    const html = await fetchHtml("https://www.dealbook.co.kr/");
    const $ = cheerio.load(html);
    const results: RawArticle[] = [];

    $("h2 a, a[href*='/news/articleView.html'], a[href*='/article/']").each((_, el) => {
      const href = $(el).attr("href");
      const title = cleanTitle($(el).text());

      if (!href || !title || title.length < 8) return;

      const link = href.startsWith("http") ? href : `https://www.dealbook.co.kr${href}`;
      const category = categorizeByText(title, "", "부동산");

      results.push({
        id: makeId(title, link, "딜북뉴스"),
        title,
        summary: "",
        link,
        pubDate: new Date().toISOString(),
        category,
        source: "딜북뉴스",
        origin: "직접수집",
      });
    });

    return dedupe(results).slice(0, 40);
  } catch (error) {
    console.error("[DEALBOOK SCRAPE ERROR]", error);
    return [];
  }
}

function dedupe(items: RawArticle[]) {
  const map = new Map<string, RawArticle>();

  for (const item of items) {
    const normalizedTitle = normalizeTitleForDedupe(item.title);
    const normalizedSummary = normalizeTitleForDedupe(item.summary || "");

    const summaryHint = normalizedSummary.slice(0, 40);
    const key = `${normalizedTitle}__${summaryHint}` || item.link;

    if (!map.has(key)) {
      map.set(key, item);
      continue;
    }

    const existing = map.get(key)!;

    const existingScore =
      (existing.summary ? 2 : 0) +
      (existing.origin === "직접수집" ? 2 : 0) +
      (existing.source && existing.source !== "미상" ? 1 : 0);

    const currentScore =
      (item.summary ? 2 : 0) +
      (item.origin === "직접수집" ? 2 : 0) +
      (item.source && item.source !== "미상" ? 1 : 0);

    map.set(key, currentScore > existingScore ? item : existing);
  }

  return Array.from(map.values());
}





function sortByDateDesc(items: RawArticle[]) {
  return items.sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );
}

function buildWeeklyInsights(items: RawArticle[]): Record<string, WeeklyInsight> {
  const categories: Category[] = ["부동산", "인프라", "리츠", "PE", "해외"];
  const result: Record<string, WeeklyInsight> = {};

  for (const category of categories) {
    const categoryItems = items.filter((item) => item.category === category).slice(0, 20);
    const joined = categoryItems.map((item) => `${item.title} ${item.summary}`).join(" ");

    const keywordPool =
      joined.match(/[가-힣A-Za-z]{2,}/g)?.filter((word) => {
        const stopwords = ["기자", "뉴스", "대한", "관련", "올해", "최근", "시장", "투자", "기사"];
        return !stopwords.includes(word);
      }) || [];

    const freq = new Map<string, number>();
    for (const word of keywordPool) {
      freq.set(word, (freq.get(word) || 0) + 1);
    }

    const keywords = [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([word]) => word);

    result[category] = {
      headline:
        categoryItems[0]?.title || `${category} 관련 주요 뉴스 흐름을 확인해보세요.`,
      keywords,
      articleCount: categoryItems.length,
    };
  }

  return result;
}

function toNewsItem(article: RawArticle): NewsItem {
  return {
    id: article.id,
    category: article.category,
    source: article.source,
    title: cleanTitle(article.title),
    date: formatDate(article.pubDate),
    summary: cleanSummary(article.summary) || "요약 정보가 없어 제목을 중심으로 확인할 수 있습니다.",
    link: article.link,
    origin: article.origin,
  };
}

export async function GET() {
  const rssResults = await Promise.all(FEEDS.map(fetchRssFeed));
  const [seoulpi, dealbook] = await Promise.all([scrapeSeoulpi(), scrapeDealbook()]);

  let articles = dedupe([
    ...rssResults.flat(),
    ...seoulpi,
    ...dealbook,
  ]);

  articles = articles.filter((a) => {
    const t = a.title.toLowerCase();
    if (!t || t.length < 8) return false;
    if (t.includes("로그인")) return false;
    if (t.includes("구독")) return false;
    if (t.includes("뉴스레터")) return false;
    if (t.includes("고객센터")) return false;
    return true;
  });

  articles = sortByDateDesc(articles).slice(0, 120);

  return NextResponse.json({
    updatedAt: formatDate(new Date().toISOString()),
    news: articles.map(toNewsItem),
    weeklyInsights: buildWeeklyInsights(articles),
  });
}