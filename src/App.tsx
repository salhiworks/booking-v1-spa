import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/hooks/useAuth'
import { ToastProvider } from '@/components/ui/Toast'
import { ProtectedRoute } from '@/components/admin/ProtectedRoute'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { SetupBanner } from '@/components/SetupBanner'
import Home from '@/pages/Home'
import AdminLogin from '@/pages/AdminLogin'
import Overview from '@/pages/admin/Overview'
import Appointments from '@/pages/admin/Appointments'
import Services from '@/pages/admin/Services'
import BusinessHours from '@/pages/admin/BusinessHours'
import BlockedDates from '@/pages/admin/BlockedDates'
import Settings from '@/pages/admin/Settings'

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/admin" element={<AdminLogin />} />

            <Route
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin/overview" element={<Overview />} />
              <Route path="/admin/appointments" element={<Appointments />} />
              <Route path="/admin/services" element={<Services />} />
              <Route path="/admin/hours" element={<BusinessHours />} />
              <Route path="/admin/blocked" element={<BlockedDates />} />
              <Route path="/admin/settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <SetupBanner />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  )
}
