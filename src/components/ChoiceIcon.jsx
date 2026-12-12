// Рисунки встроены в страницу и не требуют загрузки картинок из сети.
const drawings = {
  fix: 'M14 6a5 5 0 0 0-6 6l-5 5a3 3 0 0 0 4 4l5-5a6 6 0 0 0 7-8l-4 4-3-3 4-4z',
  build: 'M3 21h18L3 3z M7 17h5l-5-5z M11 5l4-3 7 7-4 4z',
  heal: 'M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12z M9 12h6M12 9v6',
  teach: 'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 5v15',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
  draw: 'M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1z M14 5l5 5M4 15l5 5',
  people:
    'M15 20v-2a6 5 0 0 0-12 0v2M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M16 4a3 3 0 0 1 0 6m1 4q4 0 4 6',
  tech: 'M5 2h14v20H5zM8 6h8v6H8zM9 17h.5m5 0h.5',
  outdoor: 'M2 20 9 7l5 10 3-6 5 9zM17 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  computer: 'M2 4h20v13H2zM12 17v3m-5 1h10',
  after9: 'm2 9 10-6 10 6-10 5zM6 12v5q6 6 12 0v-5M22 9v6',
  after11: 'm2 8 10-6 10 6z M5 12v6m7-6v6m7-6v6M2 21h20',
  any: 'M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0M10 9q2-3 4 0t-2 4m0 3h.1',
  money: 'M3 6h18v13H3zM3 6l15-3v3m3 4h-6v5h6',
  jobs: 'M2 7h20v13H2zM8 7V4h8v3M2 11q10 5 20 0M12 12v3',
  right: 'M4 12h16m-6-6 6 6-6 6',
  back: 'm14 6-6 6 6 6',
  check: 'm5 12 4 4 10-10',
  pin: 'M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
}
export function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      className="choice-icon"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={drawings[name]} />
    </svg>
  )
}
