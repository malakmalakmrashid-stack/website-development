import { Hero } from '@/components/home/hero'
import { CategoryIndex } from '@/components/home/category-index'
import { LatestNews } from '@/components/home/latest-news'
import { VisualJournalism } from '@/components/home/visual-journalism'
import { CategorySections } from '@/components/home/category-sections'
import { ReportsAnalysis } from '@/components/home/reports-analysis'
import { InternationalNews } from '@/components/home/international-news'

export const revalidate = 900

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoryIndex />
      <LatestNews />
      <VisualJournalism />
      <CategorySections />
      <InternationalNews />
      <ReportsAnalysis />
    </>
  )
}
