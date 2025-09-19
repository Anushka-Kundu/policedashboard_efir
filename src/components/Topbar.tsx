// src/components/Topbar.tsx

export default function Topbar() {
  return (
    <header className="panel rounded-lg mx-4 my-4 flex items-center justify-between px-6 py-3 shadow-soft">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-3xl" style={{color: 'var(--accent)'}}>security</span>
          <div>
            <div className="text-white text-lg font-semibold">Smart Tourist Safety</div>
            <div className="text-xs muted">Police Dashboard — Real-time</div>
          </div>
        </div>

        <div className="hidden md:flex items-center ml-6 bg-gray-900/30 rounded px-3 py-1">
          <span className="material-symbols-outlined text-gray-400">search</span>
          <input placeholder="Search incidents, ids, locations" className="ml-3 bg-transparent outline-none text-sm" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="px-3 py-2 rounded bg-transparent border border-transparent hover:border-white/8 text-sm muted">Notifications</button>
        <button className="px-3 py-2 rounded bg-transparent border border-transparent hover:border-white/8 text-sm muted">Reports</button>

        <div className="flex items-center gap-3 bg-gray-900/30 px-3 py-1 rounded">
          <img src="https://www.gravatar.com/avatar?d=identicon" alt="avatar" className="w-9 h-9 rounded-full object-cover shadow" />
          <div className="text-left">
            <div className="text-sm text-white font-medium">Inspector R</div>
            <div className="text-xs muted">Online</div>
          </div>
        </div>
      </div>
    </header>
  )
}
