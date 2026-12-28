// A native <details> keeps the reading map keyboard reachable with zero runtime JS.
// Entries are plain text on purpose: no anchors, no hrefs, no jump targets.
export function OutlineBlock({ outline }: { outline: string[] }) {
  return <details className="reading-aid reading-aid-outline"><summary className="reading-aid-label reading-aid-toggle">文章脉络 · {outline.length} 条</summary><ol className="reading-aid-list">{outline.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ol></details>;
}
