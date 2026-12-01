import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import LandingPage from './pages/Landing/LandingPage'
import LoginPage from './pages/Login/LoginPage'
import RegisterPage from './pages/Register/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPassword/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPassword/ResetPasswordPage'
import LibraryPage from './pages/Library/LibraryPage'
import CreateProjectPage from './pages/CreateProject/CreateProjectPage'
import ProjectDetailPage from './pages/ProjectDetail/ProjectDetailPage'
import GeneratePage from './pages/Generate/GeneratePage'
import DecisionPage from './pages/Decision/DecisionPage'
import ProductsPage from './pages/Products/ProductsPage'
import ResultPage from './pages/Result/ResultPage'
import ProjectSummaryPage from './pages/ProjectSummary/ProjectSummaryPage'
import SettingsPage from './pages/Settings/SettingsPage'
import LegalPage from './pages/Legal/LegalPage'
import { RequireAuth, RequireStage } from './components/RouteGuards/RouteGuards'

const signedIn = (page) => <RequireAuth>{page}</RequireAuth>
const atStage = (min, page) => <RequireAuth><RequireStage min={min}>{page}</RequireStage></RequireAuth>

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/terms" element={<LegalPage kind="terms" />} />
        <Route path="/privacy" element={<LegalPage kind="privacy" />} />
        <Route path="/home" element={signedIn(<LibraryPage />)} />
        <Route path="/settings" element={signedIn(<SettingsPage />)} />
        <Route path="/create-project" element={signedIn(<CreateProjectPage />)} />
        <Route path="/create-project/:id" element={signedIn(<CreateProjectPage />)} />
        <Route path="/project/:id" element={signedIn(<ProjectDetailPage />)} />
        <Route path="/project/:id/generate" element={signedIn(<GeneratePage />)} />
        <Route path="/project/:id/result" element={atStage('result', <ResultPage />)} />
        <Route path="/project/:id/decisions" element={atStage('result', <DecisionPage />)} />
        <Route path="/project/:id/summary" element={atStage('summary', <ProjectSummaryPage />)} />
        <Route path="/project/:id/products" element={atStage('summary', <ProductsPage />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
