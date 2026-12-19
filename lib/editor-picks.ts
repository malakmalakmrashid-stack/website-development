import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export type EditorPick = {
  title: string
  link: string
  note: string
}

/**
 * المحتوى اليدوي بتاع ملك: content/editor-picks.json
 * لو الملف فيه غلطة كتابة، الموقع بيكمّل عادي من غير القسم ده بدل ما يقع.
 */
export function getEditorPicks(): EditorPick[] {
  try {
    const raw = readFileSync(join(process.cwd(), 'content', 'editor-picks.json'), 'utf8')
    const parsed = JSON.parse(raw)
    const items = Array.isArray(parsed?.items) ? parsed.items : []
    return items
      .map((item: Record<string, unknown>) => ({
        title: String(item?.['العنوان'] ?? '').trim(),
        link: String(item?.['الرابط'] ?? '').trim(),
        note: String(item?.['الوصف'] ?? '').trim(),
      }))
      .filter((item) => item.title.length > 0)
  } catch {
    return []
  }
}
