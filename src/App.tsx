import React, { useEffect, useState } from 'react';
import { TasklyProvider, useTaskly } from './context/TasklyContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopNav } from './components/layout/TopNav';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { TaskModal } from './components/modals/TaskModal';
import { ProjectModal } from './components/modals/ProjectModal';
import { LogoutConfirmModal } from './components/modals/LogoutConfirmModal';
import { ToastContainer } from './components/ui';
import { DashboardPage } from './pages/DashboardPage';
import { MyTasksPage } from './pages/MyTasksPage';
import { InboxPage } from './pages/InboxPage';
import { TodayPage } from './pages/TodayPage';
import { UpcomingPage } from './pages/UpcomingPage';
import { CalendarPage } from './pages/CalendarPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';

const AppShell: React.FC = () => {
  const {
    activePage,
    toasts,
    dismissToast,
    isAuthenticated,
    logoutModalOpen,
    closeLogoutModal,
    logout,
  } = useTaskly();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setMobileMenuOpen(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'tasks':
        return <MyTasksPage />;
      case 'inbox':
        return <InboxPage />;
      case 'today':
        return <TodayPage />;
      case 'upcoming':
        return <UpcomingPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-main)] text-[var(--text-primary)]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopNav onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
          {renderPage()}
        </main>
      </div>

      <MobileBottomNav onOpenMore={() => setMobileMenuOpen(true)} />
      <TaskModal />
      <ProjectModal />
      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        onClose={closeLogoutModal}
        onConfirm={() => logout('manual')}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export function App() {
  return (
    <TasklyProvider>
      <AppShell />
    </TasklyProvider>
  );
}

export default App;
