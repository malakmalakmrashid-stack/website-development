import { Hero } from '@/components/home/hero'
import { CategoryIndex } from '@/components/home/category-index'
import { LatestNews } from '@/components/home/latest-news'
import { EditorPicks } from '@/components/home/editor-picks'
import { VisualJournalism } from '@/components/home/visual-journalism'
import { CategorySections } from '@/components/home/category-sections'
import { ReportsAnalysis } from '@/components/home/reports-analysis'

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoryIndex />
      <LatestNews />
      <EditorPicks />
      <VisualJournalism />
      <CategorySections />
      <ReportsAnalysis />
    </>
  )
}
