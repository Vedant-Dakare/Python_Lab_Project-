import { labs, medications, notes, statusStyles } from '../../data/dashboardData'

function DashboardContent() {
  return (
    <div className="no-scrollbar flex-1 overflow-y-auto bg-surface-bright p-4 md:p-6 xl:p-8">
      <div className="mb-8 flex flex-col items-start gap-6 xl:flex-row">
        <div className="flex flex-1 items-center gap-4 rounded-xl border border-white bg-surface-container-lowest p-5 shadow-[0_8px_32px_rgba(0,0,0,0.02)] md:gap-8 md:p-8">
          <div className="relative">
            <img alt="Elena Rodriguez" className="h-20 w-20 rounded-2xl object-cover shadow-md md:h-24 md:w-24" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA-Q4A3GjkgujlyQ9a_ar8JccSPpj87QjGjpeTkUKFk9HNLhdeCLgOG-hWSRH8IVlI_n6QmVXWG_I8ispn3iJOAX74U_NhOeeXQgDqBM9CN5pxbcWAKsam8s4HR9OaHpD-6YxOit2xVsy3Thfh4vvSnku2-rcIeoFPyJkXbh4BljmXgIgcEz9CByhtYDxZeYvEiiv3SmprLP4jgXhzGn00jUNTw1XFc8eBpMHPGb4Nn78bpXlH8nHNqX1eqKFmtrrwL4PKgsQyIa2Y" />
            <div className="absolute -right-2 -top-2 animate-pulse rounded-full bg-error px-2 py-1 text-[10px] font-bold uppercase tracking-tighter text-white">Critical</div>
          </div>

          <div className="flex-1">
            <div className="mb-2 flex flex-col gap-3 2xl:flex-row 2xl:items-start 2xl:justify-between">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-on-surface md:text-3xl">Elena Rodriguez</h2>
                <p className="text-sm font-medium text-slate-500">64y | <span className="font-bold text-on-surface">#MRT-88291</span> | Ward 4B, Bed 12</p>
              </div>
              <div className="flex w-fit flex-col items-end rounded-lg bg-error-container px-4 py-2 text-on-error-container">
                <span className="text-[10px] font-bold uppercase tracking-widest">Risk Level</span>
                <span className="text-xl font-black">HIGH</span>
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2 md:gap-4">
              <div className="rounded-lg bg-surface-container-low p-3">
                <p className="mb-1 text-[10px] font-bold uppercase text-slate-400">Primary Condition</p>
                <p className="text-sm font-semibold text-primary">Acute Respiratory Distress</p>
              </div>
              <div className="rounded-lg bg-surface-container-low p-3">
                <p className="mb-1 text-[10px] font-bold uppercase text-slate-400">Admitted</p>
                <p className="text-sm font-semibold text-on-surface">Oct 24, 2023 - 14:20</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-3 xl:w-80 xl:gap-4">
          <div className="rounded-xl border border-white bg-surface-container-lowest p-4 shadow-sm xl:p-5">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">BP (mmHg)</p>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-black text-on-surface">148/92</span>
              <span className="material-symbols-outlined text-lg text-error">trending_up</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-container-low">
              <div className="h-full w-[85%] rounded-full bg-error" />
            </div>
          </div>
          <div className="rounded-xl border border-white bg-surface-container-lowest p-4 shadow-sm xl:p-5">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">O2 Sat (%)</p>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-black text-on-surface">91%</span>
              <span className="material-symbols-outlined text-lg text-error">trending_down</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-container-low">
              <div className="h-full w-[91%] rounded-full bg-secondary" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 xl:gap-8">
        <div className="flex min-h-[360px] flex-col xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold tracking-tight text-primary">Active Medications</h3>
            <button className="text-xs font-bold uppercase tracking-widest text-primary hover:underline">Full Chart</button>
          </div>

          <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-white bg-surface-container-lowest shadow-sm">
            <div className="grid grid-cols-4 border-b border-surface-container bg-surface-container-low/50 px-3 py-3 md:px-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Drug</span>
              <span className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400">Dosage</span>
              <span className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400">Frequency</span>
              <span className="text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Status</span>
            </div>

            <div className="flex-1 overflow-y-auto">
              {medications.map((med, idx) => (
                <div
                  key={`${med.drug}-${med.frequency}`}
                  className={`grid grid-cols-4 items-center px-3 py-4 transition-colors md:px-6 ${
                    idx % 2 === 1 ? 'bg-surface-container-low/10' : 'hover:bg-surface-container-low/30'
                  }`}
                >
                  <span className="text-xs font-semibold text-on-surface md:text-sm">{med.drug}</span>
                  <span className="text-center text-xs text-slate-600 md:text-sm">{med.dosage}</span>
                  <span className="text-center text-xs text-slate-600 md:text-sm">{med.frequency}</span>
                  <div className="flex justify-end">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${statusStyles[med.tone]}`}>{med.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex min-h-[360px] flex-col">
          <h3 className="mb-4 text-lg font-bold tracking-tight text-primary">Latest Labs</h3>
          <div className="no-scrollbar flex-1 overflow-y-auto rounded-xl border border-white bg-surface-container-lowest p-6 shadow-sm">
            <div className="space-y-6">
              {labs.map((lab, idx) => (
                <div key={lab.name}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="mb-0.5 text-xs font-bold text-on-surface">{lab.name}</p>
                      <p className="text-[10px] font-medium text-slate-400">{lab.when}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-black ${lab.critical ? 'text-error' : 'text-on-surface'}`}>
                        {lab.value} <span className="text-[10px] font-medium text-slate-400">{lab.unit}</span>
                      </p>
                      <span className={`text-[9px] font-bold uppercase tracking-tighter ${lab.critical ? 'text-error' : 'text-tertiary-container'}`}>
                        {lab.tag}
                      </span>
                    </div>
                  </div>
                  {idx < labs.length - 1 && <div className="mt-6 h-px bg-surface-container-low" />}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col xl:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold tracking-tight text-primary">Clinical Documentation</h3>
            <button className="rounded-lg bg-surface-container-high px-4 py-2 text-xs font-bold text-on-surface transition-colors hover:bg-surface-container-highest">Add Note</button>
          </div>

          <div className="grid grid-cols-1 gap-6 rounded-xl border border-white bg-surface-container-lowest p-6 shadow-sm md:grid-cols-2 md:gap-8">
            {notes.map((note) => (
              <div key={note.byline} className="relative border-l-2 border-primary-fixed pl-6">
                <div className={`absolute -left-[9px] top-0 h-4 w-4 rounded-full border-4 border-white shadow-sm ${note.emphasis}`} />
                <p className="mb-1 text-[10px] font-bold uppercase text-slate-400">{note.byline}</p>
                <p className="mb-2 text-sm font-semibold text-on-surface">{note.title}</p>
                <p className="text-sm italic leading-relaxed text-slate-600">{note.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardContent
