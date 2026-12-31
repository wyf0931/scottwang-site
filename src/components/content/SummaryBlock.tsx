export function SummaryBlock({ summary }: { summary: string }) {
  return <aside className="reading-aid reading-aid-summary" aria-label="文章摘要"><p className="reading-aid-label">摘要</p><p className="reading-aid-text">{summary}</p></aside>;
}
