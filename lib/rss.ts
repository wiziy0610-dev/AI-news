import Parser from 'rss-parser'
import * as cheerio from 'cheerio'
import { SOURCES } from './sources'
import { Article, CategorySlug, NewsSource } from './types'

const parser = new Parser({
  timeout: 12000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; AltInvestNewsBot/1.0)',
    Accept: 'application/rss+xml, application/xml, text/xml, */*',
  },
})

const PE_KEYWORDS = [
  'private equity','buyout','leveraged buyout','lbo','venture capital','vc fund',
  'fund manager','carried interest','kkr','blackstone','carlyle','apollo global',
  'bain capital','tpg','warburg pincus','portfolio company','pe fund','fundraising',
  'management buyout','mbo','general partner','limited partner','gp stake','co-investment',
  '사모펀드','사모투자','사모','인수합병','경영참여','벤처캐피탈','운용사','투자조합','지분투자',
  'pe ',' vc ',' lp ',' gp ',
]

const REAL_ESTATE_KEYWORDS = [
  'real estate','property','reit','residential','housing','commercial real estate',
  'office space','office building','retail property','logistics center','data center',
  'warehouse','industrial real estate','apartment','condominium','mortgage','landlord',
  'tenant','lease agreement','rental income',
  '부동산','오피스','물류','주거','상업용','리츠','임대','오피스텔','아파트','분양','건물','토지','개발','주택','데이터센터',
]

const INFRASTRUCTURE_KEYWORDS = [
  'infrastructure','energy transition','renewable energy','solar power','wind power',
  'wind farm','solar farm','transportation','airport','seaport','port infrastructure',
  'toll road','highway','utilities','water treatment','power grid','electricity grid',
  'power plant','pipeline','battery storage','energy storage','electric vehicle',
  'ev charging','telecom tower','fiber optic','broadband',
  '인프라','에너지','재생에너지','태양광','풍력','공항','항만','도로','고속도로','전력','유틸리티','전기차','충전소','수소',
]

function categorizeArticle(title: string, description: string, defaultCategory?: CategorySlug): CategorySlug | null {
  const text = `${title} ${description}`.toLowerCase()
  for (const kw of PE_KEYWORDS) { if (text.includes(kw.toLowerCase())) return 'pe' }
  for (const kw of REAL_ESTATE_KEYWORDS) { if (text.includes(kw.toLowerCase())) return 'realestate' }
  for (const kw of INFRASTRUCTURE_KEYWORDS) { if (text.includes(kw.toLowerCase())) return 'infrastructure' }
  return defaultCategory ?? null
}

function cleanHtml(html: string = ''): string {
  return html.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim().slice(0,250)
}

function generateId(link: string, pubDate: string): string {
  const str = `${link}${pubDate}`
  let hash = 0
  for (let i = 0; i < str.length; i++) { hash = (hash << 5) - hash + str.charCodeAt(i); hash |= 0 }
  return String(Math.abs(hash))
}

function resolveUrl(href: string, base: string): string {
  try { return new URL(href, base).href } catch { return href }
}

async function fetchViaRss(source: NewsSource): Promise<Article[]> {
  if (!source.rssUrl) return []
  const feed = await parser.parseURL(source.rssUrl)
  const articles: Article[] = []
  for (const item of feed.items) {
    const title = item.title?.trim() ?? ''
    const link = item.link?.trim() ?? ''
    const pubDate = item.pubDate ?? item.isoDate ?? new Date().toISOString()
    const summary = cleanHtml(item.contentSnippet ?? item.content ?? '')
    if (!title || !link) continue
    const category = categorizeArticle(title, summary, source.defaultCategory)
    if (!category && !source.specialized) continue
    const finalCategory: CategorySlug = category ?? source.defaultCategory ?? 'pe'
    articles.push({ id: generateId(link, pubDate), title, link, pubDate, source: source.name, sourceId: source.id, sourceColor: source.color, sourceBgColor: source.bgColor, sourceTextColor: source.textColor, summary: summary || '', category: finalCategory, language: source.language })
  }
  return articles
}

async function fetchViaScrape(source: NewsSource): Promise<Article[]> {
  if (!source.scrapeUrl || !source.scrapeSelectors) return []
  const res = await fetch(source.scrapeUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AltInvestNewsBot/1.0)', Accept: 'text/html' }, signal: AbortSignal.timeout(12000) })
  if (!res.ok) return []
  const html = await res.text()
  const $ = cheerio.load(html)
  const sel = source.scrapeSelectors
  const articles: Article[] = []
  const seen = new Set<string>()
  $(sel.articleContainer).each((_, el) => {
    const container = $(el)
    const linkEl = container.find(sel.link).first()
    let href = linkEl.attr('href') ?? ''
    if (!href) return
    href = resolveUrl(href, source.scrapeUrl!)
    if (seen.has(href)) return
    seen.add(href)
    let title = container.find(sel.title).first().text().trim()
    if (!title) title = linkEl.text().trim()
    if (!title || title.length < 5) return
    const summaryRaw = sel.summary ? container.find(sel.summary).first().text().trim() : ''
    const summary = summaryRaw.slice(0, 250)
    const dateRaw = sel.date ? (container.find(sel.date).first().attr('datetime') ?? container.find(sel.date).first().text().trim()) : ''
    const pubDate = dateRaw ? new Date(dateRaw).toISOString() : new Date().toISOString()
    const category = categorizeArticle(title, summary, source.defaultCategory)
    const finalCategory: CategorySlug = category ?? source.defaultCategory ?? 'pe'
    articles.push({ id: generateId(href, pubDate), title, link: href, pubDate, source: source.name, sourceId: source.id, sourceColor: source.color, sourceBgColor: source.bgColor, sourceTextColor: source.textColor, summary, category: finalCategory, language: source.language })
  })
  return articles
}

async function fetchSource(source: NewsSource): Promise<Article[]> {
  if (source.rssUrl) {
    try { const a = await fetchViaRss(source); if (a.length > 0) return a } catch {}
  }
  if (source.scrapeUrl) {
    try { return await fetchViaScrape(source) } catch {}
  }
  return []
}

export async function fetchAllArticles(): Promise<Article[]> {
  const results = await Promise.allSettled(SOURCES.map(s => fetchSource(s)))
  const all: Article[] = []
  for (const r of results) { if (r.status === 'fulfilled') all.push(...r.value) }
  const seen = new Set<string>()
  const unique = all.filter(a => { if (seen.has(a.link)) return false; seen.add(a.link); return true })
  unique.sort((a, b) => { const da = new Date(a.pubDate).getTime(); const db = new Date(b.pubDate).getTime(); return isNaN(da)||isNaN(db) ? 0 : db-da })
  return unique
}
