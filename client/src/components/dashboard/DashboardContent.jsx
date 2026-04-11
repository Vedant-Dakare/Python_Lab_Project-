import { useMemo, useState } from 'react'
import { labs as defaultLabs, notes, statusStyles } from '../../data/dashboardData'
import { addPatientLab, addPatientMedication } from '../../services/patientApi'

function DashboardContent({ patient, onPatientUpdated }) {
  const [showMedicationForm, setShowMedicationForm] = useState(false)
  const [savingMedication, setSavingMedication] = useState(false)
  const [medicationError, setMedicationError] = useState('')
  const [showLabForm, setShowLabForm] = useState(false)
  const [savingLab, setSavingLab] = useState(false)
  const [labError, setLabError] = useState('')
  const [medForm, setMedForm] = useState({
    name: '',
    dose: '',
    frequency: '',
    status: 'active',
  })
  const [labForm, setLabForm] = useState({
    test: '',
    result: '',
    reference: '',
    status: 'resulted',
  })

  const vitals = useMemo(() => {
    const history = Array.isArray(patient?.vitalsHistory) ? patient.vitalsHistory : []
    return history[history.length - 1] || null
  }, [patient])

  const medications = Array.isArray(patient?.medications) ? patient.medications : []
  const labs = Array.isArray(patient?.labs) && patient.labs.length > 0 ? patient.labs : defaultLabs

  const bpText = vitals?.bpSystolic && vitals?.bpDiastolic ? `${vitals.bpSystolic}/${vitals.bpDiastolic}` : '--/--'
  const o2Text = vitals?.spo2 ? `${vitals.spo2}%` : '--%'

  const riskLevel = String(patient?.riskLevel || '').toLowerCase()
  const currentStatus = String(patient?.currentStatus || '').toLowerCase()
  const isCriticalPatient = riskLevel === 'high' || currentStatus === 'critical'
  const isMediumRiskPatient = riskLevel === 'medium' || currentStatus === 'watcher'
  const criticalReasonText = patient?.criticalReason || patient?.symptoms || patient?.diagnosis || 'No critical reason provided'
  const primaryConditionText = patient?.primaryDiagnosis || patient?.diagnosis || 'Not specified yet'
  const symptomsText = patient?.symptoms || 'No symptoms documented yet'

  const riskCardClassName = isCriticalPatient
    ? 'bg-error-container text-on-error-container'
    : isMediumRiskPatient
      ? 'bg-secondary-container text-on-secondary-container'
      : 'bg-tertiary-fixed text-on-tertiary-fixed'

  const issueCardClassName = isCriticalPatient
    ? 'border-error/20 bg-error-container/50'
    : isMediumRiskPatient
      ? 'border-secondary/20 bg-secondary-container/40'
      : 'border-tertiary/20 bg-tertiary-fixed/40'

  const issueLabelClassName = isCriticalPatient
    ? 'text-error'
    : isMediumRiskPatient
      ? 'text-secondary'
      : 'text-on-tertiary-container'

  const admittedSource = patient?.admissionDate || patient?.admittedAt || patient?.createdAt || patient?.created_at
  const admittedDate = admittedSource ? new Date(admittedSource) : null
  const admittedDateText = admittedDate && !Number.isNaN(admittedDate.getTime())
    ? admittedDate.toLocaleString()
    : '--'

  const patientName = patient?.name || patient?.fullName || 'Patient'
  const patientInitials = patientName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'PT'
  const avatarSeed = Array.from(patientName).reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const avatarHue = avatarSeed % 360

  const medicationRows = medications.map((item) => {
    const status = (item.status || 'active').toLowerCase()
    return {
      drug: item.name,
      dosage: item.dose,
      frequency: item.frequency,
      statusLabel: status,
      tone: status === 'pending' ? 'pending' : status === 'paused' ? 'paused' : 'active',
    }
  })

  const labRows = labs.map((item) => ({
    name: item.name || item.test,
    when: item.when || item.resultedAt || item.orderedAt || '--',
    value: item.value || item.result || '--',
    unit: item.unit || item.reference || '',
    tag: item.tag || item.status || '--',
    critical: typeof item.critical === 'boolean' ? item.critical : item.status === 'critical',
  }))

  async function handleMedicationAdd(event) {
    event.preventDefault()
    if (!patient?._id) return

    setSavingMedication(true)
    setMedicationError('')

    try {
      await addPatientMedication(patient._id, medForm)
      setMedForm({ name: '', dose: '', frequency: '', status: 'active' })
      setShowMedicationForm(false)
      onPatientUpdated?.()
    } catch (requestError) {
      setMedicationError(requestError.message)
    } finally {
      setSavingMedication(false)
    }
  }

  async function handleLabAdd(event) {
    event.preventDefault()
    if (!patient?._id) return

    setSavingLab(true)
    setLabError('')

    try {
      await addPatientLab(patient._id, labForm)
      setLabForm({ test: '', result: '', reference: '', status: 'resulted' })
      setShowLabForm(false)
      onPatientUpdated?.()
    } catch (requestError) {
      setLabError(requestError.message)
    } finally {
      setSavingLab(false)
    }
  }

  if (!patient) {
    return (
      <div className="flex flex-1 items-center justify-center bg-surface-bright p-8">
        <p className="text-sm font-semibold text-slate-500">Select a patient from Patients list to open the dashboard.</p>
      </div>
    )
  }

  return (
    <div className="no-scrollbar flex-1 overflow-y-auto bg-surface-bright px-3 py-4 text-[13px] md:px-5 md:py-5 md:text-sm xl:px-6 xl:py-6">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="mb-6 flex flex-col items-start gap-4 xl:flex-row">
          <div className="flex flex-1 items-center gap-4 rounded-xl border border-white bg-surface-container-lowest p-5 shadow-[0_8px_32px_rgba(0,0,0,0.02)] md:gap-8 md:p-8">
            <div className="relative">
              <div
                aria-label="Patient avatar"
                className="flex h-20 w-20 items-center justify-center rounded-2xl text-xl font-black text-white shadow-md md:h-24 md:w-24 md:text-2xl"
                style={{
                  background: `linear-gradient(135deg, hsl(${avatarHue} 78% 44%), hsl(${(avatarHue + 38) % 360} 72% 36%))`,
                }}
              >
                {patientInitials}
              </div>
              {isCriticalPatient ? (
                <div className="absolute -right-2 -top-2 rounded-full bg-error px-2 py-1 text-[10px] font-bold uppercase tracking-tighter text-white">Critical</div>
              ) : null}
            </div>

            <div className="flex-1">
              <div className="mb-2 flex flex-col gap-3 2xl:flex-row 2xl:items-start 2xl:justify-between">
                <div>
                  <h2 className="font-headline text-xl font-extrabold tracking-tight text-on-surface md:text-2xl">{patientName}</h2>
                  <p className="text-xs font-medium text-slate-500 md:text-sm">{patient.age || '--'}y | <span className="font-bold text-on-surface">#{String(patient._id).slice(-8).toUpperCase()}</span> | {(patient.ward || '--').toUpperCase()}, {patient.bed || 'Bed --'}</p>
                </div>
                <div className={`flex w-fit flex-col items-end rounded-lg px-4 py-2 ${riskCardClassName}`}>
                  <span className="text-[10px] font-bold uppercase tracking-widest">Risk Level</span>
                  <span className="text-lg font-black uppercase">{patient.riskLevel || 'low'}</span>
                </div>
              </div>

              {isCriticalPatient ? (
                <p className="mb-3 text-xs font-semibold text-error md:text-sm">Reason: {criticalReasonText}</p>
              ) : null}

              <div className="mt-2 grid gap-3 md:grid-cols-2 md:gap-4">
                <div className="rounded-lg bg-surface-container-low p-3">
                  <p className="mb-1 text-[10px] font-bold uppercase text-slate-400">Primary Condition</p>
                  <p className="text-xs font-semibold text-primary md:text-sm">{patient.primaryDiagnosis || patient.diagnosis || '--'}</p>
                </div>
                <div className="rounded-lg bg-surface-container-low p-3">
                  <p className="mb-1 text-[10px] font-bold uppercase text-slate-400">Admitted</p>
                  <p className="text-xs font-semibold text-on-surface md:text-sm">{admittedDateText}</p>
                </div>
              </div>

              <div className={`mt-3 rounded-lg border p-3 ${issueCardClassName}`}>
                <p className={`mb-1 text-[10px] font-bold uppercase tracking-widest ${issueLabelClassName}`}>
                  {isCriticalPatient ? 'Serious Issue Summary' : 'Clinical Issue Summary'}
                </p>
                <p className="text-xs font-semibold text-on-surface md:text-sm">
                  <span className="font-bold">Condition:</span> {primaryConditionText}
                </p>
                <p className="mt-1 text-xs text-slate-700 md:text-sm">
                  <span className="font-semibold">Issue:</span> {criticalReasonText}
                </p>
                <p className="mt-1 text-xs text-slate-700 md:text-sm">
                  <span className="font-semibold">Symptoms:</span> {symptomsText}
                </p>
              </div>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-3 xl:w-[300px] xl:gap-3">
            <div className="rounded-xl border border-white bg-surface-container-lowest p-4 shadow-sm xl:p-5">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">BP (mmHg)</p>
              <div className="flex items-end justify-between">
                <span className="text-xl font-black text-on-surface md:text-2xl">{bpText}</span>
                <span className="material-symbols-outlined text-lg text-error">trending_up</span>
              </div>
            </div>
            <div className="rounded-xl border border-white bg-surface-container-lowest p-4 shadow-sm xl:p-5">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">O2 Sat (%)</p>
              <div className="flex items-end justify-between">
                <span className="text-xl font-black text-on-surface md:text-2xl">{o2Text}</span>
                <span className="material-symbols-outlined text-lg text-error">trending_down</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3 xl:gap-6">
          <div className="flex min-h-[360px] flex-col xl:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-headline text-base font-bold tracking-tight text-primary md:text-lg">Active Medications</h3>
              <button
                type="button"
                onClick={() => setShowMedicationForm((value) => !value)}
                className="rounded-lg bg-primary px-3 py-2 text-xs font-bold uppercase tracking-wide text-white"
              >
                {showMedicationForm ? 'Close' : 'Add Medication'}
              </button>
            </div>

            {showMedicationForm ? (
              <form className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-white bg-surface-container-lowest p-4 md:grid-cols-4" onSubmit={handleMedicationAdd}>
                <input value={medForm.name} onChange={(event) => setMedForm((prev) => ({ ...prev, name: event.target.value }))} className="rounded-lg bg-surface-container-low px-3 py-2 text-sm" placeholder="Medication" required />
                <input value={medForm.dose} onChange={(event) => setMedForm((prev) => ({ ...prev, dose: event.target.value }))} className="rounded-lg bg-surface-container-low px-3 py-2 text-sm" placeholder="Dose" required />
                <input value={medForm.frequency} onChange={(event) => setMedForm((prev) => ({ ...prev, frequency: event.target.value }))} className="rounded-lg bg-surface-container-low px-3 py-2 text-sm" placeholder="Frequency" required />
                <div className="flex gap-2">
                  <select value={medForm.status} onChange={(event) => setMedForm((prev) => ({ ...prev, status: event.target.value }))} className="flex-1 rounded-lg bg-surface-container-low px-3 py-2 text-sm">
                    <option value="active">active</option>
                    <option value="pending">pending</option>
                    <option value="paused">paused</option>
                  </select>
                  <button type="submit" disabled={savingMedication} className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white disabled:opacity-60">
                    {savingMedication ? 'Adding...' : 'Add'}
                  </button>
                </div>
                {medicationError ? <p className="text-sm font-semibold text-error md:col-span-4">{medicationError}</p> : null}
              </form>
            ) : null}

            <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-white bg-surface-container-lowest shadow-sm">
              <div className="grid grid-cols-4 border-b border-surface-container bg-surface-container-low/50 px-3 py-3 md:px-6">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Drug</span>
                <span className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400">Dosage</span>
                <span className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400">Frequency</span>
                <span className="text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Status</span>
              </div>

              <div className="flex-1 overflow-y-auto">
                {medicationRows.length === 0 ? (
                  <p className="px-6 py-6 text-sm text-slate-500">No medications added yet.</p>
                ) : (
                  medicationRows.map((med, idx) => (
                    <div
                      key={`${med.drug}-${idx}`}
                      className={`grid grid-cols-4 items-center px-3 py-4 transition-colors md:px-6 ${idx % 2 === 1 ? 'bg-surface-container-low/10' : 'hover:bg-surface-container-low/30'}`}
                    >
                      <span className="text-xs font-semibold text-on-surface md:text-sm">{med.drug}</span>
                      <span className="text-center text-xs text-slate-600 md:text-sm">{med.dosage}</span>
                      <span className="text-center text-xs text-slate-600 md:text-sm">{med.frequency}</span>
                      <div className="flex justify-end">
                        <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${statusStyles[med.tone]}`}>
                          {med.statusLabel}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="flex min-h-[360px] flex-col">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-headline text-base font-bold tracking-tight text-primary md:text-lg">Latest Labs</h3>
              <button
                type="button"
                onClick={() => setShowLabForm((value) => !value)}
                className="rounded-lg bg-primary px-3 py-2 text-xs font-bold uppercase tracking-wide text-white"
              >
                {showLabForm ? 'Close' : 'Add Lab'}
              </button>
            </div>

            {showLabForm ? (
              <form className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-white bg-surface-container-lowest p-4" onSubmit={handleLabAdd}>
                <input value={labForm.test} onChange={(event) => setLabForm((prev) => ({ ...prev, test: event.target.value }))} className="rounded-lg bg-surface-container-low px-3 py-2 text-sm" placeholder="Lab/Test name" required />
                <input value={labForm.result} onChange={(event) => setLabForm((prev) => ({ ...prev, result: event.target.value }))} className="rounded-lg bg-surface-container-low px-3 py-2 text-sm" placeholder="Result" required />
                <div className="grid grid-cols-2 gap-2">
                  <input value={labForm.reference} onChange={(event) => setLabForm((prev) => ({ ...prev, reference: event.target.value }))} className="rounded-lg bg-surface-container-low px-3 py-2 text-sm" placeholder="Unit/Reference" />
                  <select value={labForm.status} onChange={(event) => setLabForm((prev) => ({ ...prev, status: event.target.value }))} className="rounded-lg bg-surface-container-low px-3 py-2 text-sm">
                    <option value="resulted">resulted</option>
                    <option value="pending">pending</option>
                    <option value="critical">critical</option>
                  </select>
                </div>
                <button type="submit" disabled={savingLab} className="rounded-lg bg-primary px-3 py-2 text-xs font-bold uppercase tracking-wide text-white disabled:opacity-60">
                  {savingLab ? 'Adding...' : 'Add Lab Result'}
                </button>
                {labError ? <p className="text-sm font-semibold text-error">{labError}</p> : null}
              </form>
            ) : null}

            <div className="no-scrollbar flex-1 overflow-y-auto rounded-xl border border-white bg-surface-container-lowest p-6 shadow-sm">
              <div className="space-y-6">
                {labRows.map((lab, idx) => (
                  <div key={`${lab.name}-${idx}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="mb-0.5 text-xs font-bold text-on-surface">{lab.name}</p>
                        <p className="text-[10px] font-medium text-slate-400">{lab.when}</p>
                      </div>
                      <div className="text-right">
                          <p className={`text-base font-black md:text-lg ${lab.critical ? 'text-error' : 'text-on-surface'}`}>
                          {lab.value} <span className="text-[10px] font-medium text-slate-400">{lab.unit}</span>
                        </p>
                        <span className={`text-[9px] font-bold uppercase tracking-tighter ${lab.critical ? 'text-error' : 'text-tertiary-container'}`}>
                          {lab.tag}
                        </span>
                      </div>
                    </div>
                    {idx < labRows.length - 1 && <div className="mt-6 h-px bg-surface-container-low" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col xl:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-headline text-base font-bold tracking-tight text-primary md:text-lg">Clinical Documentation</h3>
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
    </div>
  )
}

export default DashboardContent
