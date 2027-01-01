import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { Lock, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getNavGroups } from '../lib/dashboardNav';
import { planHasFullAi } from '../lib/planLimits';
import SidebarStatusCard from './SidebarStatusCard';
import SidebarTooltip from './SidebarTooltip';

interface SidebarProps {
  isCollapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const navItemClass = ({ isActive }: { isActive: boolean }) => `nav-item ${isActive ? 'active' : ''}`;

/** A plan-gated entry keeps its lock icon inline inside the row rather than inside the label string. */
const LockedHint: React.FC<{ locked: boolean }> = ({ locked }) =>
  locked ? <Lock size={12.5} className="nav-lock-icon" aria-label="Requires a Pro plan" /> : null;

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, mobileOpen, onCloseMobile }) => {
  const { user } = useAuth();

  const hasProPlan = planHasFullAi(user?.company?.plan);
  const isSuperAdmin = user?.roleCode === 'SUPER_ADMIN';
  const navGroups = getNavGroups(user?.roleCode);
  const homePath = isSuperAdmin ? '/admin/dashboard' : '/dashboard';

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const renderSidebarBody = (collapsedMode: boolean, onNavigate?: () => void) => (
    <>
      <div className="logo-container">
        <SidebarTooltip label="Flazly" badge={isSuperAdmin ? 'Admin' : undefined} disabled={!collapsedMode}>
          <Link
            to={homePath}
            onClick={onNavigate}
            className="logo"
            aria-label={isSuperAdmin ? 'Flazly Admin Dashboard' : 'Flazly Dashboard'}
          >
            <span className="logo-mark-wrap" aria-hidden="true">
              <img src="/Dark theme.png" alt="" className="w-[19px] h-[19px] object-contain" />
            </span>
            <span className="logo-text">
              Flaz<span className="logo-text-accent">ly</span>
            </span>
          </Link>
        </SidebarTooltip>

        {!collapsedMode && isSuperAdmin && (
          <span className="sidebar-role-badge">Admin</span>
        )}

        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="sidebar-close-btn"
            aria-label="Close navigation menu"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <nav className="nav-links premium-scroll" aria-label="Main navigation">
        {navGroups.map((group, groupIndex) => (
          <div
            key={group.id}
            className={`nav-group ${groupIndex > 0 ? 'has-divider' : ''}`}
          >
            <div className="nav-group-label">{group.label}</div>
            {collapsedMode && groupIndex > 0 && (
              <div className="nav-group-rail-divider" aria-hidden="true" />
            )}
            <div className="nav-group-items">
              {group.items.map((item) => {
                const Icon = item.icon;
                const locked = Boolean(item.proGated && !hasProPlan);
                return (
                  <SidebarTooltip
                    key={item.to}
                    label={item.label}
                    badge={locked ? 'Pro' : undefined}
                    disabled={!collapsedMode}
                  >
                    <NavLink
                      to={item.to}
                      onClick={onNavigate}
                      className={navItemClass}
                    >
                      <span className="nav-active-pip" aria-hidden="true" />
                      <Icon size={17} strokeWidth={1.85} className="nav-item-icon" aria-hidden="true" />
                      <span className="nav-item-label">{item.label}</span>
                      <LockedHint locked={locked} />
                    </NavLink>
                  </SidebarTooltip>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {!isSuperAdmin && (
        <SidebarStatusCard collapsed={collapsedMode} onNavigate={onNavigate} />
      )}
    </>
  );

  return (
    <>
      {/* Desktop & Laptop persistent floating sidebar */}
      <aside
        className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}
        aria-label="Primary sidebar"
      >
        {renderSidebarBody(isCollapsed)}
      </aside>

      {/* Mobile & Tablet slide-over drawer (< 861px) */}
      {mobileOpen &&
        createPortal(
          <div className="crm-drawer-backdrop" role="presentation" onClick={onCloseMobile}>
            <aside
              className="sidebar sidebar-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Workspace navigation"
              onClick={(e) => e.stopPropagation()}
            >
              {renderSidebarBody(false, onCloseMobile)}
            </aside>
          </div>,
          document.body
        )}
    </>
  );
};

export default Sidebar;
