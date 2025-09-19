// src/components/Sidebar.tsx
import { NavLink } from 'react-router-dom'

export default function Sidebar(){
  const linkClass = (isActive: boolean) => `flex items-center gap-3 px-3 py-2 rounded ${isActive ? 'bg-gradient-to-r from-[#10203b] to-[#0b1730] text-white' : 'text-gray-300 hover:text-white hover:bg-gray-900/40'}`

  return (
    <aside className="w-72 p-5 panel rounded-lg mr-4 flex flex-col text-white shadow-soft">
      <div className="mb-5">
        <div className="text-xs muted">Unit</div>
        <div className="text-lg font-semibold mt-1">District Command - Zone A</div>
      </div>

      <nav className="flex-1 space-y-2">
        <NavLink to="/" className={({isActive}: {isActive: boolean}) => linkClass(isActive)}>
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-sm">Dashboard</span>
        </NavLink>


        {/* Removed secondary navigation items (Incidents, Reports, E-FIRs) as requested */}

        <div className="border-t border-gray-800 mt-4 pt-4">
          <div className="text-xs muted mb-2">Quick actions</div>
          <button className="w-full text-left px-3 py-2 rounded bg-transparent hover:bg-white/6 text-sm">Raise manual alert</button>
          <button className="w-full text-left px-3 py-2 rounded bg-transparent hover:bg-white/6 mt-2 text-sm">Generate report</button>
        </div>
      </nav>

      <div className="mt-6 text-xs muted">
        <div>Connected: <span className="text-white font-medium">HQ Server</span></div>
        <div className="mt-2">Last sync: <span className="text-white">a few seconds ago</span></div>
      </div>
    </aside>
  )
}
