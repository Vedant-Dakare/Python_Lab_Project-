import { useEffect, useState } from 'react'
import DashboardContent from './components/dashboard/DashboardContent'
import AiAssistantPanel from './components/layout/AiAssistantPanel'
import Sidebar from './components/layout/Sidebar'
import TopBar from './components/layout/TopBar'
import NewPatientForm from './components/patient/NewPatientForm'

const VIEW = {
  DASHBOARD: 'dashboard',
  NEW_PATIENT: 'new_patient',
}

function App() {
  const [activeView, setActiveView] = useState(VIEW.DASHBOARD)
  const [isAiOpen, setIsAiOpen] = useState(true)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1279px)')

    function handleViewportChange() {
      if (mediaQuery.matches) {
        setIsAiOpen(false)
      } else {
        setIsAiOpen(true)
      }
    }

    handleViewportChange()
    mediaQuery.addEventListener('change', handleViewportChange)

    return () => mediaQuery.removeEventListener('change', handleViewportChange)
  }, [])

  return (
    <div className="flex h-screen w-full overflow-hidden bg-surface text-on-surface">
      <Sidebar onNewPatient={() => setActiveView(VIEW.NEW_PATIENT)} />

      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          title={activeView === VIEW.NEW_PATIENT ? 'Register New Patient' : 'ClinicalPlayground'}
          showSearch={activeView === VIEW.DASHBOARD}
          onBack={activeView === VIEW.NEW_PATIENT ? () => setActiveView(VIEW.DASHBOARD) : undefined}
          onToggleAiPanel={() => setIsAiOpen((prev) => !prev)}
          isAiOpen={isAiOpen}
          onNewPatient={() => setActiveView(VIEW.NEW_PATIENT)}
          showNewPatient={activeView === VIEW.DASHBOARD}
        />

        {activeView === VIEW.DASHBOARD ? (
          <DashboardContent />
        ) : (
          <NewPatientForm onCancel={() => setActiveView(VIEW.DASHBOARD)} />
        )}
      </main>

      {activeView === VIEW.DASHBOARD ? <AiAssistantPanel isOpen={isAiOpen} /> : null}
    </div>
  )
}

export default App
