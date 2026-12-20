// Placeholder topic icons (README: icons are CSS/SVG placeholders).
const paths: Record<string, string> = {
  'budgeting-and-saving': 'M6 18h20v10H6z M10 18v-4a6 6 0 0 1 12 0v4',
  'credit-and-debt': 'M4 9h24v15H4z M4 14h24 M8 20h6',
  'student-money': 'M16 6 3 12l13 6 13-6z M8 15v6c4 3 12 3 16 0v-6',
  'earning-and-taxes': 'M6 5h20v22H6z M10 11h12 M10 16h12 M10 21h7',
  investing: 'M4 26h24 M6 22l6-7 5 4 9-11 M22 8h4v4',
  scams: 'M16 4 4 26h24z M16 12v7 M16 22v1',
}

export function TopicIcon({ topicId }: { topicId: string }) {
  return (
    <svg
      className="topic-icon"
      viewBox="0 0 32 32"
      width="32"
      height="32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[topicId] ?? 'M6 6h20v20H6z'} />
    </svg>
  )
}
