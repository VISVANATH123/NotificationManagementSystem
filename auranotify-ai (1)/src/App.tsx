/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider } from './context/ThemeContext';
import { UserProvider } from './context/UserContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages
import { Dashboard } from './pages/Dashboard';
import { NotificationsFeed } from './pages/NotificationsFeed';
import { CreateNotification } from './pages/CreateNotification';
import { Broadcast } from './pages/Broadcast';
import { Analytics } from './pages/Analytics';
import { Bookmarks } from './pages/Bookmarks';
import { Scheduled } from './pages/Scheduled';
import { UsersPage } from './pages/Users';
import { SentNotifications } from './pages/SentNotifications';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserProvider>
          <NotificationProvider>
            <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/notifications" element={
                <ProtectedRoute>
                  <Layout>
                    <NotificationsFeed />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/create" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <CreateNotification />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/broadcast" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <Broadcast />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/scheduled" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <Scheduled />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/users" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <UsersPage />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/sent-notifications" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <SentNotifications />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/analytics" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <Analytics />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/bookmarks" element={
                <ProtectedRoute>
                  <Layout>
                    <Bookmarks />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Layout>
                    <Profile />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/settings" element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              } />
            </Routes>
            <ToastContainer 
              position="bottom-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="colored"
              aria-label="Notification Toasts"
            />
          </Router>
        </NotificationProvider>
      </UserProvider>
    </AuthProvider>
  </ThemeProvider>
  );
}
