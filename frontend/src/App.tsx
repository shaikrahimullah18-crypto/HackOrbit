import { Link, Navigate, Route, Routes } from 'react-router'
import { AppLayout, ProtectedRoute } from './components/layout/AppLayout'
import { EmptyState } from './components/ui'
import { AboutPage } from './pages/AboutPage'
import { ActivityPage } from './pages/ActivityPage'
import { AdminLayout } from './pages/admin/AdminLayout'
import { AdminOpportunities } from './pages/admin/AdminOpportunities'
import { AdminUsers } from './pages/admin/AdminUsers'
import { AssistantPage } from './pages/AssistantPage'
import { AuthPage } from './pages/AuthPage'
import { ConferencesPage } from './pages/ConferencesPage'
import { DetailPage } from './pages/DetailPage'
import { DiscoveryPage } from './pages/DiscoveryPage'
import { HomePage } from './pages/HomePage'
import { LabPage } from './pages/LabPage'
import { NotificationsPage } from './pages/NotificationsPage'
import { PostPage } from './pages/PostPage'
import { ProfileEditPage, ProfilePage } from './pages/ProfilePages'

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/lab" element={<LabPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
        <Route path="/hackathons" element={<DiscoveryPage key="hackathons" type="hackathon" />} />
        <Route path="/hackathons/:id" element={<DetailPage type="hackathon" />} />
        <Route path="/conferences" element={<ConferencesPage />} />
        <Route path="/conferences/:id" element={<DetailPage type="conference" />} />
        <Route path="/competitions" element={<DiscoveryPage key="competitions" type="competition" />} />
        <Route path="/competitions/:id" element={<DetailPage type="competition" />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/post" element={<ProtectedRoute><PostPage /></ProtectedRoute>} />
        <Route path="/activity" element={<ProtectedRoute><ActivityPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/profile/edit" element={<ProtectedRoute><ProfileEditPage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute admin><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="opportunities" replace />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="opportunities" element={<AdminOpportunities />} />
        </Route>
        <Route path="*" element={<EmptyState title="Page not found" body="Check the address, or head back to the listings."><Link className="btn btn-primary" to="/">Back to home</Link></EmptyState>} />
      </Route>
    </Routes>
  )
}
