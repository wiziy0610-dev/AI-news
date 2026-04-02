export type CategorySlug = 'pe' | 'realestate' | 'infrastructure'
export type CategoryFilter = 'all' | CategorySlug
export type LanguageFilter = 'all' | 'ko' | 'en'

export interface NewsSource {
  id: string
  name: string
  rssUrl?: string
  scrapeUrl?: string
  scrapeSelectors?: {
    articleContainer: string
    title: string
    link: string
    summary?: string
    date?: string
  }
  language: 'ko' | 'en'
  color: string
  bgColor: string
  textColor: string
  specialized: boolean
  defaultCategory?: CategorySlug
}

export interface Article {
  id: string
  title: string
  link: string
  pubDate: string
  source: string
  sourceId: string
  sourceColor: string
  sourceBgColor: string
  sourceTextColor: string
  summary: string
  category: CategorySlug
  language: 'ko' | 'en'
}
