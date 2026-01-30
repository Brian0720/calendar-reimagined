import { Link } from '@tanstack/react-router'
import calendar from './calendar.svg?url'

export default function Header() {
  return (
    <header className="flex items-center gap-4 border-b border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-600 backdrop-blur">
      <Link
        to="/"
        className="font-medium transition-colors hover:text-slate-900 flex flex-row gap-2 items-center"
      >
        <img src={calendar} /> <span className="text-xl">Calendar Reimagined</span>
      </Link>
      <div className="flex-1" />
      <Link
        to="/today"
        className="font-medium transition-colors hover:text-slate-900 flex flex-row gap-2 items-center"
      >
        <div>Today</div>
      </Link>
    </header>
  )
}
