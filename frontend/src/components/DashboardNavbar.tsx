import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRouteMeta } from '../lib/dashboardNav';
import SidebarTooltip from './SidebarTooltip';

interface DashboardNavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  mobileOpen: boolean;
  onOpenMobile: () => void;
}

const DashboardNavbar: React.FC<DashboardNavbarProps> = ({
  theme,
  onToggleTheme,
  sidebarCollapsed,
  onToggleSidebar,
  mobileOpen,
  onOpenMobile,
}) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const menuOpen = openForPath === location.pathname;
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isSuperAdmin = user?.roleCode === 'SUPER_ADMIN';
  const isOwner = user?.roleCode === 'CLIENT_ADMIN';
  const routeMeta = getRouteMeta(location.pathname, user?.roleCode);

  const plan = user?.company?.plan;
  const isFreePlan = !plan || plan.toUpperCase() === 'FREE';
  const planLabel = isSuperAdmin
    ? 'Administrator'
    : isFreePlan
      ? 'Free plan'
      : `${plan} plan`;
  const planChipClass = isSuperAdmin
    ? 'chip chip-dot chip-warn'
    : isFreePlan
      ? 'chip chip-dot'
      : 'chip chip-dot chip-accent';

  const displayName = user?.email ? user.email.split('@')[0] : 'Guest';
  const initial = user?.email ? user.email[0].toUpperCase() : 'G';
  const workspaceLabel = user?.company?.name || (isSuperAdmin ? 'Flazly Platform' : undefined);

  // Close profile menu on outside pointerdown or Escape key.
  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setOpenForPath(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenForPath(null);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="top-header relative z-[100]">
      <div className="top-header-inner">
        <div className="top-header-left">
          {/* Mobile/tablet drawer button */}
          <button
            type="button"
            onClick={onOpenMobile}
            className="header-sidebar-trigger is-mobile"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            <Menu size={17} strokeWidth={2} />
          </button>

          {/* Desktop/laptop collapse button */}
          <SidebarTooltip
            side="bottom"
            label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <button
              type="button"
              onClick={onToggleSidebar}
              className="header-sidebar-trigger is-desktop"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!sidebarCollapsed}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen size={17} strokeWidth={1.9} />
              ) : (
                <PanelLeftClose size={17} strokeWidth={1.9} />
              )}
            </button>
          </SidebarTooltip>

          <span className="header-divider" aria-hidden="true" />

          {/* Compact breadcrumb trail (keeps semantic <h1> strictly inside the page) */}
          <nav aria-label="Breadcrumb" className="header-breadcrumb">
            <ol className="header-breadcrumb-list">
              {routeMeta.crumbs.map((crumb, index) => {
                const isLast = index === routeMeta.crumbs.length - 1;
                const isGroup = index === 0 && routeMeta.crumbs.length > 1;
                return (
                  <li
                    key={`${crumb.label}-${index}`}
                    className={`header-breadcrumb-item ${isGroup ? 'is-group' : ''} ${isLast ? 'is-current' : ''}`}
                  >
                    {index > 0 && (
                      <ChevronRight
                        size={13}
                        className={`header-breadcrumb-sep ${index === 1 ? 'is-first-sep' : ''}`}
                        aria-hidden="true"
                      />
                    )}
                    {crumb.to && !isLast ? (
                      <Link to={crumb.to} className="header-breadcrumb-link">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        className={isLast ? 'header-breadcrumb-current' : 'header-breadcrumb-text'}
                        aria-current={isLast ? 'page' : undefined}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>

        <div className="top-header-right">
          {isOwner ? (
            <SidebarTooltip side="bottom" label="Manage plan & usage">
              <Link
                to="/billing"
                className={`${planChipClass} header-plan-chip`}
              >
                {planLabel}
              </Link>
            </SidebarTooltip>
          ) : (
            <span className={`${planChipClass} header-plan-chip`}>{planLabel}</span>
          )}

          <SidebarTooltip
            side="bottom"
            label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <button
              type="button"
              onClick={onToggleTheme}
              className="header-icon-btn"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun size={16} strokeWidth={1.9} /> : <Moon size={16} strokeWidth={1.9} />}
            </button>
          </SidebarTooltip>

          <span className="header-tools-divider" aria-hidden="true" />

          <div className="relative" ref={menuWrapRef}>
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpenForPath((prev) => (prev === location.pathname ? null : location.pathname))}
              className={`header-profile-trigger ${menuOpen ? 'is-open' : ''}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Account menu"
            >
              <span className="header-profile-name">
                {displayName}
              </span>
              <span className="avatar-initial header-avatar" aria-hidden="true">
                {initial}
              </span>
              <ChevronDown
                size={13}
                className={`text-ink-faint transition-transform duration-150 ${menuOpen ? 'rotate-180 text-ink' : ''}`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: reduceMotion ? 0.05 : 0.14, ease: [0.22, 1, 0.36, 1] }}
                  className="header-profile-menu"
                  role="menu"
                >
                  <div className="header-profile-summary">
                    <span className="avatar-initial header-avatar-lg" aria-hidden="true">
                      {initial}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-semibold text-ink">
                        {displayName}
                      </div>
                      <div className="truncate text-[11.5px] text-ink-soft">
                        {user?.email}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {workspaceLabel && (
                          <span className="inline-flex max-w-[130px] truncate rounded-md bg-surface px-1.5 py-0.5 text-[10.5px] font-semibold text-ink border border-hairline">
                            {workspaceLabel}
                          </span>
                        )}
                        <span className="text-[11px] font-medium text-ink-faint">
                          {user?.role || 'Member'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <Link
                      to="/settings?tab=profile"
                      onClick={() => setOpenForPath(null)}
                      className="header-menu-action"
                      role="menuitem"
                    >
                      <User size={15} strokeWidth={1.9} />
                      <span>Profile</span>
                    </Link>
                    <Link
                      to="/settings?tab=security"
                      onClick={() => setOpenForPath(null)}
                      className="header-menu-action"
                      role="menuitem"
                    >
                      <ShieldCheck size={15} strokeWidth={1.9} />
                      <span>Security &amp; 2FA</span>
                    </Link>
                  </div>

                  <div className="mx-1.5 h-px bg-hairline" role="separator" />

                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenForPath(null);
                        logout();
                      }}
                      className="header-menu-action is-danger"
                      role="menuitem"
                    >
                      <LogOut size={15} strokeWidth={1.9} />
                      <span>Sign out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardNavbar;
