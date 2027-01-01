import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Heart,
  Link2,
  Loader2,
  MessageSquare,
  Moon,
  Plus,
  RefreshCw,
  Repeat,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import api from '../lib/axios';
import { useToast } from '../context/ToastContext';
import { Skeleton } from '../components/Skeleton';
import CommentTriggers from '../components/automation/CommentTriggers';

type TabId = 'comment' | 'welcome' | 'engagement' | 'routing';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'comment', label: 'Comment-to-DM', icon: MessageSquare },
  { id: 'welcome', label: 'Welcome flow', icon: Bot },
  { id: 'engagement', label: 'Follow-ups & Stories', icon: Repeat },
  { id: 'routing', label: 'Routing & Hours', icon: SlidersHorizontal },
];

interface SavedSnapshot {
  welcomeMessage: string;
  autoFollowUp: boolean;
  autoFollowUpDelayHours: number;
  autoFollowUpMessage: string;
  storyMentionEnabled: boolean;
  storyMentionMessage: string;
  autoReplyEnabled: boolean;
  humanHandoffAlerts: boolean;
  timezone: string;
  workingHoursStart: string;
  workingHoursEnd: string;
  oooMessage: string;
}

const DEFAULT_SNAPSHOT: SavedSnapshot = {
  welcomeMessage: '',
  autoFollowUp: false,
  autoFollowUpDelayHours: 24,
  autoFollowUpMessage: '',
  storyMentionEnabled: false,
  storyMentionMessage: '',
  autoReplyEnabled: true,
  humanHandoffAlerts: true,
  timezone: 'UTC',
  workingHoursStart: '09:00',
  workingHoursEnd: '18:00',
  oooMessage: '',
};

const normalizeTab = (param: string | null): TabId => {
  if (param === 'advanced') return 'routing';
  if (TABS.some((t) => t.id === param)) return param as TabId;
  return 'comment';
};

