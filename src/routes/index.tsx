import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: HomeScreen })

function HomeScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4 gap-4">
      <h1 className="text-5xl font-extrabold text-blue-600 mb-2">Welcome to Calendar Reimagined</h1>
      <p className="text-xl text-slate-700 mb-6">
        Discover a reimagined Google Calendar experience: simple, smooth, and delightful.
      </p>
      <p className="text-lg text-blue-500 font-semibold">Drag, snap, and create your day!</p>
      <Link
        to="/today"
        className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg shadow-md transition"
      >
        Give it try &rarr;
      </Link>
    </div>
  )
}
