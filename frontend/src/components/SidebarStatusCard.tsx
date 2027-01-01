import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Link2, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInstagramSettings } from '../api/crm.api';
import { aiMessagesFor } from '../lib/planLimits';
import SidebarTooltip from './SidebarTooltip';

interface SidebarStatusCardProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

/**
 * Compact obsidian status widget pinned to the bottom of the client sidebar.
 *  - Owners (`CLIENT_ADMIN`): monthly AI reply allowance + Billing shortcut.
 *  - Agents: live Instagram connection indicator + Meta integration shortcut.
 * Super admins intentionally do not render this card.
 */
const SidebarStatusCard: React.FC<SidebarStatusCardProps> = ({
  collapsed = false,
  onNavigate,
}) => {
  const { user } = useAuth();
  const isOwner = user?.roleCode === 'CLIENT_ADMIN';
  const [igState, setIgState] = useState<'loading' | 'ok' | 'reconnect' | 'off'>('loading');

  useEffect(() => {
    if (isOwner) return;
    let mounted = true;
    getInstagramSettings()
      .then((res) => {
        if (!mounted) return;
        const d = res?.Data;
        setIgState(!d?.isConnected ? 'off' : d.needs_reconnect ? 'reconnect' : 'ok');
      })
      .catch(() => {
        if (mounted) setIgState('off');
      });
    return () => {
      mounted = false;
    };
  }, [isOwner]);

  if (isOwner) {
    const plan = user?.company?.plan || 'Free';
    const limit = aiMessagesFor(plan);
    const used = Number(user?.company?.monthly_ai_usage) || 0;
    const pct = Math.min(100, Math.round((used / limit) * 100));
    const nearLimit = pct >= 80;
    const isFree = plan.toLowerCase() === 'free';

    if (collapsed) {
      return (
        <div className="sidebar-footer-collapsed">
          <SidebarTooltip
            label={`AI usage: ${used.toLocaleString()} / ${limit.toLocaleString()}`}
            badge={plan}
          >
            <Link
              to="/billing"
              onClick={onNavigate}
              className="sidebar-card-mini"
              aria-label={`AI usage: ${used.toLocaleString()} of ${limit.toLocaleString()} replies on ${plan}. Open billing.`}
            >
              <Sparkles size={16} strokeWidth={2} />
            </Link>
          </SidebarTooltip>
        </div>
      );
    }

    return (
      <div className="sidebar-footer">
        <div className="sidebar-card">
          <div className="sidebar-card-top">
            <div className="flex items-center gap-2 min-w-0">
              <span className="sidebar-card-icon" aria-hidden="true">
                <Sparkles size={13} strokeWidth={2.2} />
              </span>
              <span className="sidebar-card-title">AI usage</span>
            </div>
            <span className="sidebar-card-ratio tabular">
              {used.toLocaleString()} / {limit.toLocaleString()}
            </span>
          </div>

          <div
            className="sidebar-card-meter"
            role="progressbar"
            aria-label="AI replies used this month"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span
              className={nearLimit ? 'is-warn' : undefined}
              style={{ width: `${Math.max(pct, used > 0 ? 4 : 0)}%` }}
            />
          </div>

          <div className="sidebar-card-meta">
            <span>{plan} plan</span>
            <span className="tabular">{pct}% used</span>
          </div>

          <Link to="/billing" onClick={onNavigate} className="sidebar-card-btn">
            <span>{nearLimit || isFree ? 'Upgrade plan' : 'View usage'}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const copy = {
    loading: {
      title: 'Instagram',
      badge: 'Checking',
      text: 'Checking connection status…',
      cta: 'Open settings',
    },
    ok: {
      title: 'Instagram',
      badge: 'Live',
      text: 'Assistant is answering DMs.',
      cta: 'Manage',
    },
    reconnect: {
      title: 'Instagram',
      badge: 'Action',
      text: 'Meta access needs renewing.',
      cta: 'Reconnect',
    },
    off: {
      title: 'Instagram',
      badge: 'Offline',
      text: 'Ask owner to link Instagram.',
      cta: 'View setup',
    },
  }[igState];

  if (collapsed) {
    return (
      <div className="sidebar-footer-collapsed">
        <SidebarTooltip label={`Instagram: ${copy.badge}`} badge={copy.cta}>
          <Link
            to="/meta-integration"
            onClick={onNavigate}
            className="sidebar-card-mini"
            aria-label={`Instagram connection: ${copy.badge}. Manage connection.`}
          >
            <Link2 size={16} strokeWidth={2} />
          </Link>
        </SidebarTooltip>
      </div>
    );
  }

  return (
    <div className="sidebar-footer">
      <div className="sidebar-card">
        <div className="sidebar-card-top">
          <div className="flex items-center gap-2 min-w-0">
            <span className="sidebar-card-icon" aria-hidden="true">
              <Link2 size={13} strokeWidth={2.2} />
            </span>
            <span className="sidebar-card-title">{copy.title}</span>
          </div>
          <span className="sidebar-card-ratio">{copy.badge}</span>
        </div>

        <p className="sidebar-card-text">{copy.text}</p>

        <Link to="/meta-integration" onClick={onNavigate} className="sidebar-card-btn">
          <span>{copy.cta}</span>
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};

export default SidebarStatusCard;