const Automation: React.FC = () => {
  const navigate = useNavigate();
  // The tab lives in the URL so a refresh or a shared link opens the same tab.
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab: TabId = normalizeTab(searchParams.get('tab'));
  const setActiveTab = (id: TabId) => setSearchParams(id === 'comment' ? {} : { tab: id }, { replace: true });
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [isConnected, setIsConnected] = useState<boolean>(true);

  const [autoFollowUp, setAutoFollowUp] = useState(false);
  const [autoFollowUpDelayHours, setAutoFollowUpDelayHours] = useState(24);
  const [autoFollowUpMessage, setAutoFollowUpMessage] = useState('');
  const [storyMentionEnabled, setStoryMentionEnabled] = useState(false);
  const [storyMentionMessage, setStoryMentionMessage] = useState('');
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [humanHandoffAlerts, setHumanHandoffAlerts] = useState(true);
  const [timezone, setTimezone] = useState('UTC');
  const [workingHoursStart, setWorkingHoursStart] = useState('09:00');
  const [workingHoursEnd, setWorkingHoursEnd] = useState('18:00');
  const [oooMessage, setOooMessage] = useState('');

  const [saved, setSaved] = useState<SavedSnapshot>(DEFAULT_SNAPSHOT);
  const [isLoading, setIsLoading] = useState(true);
  // Saving after a failed load would overwrite the real settings with these defaults.
  const [loadFailed, setLoadFailed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    void fetchSettings();
  }, []);

  const showToast = (title: string, type: 'success' | 'error' = 'success') => {
    if (type === 'success') toast.success(title);
    else toast.error(title);
  };

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      setLoadFailed(false);
      const res = await api.get('/Instagram/Settings');
      if (!res.data.Success) throw new Error('Unexpected response');
      const d = res.data.Data;
      const next: SavedSnapshot = {
        welcomeMessage: d?.welcome_message || '',
        autoFollowUp: d?.auto_follow_up_enabled || false,
        autoFollowUpDelayHours: d?.auto_follow_up_delay_hours ?? 24,
        autoFollowUpMessage: d?.auto_follow_up_message || '',
        storyMentionEnabled: d?.story_mention_enabled || false,
        storyMentionMessage: d?.story_mention_message || '',
        autoReplyEnabled: d?.auto_reply_enabled !== undefined ? Boolean(d.auto_reply_enabled) : true,
        humanHandoffAlerts: d?.human_handoff_alerts !== undefined ? Boolean(d.human_handoff_alerts) : true,
        timezone: d?.timezone || 'UTC',
        workingHoursStart: d?.working_hours_start || '09:00',
        workingHoursEnd: d?.working_hours_end || '18:00',
        oooMessage: d?.ooo_message || '',
      };

      setIsConnected(!!d?.isConnected);
      setWelcomeMessage(next.welcomeMessage);
      setAutoFollowUp(next.autoFollowUp);
      setAutoFollowUpDelayHours(next.autoFollowUpDelayHours);
      setAutoFollowUpMessage(next.autoFollowUpMessage);
      setStoryMentionEnabled(next.storyMentionEnabled);
      setStoryMentionMessage(next.storyMentionMessage);
      setAutoReplyEnabled(next.autoReplyEnabled);
      setHumanHandoffAlerts(next.humanHandoffAlerts);
      setTimezone(next.timezone);
      setWorkingHoursStart(next.workingHoursStart);
      setWorkingHoursEnd(next.workingHoursEnd);
      setOooMessage(next.oooMessage);
      setSaved(next);
    } catch (error) {
      console.error('Error fetching settings:', error);
      setLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveWelcome = async () => {
    try {
      setIsSaving(true);
      const res = await api.post('/Instagram/Welcome', { message: welcomeMessage });
      if (res.data.Success) {
        setSaved((prev) => ({ ...prev, welcomeMessage }));
        showToast('Welcome message updated successfully!');
      }
    } catch {
      showToast('Failed to save welcome message.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAdvanced = async () => {
    try {
      setIsSaving(true);
      const res = await api.post('/Instagram/Settings', {
        auto_follow_up_enabled: autoFollowUp,
        auto_follow_up_delay_hours: autoFollowUpDelayHours,
        auto_follow_up_message: autoFollowUpMessage,
        story_mention_enabled: storyMentionEnabled,
        story_mention_message: storyMentionMessage,
        auto_reply_enabled: autoReplyEnabled,
        human_handoff_alerts: humanHandoffAlerts,
        timezone,
        working_hours_start: workingHoursStart,
        working_hours_end: workingHoursEnd,
        ooo_message: oooMessage,
      });
      if (res.data.Success) {
        setSaved((prev) => ({
          ...prev,
          autoFollowUp,
          autoFollowUpDelayHours,
          autoFollowUpMessage,
          storyMentionEnabled,
          storyMentionMessage,
          autoReplyEnabled,
          humanHandoffAlerts,
          timezone,
          workingHoursStart,
          workingHoursEnd,
          oooMessage,
        }));
        showToast('Automation settings updated successfully!');
      }
    } catch {
      showToast('Failed to save settings.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onTabKeyDown = (e: React.KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.id === activeTab);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActiveTab(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  };

  const settingsBlocked = isLoading || loadFailed;

  const isWelcomeDirty = welcomeMessage !== saved.welcomeMessage;
  const isEngagementDirty =
    autoFollowUp !== saved.autoFollowUp ||
    autoFollowUpDelayHours !== saved.autoFollowUpDelayHours ||
    autoFollowUpMessage !== saved.autoFollowUpMessage ||
    storyMentionEnabled !== saved.storyMentionEnabled ||
    storyMentionMessage !== saved.storyMentionMessage;
  const isRoutingDirty =
    autoReplyEnabled !== saved.autoReplyEnabled ||
    humanHandoffAlerts !== saved.humanHandoffAlerts ||
    timezone !== saved.timezone ||
    workingHoursStart !== saved.workingHoursStart ||
    workingHoursEnd !== saved.workingHoursEnd ||
    oooMessage !== saved.oooMessage;

  return (
    <div className="page">
      <div className="page-head mb-4 flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Automation</h1>
          <p className="page-sub">
            Configure comment triggers, greetings, follow-ups, and automated routing across your Instagram account.
          </p>
        </div>

        <div className="page-actions">
          {!isLoading && !loadFailed && (
            <>
              <span className={`chip chip-dot ${isConnected ? 'chip-go' : 'chip-stop'}`}>
                {isConnected ? 'Instagram connected' : 'Not connected'}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('routing')}
                className={`chip chip-dot transition-colors hover:border-hairline-strong ${
                  autoReplyEnabled ? 'chip-go' : 'chip-warn'
                }`}
              >
                {autoReplyEnabled ? 'Auto-reply active' : 'Auto-reply paused'}
              </button>
            </>
          )}
          {activeTab === 'comment' && (
            <Link to="/automation/triggers/new" className="btn btn-primary">
              <Plus size={16} /> New Comment Trigger
            </Link>
          )}
        </div>
      </div>

      <div className="tabs mb-5" role="tablist" aria-label="Automation workflows" onKeyDown={onTabKeyDown}>
        {TABS.map(({ id, label, icon: Icon }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              id={`automation-tab-${id}`}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              role="tab"
              aria-selected={isSelected}
              aria-controls={`automation-panel-${id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div id={`automation-panel-${activeTab}`} role="tabpanel" aria-labelledby={`automation-tab-${activeTab}`}>
        {!isLoading && !isConnected && (
          <div className="notice notice-warn mb-5 py-2.5 px-4">
            <div className="flex items-center gap-2.5">
              <AlertCircle size={17} className="shrink-0 text-signal-warn" />
              <p className="notice-body m-0">
                Instagram isn&apos;t connected yet — triggers and automated replies stay queued until you link your account.
              </p>
            </div>
            <button onClick={() => navigate('/meta-integration')} className="btn btn-primary btn-sm shrink-0">
              <Link2 size={14} /> Connect Instagram
            </button>
          </div>
        )}

        {loadFailed && activeTab !== 'comment' && (
          <div className="notice notice-stop mb-5" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="notice-title">Couldn&apos;t load your automation settings</p>
                <p className="notice-body">Saving is turned off until they load, so nothing gets overwritten.</p>
              </div>
            </div>
            <button type="button" onClick={fetchSettings} className="btn btn-sm">
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        )}

        {isLoading && activeTab !== 'comment' && (
          <div role="status" className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <span className="sr-only">Loading automation settings</span>
            {[0, 1].map((i) => (
              <div key={i} className="surface space-y-4 p-5" aria-hidden="true">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-28 w-full rounded-xl" />
              </div>
            ))}
          </div>
        )}

        {/* TAB 1: COMMENT TO DM */}
        {activeTab === 'comment' && (
          <CommentTriggers
            autoReplyEnabled={autoReplyEnabled}
            onOpenRouting={() => setActiveTab('routing')}
          />
        )}

        {/* TAB 2: WELCOME FLOW */}
        {activeTab === 'welcome' && !isLoading && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            <section className="surface overflow-hidden lg:col-span-7">
              <div className="surface-head">
                <div>
                  <h2>
                    <span className="icon-tile is-sm">
                      <Bot size={16} />
                    </span>
                    Welcome greeting
                  </h2>
                  <p>First automatic reply sent to new inbound DM conversations.</p>
                </div>
                <span className={`chip chip-dot ${welcomeMessage.trim() ? 'chip-go' : ''}`}>
                  {welcomeMessage.trim() ? 'Active' : 'Not set'}
                </span>
              </div>

              <div className="surface-body space-y-4">
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor="welcome-message" className="field-label m-0">
                      Greeting message
                    </label>
                    <span className="text-[11.5px] tabular-nums text-ink-faint">
                      {welcomeMessage.length} characters
                    </span>
                  </div>
                  <textarea
                    id="welcome-message"
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                    placeholder="Hi there! Thanks for reaching out. How can I help you today?"
                    rows={4}
                    className="field"
                  />
                </div>

                <div className="flex flex-col justify-between gap-3 border-t border-hairline pt-4 sm:flex-row sm:items-center">
                  <div>
                    <label htmlFor="typing-delay" className="text-[13.5px] font-medium text-ink">
                      Typing delay
                    </label>
                    <p className="text-[12.5px] text-ink-soft">
                      Wait briefly before sending so automated replies feel natural.
                    </p>
                  </div>
                  <select id="typing-delay" className="field sm:w-52">
                    <option>Instant (0s)</option>
                    <option>Natural (2-5s)</option>
                    <option>Deliberate (5-10s)</option>
                  </select>
                </div>
              </div>

              <div className="surface-foot">
                <span className="text-[12.5px] text-ink-soft" role="status" aria-live="polite">
                  {isWelcomeDirty ? (
                    <span className="chip chip-dot chip-warn">Unsaved changes</span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-signal-go" /> Saved
                    </span>
                  )}
                </span>
                <button
                  onClick={handleSaveWelcome}
                  disabled={isSaving || settingsBlocked}
                  aria-busy={isSaving || undefined}
                  className="btn btn-primary"
                >
                  {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Save welcome flow
                </button>
              </div>
            </section>

            <section className="surface flex flex-col overflow-hidden lg:col-span-5">
              <div className="surface-head">
                <h2 className="text-[15px]">Instagram DM preview</h2>
                <span className="chip">Live mock</span>
              </div>

              <div className="chat-thread flex min-h-[270px] flex-grow flex-col justify-between gap-4 bg-porcelain/45 p-5">
                <div className="space-y-4">
                  <div className="flex w-full flex-col items-start">
                    <div className="max-w-[85%] rounded-[18px] rounded-bl-[6px] border border-hairline bg-surface px-4 py-2.5 text-[13.5px] text-ink shadow-xs">
                      Hey! I saw your post and had a quick question.
                    </div>
                    <span className="ml-1 mt-1 text-[11.5px] text-ink-faint">Customer · 12:01 PM</span>
                  </div>

                  <div className="flex w-full flex-col items-end">
                    <div className="max-w-[85%] whitespace-pre-wrap rounded-[18px] rounded-br-[6px] border border-[#FDE351]/25 bg-[#0A0A0A] px-4 py-2.5 text-[13.5px] text-[#F5F2EA] shadow-sm dark:border-[#FDE351]/35 dark:bg-[#1D1B14]">
                      {welcomeMessage || 'Your welcome message will render right here.'}
                    </div>
                    <span className="mr-1 mt-1 text-[11.5px] text-ink-faint">Flazly Assistant · 12:01 PM</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: FOLLOW-UPS & STORIES */}
        {activeTab === 'engagement' && !isLoading && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
              <section className="surface flex flex-col overflow-hidden">
                <div className="surface-head">
                  <div>
                    <h2>
                      <span className="icon-tile is-sm">
                        <Repeat size={16} />
                      </span>
                      Follow-up drip
                    </h2>
                    <p>Nudge leads automatically when a conversation goes quiet.</p>
                  </div>
                  <span className={`chip chip-dot ${autoFollowUp ? 'chip-go' : ''}`}>
                    {autoFollowUp ? 'On' : 'Off'}
                  </span>
                </div>

                <div className="surface-body flex-1 space-y-4">
                  <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-hairline bg-porcelain/50 px-3.5 py-2.5">
                    <span>
                      <span className="block text-[13.5px] font-medium text-ink">Send follow-ups</span>
                      <span className="block text-[12px] text-ink-soft">Automatically message quiet threads once</span>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      className="switch"
                      checked={autoFollowUp}
                      onChange={(e) => setAutoFollowUp(e.target.checked)}
                    />
                  </label>

                  <div className={`space-y-3.5 transition-opacity ${autoFollowUp ? '' : 'opacity-55'}`}>
                    <div>
                      <label htmlFor="drip-delay" className="field-label">Wait before following up</label>
                      <select
                        id="drip-delay"
                        disabled={!autoFollowUp}
                        value={autoFollowUpDelayHours}
                        onChange={(e) => setAutoFollowUpDelayHours(Number(e.target.value))}
                        className="field"
                      >
                        <option value={1}>1 hour</option>
                        <option value={24}>24 hours (recommended)</option>
                        <option value={48}>48 hours</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="drip-message" className="field-label">Follow-up message</label>
                      <textarea
                        id="drip-message"
                        disabled={!autoFollowUp}
                        value={autoFollowUpMessage}
                        onChange={(e) => setAutoFollowUpMessage(e.target.value)}
                        placeholder="Just checking in — still happy to share details or pricing!"
                        className="field min-h-[78px]"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="surface flex flex-col overflow-hidden">
                <div className="surface-head">
                  <div>
                    <h2>
                      <span className="icon-tile is-sm">
                        <Heart size={16} />
                      </span>
                      Story mentions
                    </h2>
                    <p>Send a warm DM automatically when someone tags you in a story.</p>
                  </div>
                  <span className={`chip chip-dot ${storyMentionEnabled ? 'chip-go' : ''}`}>
                    {storyMentionEnabled ? 'On' : 'Off'}
                  </span>
                </div>

                <div className="surface-body flex-1 space-y-4">
                  <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-hairline bg-porcelain/50 px-3.5 py-2.5">
                    <span>
                      <span className="block text-[13.5px] font-medium text-ink">Reply to story mentions</span>
                      <span className="block text-[12px] text-ink-soft">Fires whenever a public account tags you</span>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      className="switch"
                      checked={storyMentionEnabled}
                      onChange={(e) => setStoryMentionEnabled(e.target.checked)}
                    />
                  </label>

                  <div className={`transition-opacity ${storyMentionEnabled ? '' : 'opacity-55'}`}>
                    <label htmlFor="mention-message" className="field-label">Reply message</label>
                    <textarea
                      id="mention-message"
                      disabled={!storyMentionEnabled}
                      value={storyMentionMessage}
                      onChange={(e) => setStoryMentionMessage(e.target.value)}
                      placeholder="Thanks for the mention! Appreciate you sharing."
                      className="field min-h-[126px]"
                      rows={5}
                    />
                  </div>
                </div>
              </section>
            </div>

            <div className="surface flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <span className="text-[13px] text-ink-soft" role="status" aria-live="polite">
                {isEngagementDirty ? (
                  <span className="chip chip-dot chip-warn">Unsaved changes</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-signal-go" /> Engagement rules saved
                  </span>
                )}
              </span>
              <button
                onClick={handleSaveAdvanced}
                disabled={isSaving || settingsBlocked}
                aria-busy={isSaving || undefined}
                className="btn btn-primary"
              >
                {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                Save engagement rules
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: ROUTING & HOURS */}
        {activeTab === 'routing' && !isLoading && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
              <section className="surface flex flex-col overflow-hidden">
                <div className="surface-head">
                  <div>
                    <h2>
                      <span className="icon-tile is-sm">
                        <Bot size={16} />
                      </span>
                      AI routing
                    </h2>
                    <p>Global automation switches and human hand-off alerts.</p>
                  </div>
                  <span className={`chip chip-dot ${autoReplyEnabled ? 'chip-go' : 'chip-warn'}`}>
                    {autoReplyEnabled ? 'Running' : 'Paused'}
                  </span>
                </div>

                <div className="divide-y divide-hairline px-5">
                  <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
                    <span>
                      <span className="block text-[14px] font-medium text-ink">Automatic replies</span>
                      <span className="mt-0.5 block text-[13px] text-ink-soft">
                        Turn off to pause every automated reply, including AI answers and comment triggers.
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      className="switch"
                      checked={autoReplyEnabled}
                      onChange={(e) => setAutoReplyEnabled(e.target.checked)}
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
                    <span>
                      <span className="block text-[14px] font-medium text-ink">Escalation alerts</span>
                      <span className="mt-0.5 block text-[13px] text-ink-soft">
                        Highlight conversations in your dashboard when the AI hands off to a person.
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      className="switch"
                      checked={humanHandoffAlerts}
                      onChange={(e) => setHumanHandoffAlerts(e.target.checked)}
                    />
                  </label>
                </div>

                {!autoReplyEnabled && (
                  <div className="mt-auto border-t border-hairline bg-signal-warn-tint/50 px-5 py-3 text-[12.5px] text-signal-warn">
                    Automated DMs and comment replies are paused globally until Automatic replies is switched back on.
                  </div>
                )}
              </section>

              <section className="surface flex flex-col overflow-hidden">
                <div className="surface-head">
                  <div>
                    <h2>
                      <span className="icon-tile is-sm">
                        <Moon size={16} />
                      </span>
                      Away hours
                    </h2>
                    <p>Schedule and message used outside your business hours.</p>
                  </div>
                  <span className="chip tabular text-[12px]">
                    {workingHoursStart}–{workingHoursEnd}
                  </span>
                </div>

                <div className="surface-body flex-1 space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="hours-start" className="field-label">Opens</label>
                      <input
                        id="hours-start"
                        type="time"
                        value={workingHoursStart}
                        onChange={(e) => setWorkingHoursStart(e.target.value)}
                        className="field"
                      />
                    </div>
                    <div>
                      <label htmlFor="hours-end" className="field-label">Closes</label>
                      <input
                        id="hours-end"
                        type="time"
                        value={workingHoursEnd}
                        onChange={(e) => setWorkingHoursEnd(e.target.value)}
                        className="field"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="hours-tz" className="field-label">Time zone</label>
                    <select
                      id="hours-tz"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="field"
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time (US)</option>
                      <option value="America/Los_Angeles">Pacific Time (US)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ooo-message" className="field-label">Away message</label>
                    <textarea
                      id="ooo-message"
                      value={oooMessage}
                      onChange={(e) => setOooMessage(e.target.value)}
                      placeholder="We are currently closed and will reply as soon as we open!"
                      className="field min-h-[72px]"
                      rows={2}
                    />
                  </div>
                </div>
              </section>
            </div>

            <div className="surface flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <span className="text-[13px] text-ink-soft" role="status" aria-live="polite">
                {isRoutingDirty ? (
                  <span className="chip chip-dot chip-warn">Unsaved changes</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-signal-go" /> Routing &amp; hours saved
                  </span>
                )}
              </span>
              <button
                onClick={handleSaveAdvanced}
                disabled={isSaving || settingsBlocked}
                aria-busy={isSaving || undefined}
                className="btn btn-primary"
              >
                {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                Save routing &amp; hours
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Automation;
