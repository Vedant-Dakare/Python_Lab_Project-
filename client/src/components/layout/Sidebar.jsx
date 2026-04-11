function Sidebar({ activeView, onOpenDashboard, onOpenPatients, onOpenHandoffs, onNewPatient }) {
  const navItems = [
    { icon: 'dashboard', label: 'Dashboard', view: 'dashboard', onClick: onOpenDashboard },
    { icon: 'group', label: 'Patients', view: 'patients', onClick: onOpenPatients },
    { icon: 'swap_horiz', label: 'Handoffs', view: 'handoffs', onClick: onOpenHandoffs },
    { icon: 'notifications_active', label: 'Alerts' },
    { icon: 'description', label: 'Reports' },
  ]

  return (
    <aside className="hidden h-dvh w-[84px] flex-col border-r border-slate-100 bg-white py-5 shadow-[8px_0_24px_rgba(0,0,0,0.02)] transition-all duration-300 md:flex xl:w-56">
      <div className="mb-8 flex items-center gap-3 px-5 xl:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-container text-white">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
        </div>
        <div className="hidden xl:block">
          <h1 className="font-headline text-xl font-bold leading-tight tracking-tight text-primary">Clinical Workspace</h1>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">V1.2.4-Alpha</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2 px-2 xl:px-3">
        {navItems.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`group flex items-center gap-4 rounded-r-full px-4 py-3 transition-all duration-200 ${
              activeView === item.view
                ? 'bg-surface-container-low text-primary'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span className="hidden text-[13px] font-semibold uppercase tracking-wide xl:block">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto space-y-4 px-4 xl:px-6">
        <button
          type="button"
          onClick={onNewPatient}
          className="hidden w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition-transform active:scale-95 xl:flex"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          New Patient
        </button>
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-4">
          <a className="flex items-center gap-4 px-4 py-2 text-slate-400 transition-colors hover:text-slate-600" href="#">
            <span className="material-symbols-outlined text-xl">contact_support</span>
            <span className="hidden text-xs font-semibold uppercase tracking-wider xl:block">Support</span>
          </a>
          <a className="flex items-center gap-4 px-4 py-2 text-slate-400 transition-colors hover:text-error" href="#">
            <span className="material-symbols-outlined text-xl">logout</span>
            <span className="hidden text-xs font-semibold uppercase tracking-wider xl:block">Sign Out</span>
          </a>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
