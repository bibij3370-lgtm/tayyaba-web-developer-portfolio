import React, { useState } from 'react';
import {
  BarChart3,
  FolderKanban,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import { MonogramT } from '../components/OrnamentIcons';

interface AdminLayoutProps {
  activePath: '/admin/projects' | '/admin/visitors';
  adminEmail: string;
  title: string;
  subtitle: string;
  onNavigate: (path: string) => void;
  onLogout: () => Promise<void>;
  children: React.ReactNode;
}

export function AdminLayout({
  activePath,
  adminEmail,
  title,
  subtitle,
  onNavigate,
  onLogout,
  children,
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogoutClick = async () => {
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
    }
  };

  const navItems = [
    {
      path: '/admin/projects' as const,
      label: 'Projects',
      icon: FolderKanban,
    },
    {
      path: '/admin/visitors' as const,
      label: 'Visitors',
      icon: BarChart3,
    },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-[#F5F0E8] text-[#262921] w-64 border-r border-[#282B23]/10">
      <div>
        <div className="px-6 h-16 border-b border-[#282B23]/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#FBF8F3] border border-[#282B23]/15 flex items-center justify-center text-[#262921] shrink-0">
              <MonogramT className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif-display text-lg font-medium leading-tight tracking-wide text-[#262921]">
                Tayyaba
              </p>
              <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#6B705F]">
                Private Admin
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 text-[#4B4F43] hover:text-[#262921] hover:bg-[#EDE7DC] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="px-3 py-5 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  onNavigate(item.path);
                  setSidebarOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-[12px] font-medium tracking-[0.14em] uppercase transition-colors text-left cursor-pointer ${
                  isActive
                    ? 'bg-[#EDE7DC] text-[#262921] border-r-2 border-[#B79C66]'
                    : 'text-[#4B4F43] hover:bg-[#EDE7DC]/60 hover:text-[#262921]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#6F7463]' : 'text-[#8A8E82]'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#282B23]/10">
        <button
          type="button"
          onClick={handleLogoutClick}
          disabled={loggingOut}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 text-[12px] font-medium tracking-[0.14em] uppercase text-[#262921] border border-[#282B23]/25 hover:border-[#6F7463] hover:bg-[#6F7463] hover:text-[#F5F0E8] transition-colors cursor-pointer disabled:opacity-60"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#262921] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#23261F]/40 backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#F5F0E8]/92 backdrop-blur-md border-b border-[#282B23]/10 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-11 h-11 inline-flex items-center justify-center border border-[#282B23]/15 text-[#262921] hover:bg-[#EDE7DC] transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#6B705F] truncate">
                {title}
              </p>
              <h1 className="font-serif-display text-xl sm:text-2xl font-medium tracking-[0.01em] text-[#262921] truncate leading-tight">
                {subtitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#FBF8F3] border border-[#282B23]/12 text-xs text-[#4B4F43]">
              <User className="w-3.5 h-3.5 text-[#B79C66]" aria-hidden="true" />
              <span className="truncate max-w-[180px]">{adminEmail}</span>
            </div>

            <button
              type="button"
              onClick={handleLogoutClick}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#282B23]/25 text-[12px] font-medium tracking-[0.14em] uppercase text-[#262921] hover:border-[#6F7463] hover:bg-[#6F7463] hover:text-[#F5F0E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
