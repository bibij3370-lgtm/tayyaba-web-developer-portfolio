import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import type { PortfolioProject } from './types/portfolio';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatsBar } from './components/StatsBar';
import { ProjectsSection } from './components/ProjectsSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProcessSection } from './components/ProcessSection';
import { EditorialCtaBand } from './components/EditorialCtaBand';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useAppRouter } from './utils/router';
import { auth } from './firebase';
import {
  recordPublicVisitToFirestore,
  subscribePublishedProjects,
  verifyAdminAuthorization,
} from './services/firestorePortfolio';
import { AdminLoginPage } from './admin/AdminLoginPage';
import { AdminLayout } from './admin/AdminLayout';
import { AdminProjectsPage } from './admin/AdminProjectsPage';
import { AdminVisitorsPage } from './admin/AdminVisitorsPage';

const trackedSessionPaths = new Set<string>();

function getOrCreateVisitorSessionId(): string {
  try {
    const key = 'tayyaba_visit_sid';
    const existing = window.sessionStorage.getItem(key);
    if (existing && existing.length >= 8) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sid_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(key, generated);
    return generated;
  } catch {
    return `sid_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  const { pathname, navigate } = useAppRouter();
  const isAdminRoute =
    pathname === '/admin' || pathname.startsWith('/admin/');

  if (isAdminRoute) {
    return <AdminRouterShell pathname={pathname} navigate={navigate} />;
  }

  return <PublicPortfolioPage pathname={pathname} />;
}

function PublicPortfolioPage({ pathname }: { pathname: string }) {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribe = subscribePublishedProjects(
      (items) => {
        setProjects(items);
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Unable to load projects from Firestore.');
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [retryKey]);

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const sessionId = getOrCreateVisitorSessionId();
    const visitKey = `${sessionId}::${pathname}`;
    if (trackedSessionPaths.has(visitKey)) return;
    trackedSessionPaths.add(visitKey);
    void recordPublicVisitToFirestore(pathname || '/', sessionId);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F0E8] text-[#282B23]">
      <Navbar />

      <main className="flex-1">
        <Hero />
        <StatsBar />
        <ProjectsSection
          projects={projects}
          loading={loading}
          error={error}
          onRetry={() => setRetryKey((k) => k + 1)}
          onSelectProject={setSelectedProject}
        />
        <AboutSection />
        <SkillsSection />
        <ProcessSection />
        <EditorialCtaBand />
        <ContactSection />
      </main>

      <Footer />

      <ProjectModal
        project={selectedProject}
        projectsList={projects}
        onClose={() => setSelectedProject(null)}
        onSelectProject={setSelectedProject}
      />
    </div>
  );
}

function AdminRouterShell({
  pathname,
  navigate,
}: {
  pathname: string;
  navigate: (path: string, replace?: boolean) => void;
}) {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (!user) {
        setIsAuthorized(false);
        setAuthReady(true);
        return;
      }
      try {
        const ok = await verifyAdminAuthorization(user);
        setIsAuthorized(ok);
      } catch {
        setIsAuthorized(false);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!isAuthorized && pathname !== '/admin') {
      navigate('/admin', true);
      return;
    }
    if (
      isAuthorized &&
      (pathname === '/admin' ||
        (pathname !== '/admin/projects' && pathname !== '/admin/visitors'))
    ) {
      navigate('/admin/projects', true);
    }
  }, [authReady, isAuthorized, pathname, navigate]);

  const handleLogout = useCallback(async () => {
    await signOut(auth);
    setIsAuthorized(false);
    setCurrentUser(null);
    navigate('/admin', true);
  }, [navigate]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F0E8] text-[#262921] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-[#4E5344] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#6B705F]">
            Verifying Session
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthorized || !currentUser) {
    return (
      <AdminLoginPage
        unauthorizedEmail={
          currentUser && !isAuthorized ? currentUser.email || 'Unknown Account' : null
        }
      />
    );
  }

  const activeAdminPath =
    pathname === '/admin/visitors' ? '/admin/visitors' : '/admin/projects';

  return (
    <AdminLayout
      activePath={activeAdminPath}
      adminEmail={currentUser.email || 'Administrator'}
      title="Admin Dashboard"
      subtitle={
        activeAdminPath === '/admin/visitors'
          ? 'Website Visitor Analytics'
          : 'Manage Portfolio Projects'
      }
      onNavigate={(path) => navigate(path)}
      onLogout={handleLogout}
    >
      {activeAdminPath === '/admin/visitors' ? (
        <AdminVisitorsPage />
      ) : (
        <AdminProjectsPage currentUser={currentUser} />
      )}
    </AdminLayout>
  );
}
