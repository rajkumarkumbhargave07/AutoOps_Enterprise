import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './modules/auth/login/Login'
import HomePage from './modules/home/HomePage'
import OperationsPage from './modules/Operations/OperationsPage'
import ActionPage from './modules/Operations/ActionPage'
import ExtentionsPage from './modules/Extentions/ExtentionsPage'
import WatchPage from './modules/Watch/WatchPage'
import SettingsPage from './modules/Settings/SettingsPage'
import DashboardPage from './modules/Dashboards/DashboardPage'
import AboutPage from './modules/About/AboutPage'
import PerformActionPage from './components/PerformActionPage'
import ActionExecutionPage from './components/ActionExecutionPage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/topology" element={<HomePage />} />
        <Route path="/operations" element={<OperationsPage />} />
        <Route path="/operations/action/:actionId" element={<ActionPage />} />
        <Route path="/perform-action" element={<PerformActionPage />} />
        <Route path="/action-execution" element={<ActionExecutionPage />} />
        <Route path="/watch" element={<WatchPage />} />
        <Route path="/extensions" element={<ExtentionsPage />} />
        <Route path="/dashboards" element={<DashboardPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </Router>
  )
}

export default App