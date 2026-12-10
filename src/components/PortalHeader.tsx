import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PortalPage, SafeCitizen } from '../types';

interface PortalHeaderProps {
  activePage: PortalPage;
  onNavigate: (page: PortalPage) => void;
  citizen: SafeCitizen | null;
  isAdmin: boolean;
}

const NAV_ITEMS: Array<{ id: PortalPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'complaints', label: 'Complaints' },
  { id: 'village', label: 'Village & Schemes' },
  { id: 'notices', label: 'Notices' },
];

export function PortalHeader({
  activePage,
  onNavigate,
  citizen,
  isAdmin,
}: PortalHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PortalPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const actionLabel = isAdmin
    ? 'Admin Console'
    : citizen
    ? 'My Profile'
    : 'Portal Login';

  const actionTarget: PortalPage = isAdmin
    ? 'admin'
    : citizen
    ? 'profile'
    : 'auth';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-left text-base sm:text-lg font-display font-bold tracking-tight text-blue-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
        >
          Sundarpur Gram Panchayat
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'border-emerald-700 text-blue-900 font-semibold'
                    : 'border-transparent hover:text-blue-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(actionTarget)}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {actionLabel}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium ${
                  isActive
                    ? 'bg-blue-50 text-blue-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => handleNav(actionTarget)}
              className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-md text-center"
            >
              {actionLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
