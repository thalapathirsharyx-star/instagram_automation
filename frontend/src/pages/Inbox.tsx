import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  getLeadsPaginated,
  getMessagesPaginated,
  sendMessage,
  claimConversation,
  releaseConversation,
} from '../api/crm.api';
import type { Lead, Message, ConversationHandoffResult, PaginationMeta } from '../models/crm.models';
import { isRequestCanceled } from '../lib/axios';
import { Link, useLocation } from 'react-router-dom';
import { Send, Loader2, Search, SearchX, Inbox as InboxIcon, MessageCircle, MessagesSquare, ArrowLeft, Sparkles, Copy, UserCheck, Bot } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { LeadStatusChip } from '../components/LeadStatusChip';
import { RetryNotice } from '../components/RetryNotice';
import { ThreadListSkeleton, ChatSkeleton } from '../components/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import PressMenu from '../components/PressMenu';
import { getSocketUrl } from '../lib/socket';
import { io } from 'socket.io-client';

/** Pulls the API's error message off an axios failure without resorting to `any`. */
const extractApiMessage = (err: unknown, fallback: string): string => {
  const message = (err as { response?: { data?: { Message?: string } } })?.response?.data?.Message;
  return message || fallback;
};

const formatTime = (value: string) => {
  const d = new Date(value);
  return isNaN(d.getTime()) ? 'Just now' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

/** Thread-list timestamp: clock time today, short date before that. */
const formatListTime = (value: string) => {
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

// There is no read/unread state on a lead, so the list filters on what the data
// does carry: escalations waiting on a person, and threads the assistant holds.
type ThreadFilter = 'all' | 'needs_you' | 'assistant';
const THREAD_FILTERS: Record<ThreadFilter, { label: string; test: (lead: Lead) => boolean }> = {
  all: { label: 'All', test: () => true },
  needs_you: { label: 'Needs you', test: (lead) => lead.lead_status === 'Needs_Human' },
  assistant: { label: 'Assistant', test: (lead) => !lead.human_agent_active },
};

const LEADS_PAGE_SIZE = 25;
const MESSAGES_PAGE_SIZE = 50;

const Inbox: React.FC = () => {
  const { toast } = useToast();
  const { token } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsPagination, setLeadsPagination] = useState<PaginationMeta>({
    page: 1,
    limit: LEADS_PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [filterCounts, setFilterCounts] = useState<Record<ThreadFilter, number>>({
    all: 0,
    needs_you: 0,
    assistant: 0,
  });
  // The first fetch shows skeletons; later refreshes update in place.
  const [isLoadingLeads, setIsLoadingLeads] = useState(true);
  const [isLoadingMoreLeads, setIsLoadingMoreLeads] = useState(false);
  const [leadsError, setLeadsError] = useState<string | null>(null);

  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isLoadingOlderMessages, setIsLoadingOlderMessages] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [messagesPagination, setMessagesPagination] = useState<PaginationMeta>({
    page: 1,
    limit: MESSAGES_PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // "Reconnecting" only after a live connection has dropped, not on first load.
  const [hasConnected, setHasConnected] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTogglingMode, setIsTogglingMode] = useState(false);
  const [outsideWindow, setOutsideWindow] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [threadQuery, setThreadQuery] = useState('');
  const debouncedThreadQuery = useDebouncedValue(threadQuery, 300);
  const [threadFilter, setThreadFilter] = useState<ThreadFilter>('all');
  // Phones have room for one pane: the list, or the thread the person opened.
  const [showThreadOnMobile, setShowThreadOnMobile] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const chatHistoryRef = useRef<HTMLDivElement>(null);
  const lastSocketRefreshRef = useRef<number>(0);

  // A link from elsewhere (the dashboard's attention list) can name the
  // conversation to open; otherwise the newest one is shown.
  const location = useLocation();
  const requestedLeadId = useRef<string | undefined>((location.state as { leadId?: string } | null)?.leadId);

  const selectedLeadRef = useRef<Lead | null>(null);
  useEffect(() => {
    selectedLeadRef.current = selectedLead;
  }, [selectedLead]);

  const handleSelectLead = useCallback(async (lead: Lead, pageNum = 1, appendOlder = false) => {
    if (!lead) return;
    selectedLeadRef.current = lead;
    if (!appendOlder) {
      setSelectedLead(lead);
      setMessagesError(null);
      setIsLoadingMessages(true);
    } else {
      setIsLoadingOlderMessages(true);
    }
    try {
      const res = await getMessagesPaginated(lead.id, { page: pageNum, limit: MESSAGES_PAGE_SIZE });
      const fetched = res?.Data || [];
      if (appendOlder) {
        const container = chatHistoryRef.current;
        const prevScrollHeight = container?.scrollHeight ?? 0;
        setMessages((prev) => {
          const seen = new Set(prev.map((m) => m.id));
          return [...fetched.filter((m) => !seen.has(m.id)), ...prev];
        });
        window.requestAnimationFrame(() => {
          if (container) {
            container.scrollTop = container.scrollHeight - prevScrollHeight;
          }
        });
      } else {
        setMessages(fetched);
        setTimeout(() => {
          if (chatHistoryRef.current) chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
        }, 80);
      }
      if (res?.Pagination) {
        setMessagesPagination(res.Pagination);
      }
    } catch (error) {
      if (!isRequestCanceled(error)) {
        console.error('Error fetching messages:', error);
        setMessagesError('Unable to load conversation messages.');
        if (!appendOlder) setMessages([]);
      }
    } finally {
      setIsLoadingMessages(false);
      setIsLoadingOlderMessages(false);
    }
  }, []);

  const fetchLeads = useCallback(
    async (pageNum = 1, append = false, showSkeleton = false, signal?: AbortSignal) => {
      try {
        if (append) setIsLoadingMoreLeads(true);
        else if (showSkeleton) setIsLoadingLeads(true);
        setLeadsError(null);

        const res = await getLeadsPaginated(
          {
            page: pageNum,
            limit: LEADS_PAGE_SIZE,
            search: debouncedThreadQuery,
            filter: threadFilter,
            sortBy: 'last_message_time',
            sortOrder: 'DESC',
          },
          signal,
        );
        const data = res?.Data || [];
        setLeads((prev) => {
          if (!append) return data;
          const seen = new Set(prev.map((l) => l.id));
          return [...prev, ...data.filter((l) => !seen.has(l.id))];
        });
        if (res?.Pagination) setLeadsPagination(res.Pagination);
        if (res?.Counts) {
          setFilterCounts({
            all: res.Counts.all ?? 0,
            needs_you: res.Counts.needs_you ?? 0,
            assistant: res.Counts.assistant ?? 0,
          });
        }
        if (!append && data.length > 0 && !selectedLeadRef.current) {
          const requested = data.find((l: Lead) => l.id === requestedLeadId.current);
          requestedLeadId.current = undefined;
          void handleSelectLead(requested || data[0], 1, false);
        }
      } catch (error) {
        if (!isRequestCanceled(error)) {
          console.error('Error fetching leads:', error);
          setLeadsError('Unable to load conversations. Check your connection and retry.');
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoadingLeads(false);
          setIsLoadingMoreLeads(false);
        }
      }
    },
    [debouncedThreadQuery, threadFilter, handleSelectLead],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchLeads(1, false, true, controller.signal);
    return () => controller.abort();
  }, [fetchLeads]);

  useEffect(() => {
    if (!token) {
      setIsConnected(false);
      return;
    }

    const socket = io(getSocketUrl(), {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      path: '/socket.io',
      auth: { token },
    });

    socket.on('connect', () => {
      setIsConnected(true);
      setHasConnected(true);
    });

    socket.on('connect_error', (err) => {
      console.error('WebSocket connection error:', err.message);
      setIsConnected(false);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('new_message', (data: any) => {
      const currentLead = selectedLeadRef.current;
      const targetLeadId = data.lead_id || data.lead?.id;
      const targetHandle = data.instagram_handle || data.lead?.instagram_handle;

      if (currentLead && (currentLead.id === targetLeadId || currentLead.instagram_handle === targetHandle)) {
        setMessages((prev) => {
          if (data.id && prev.find((m) => m.id === data.id)) return prev;
          return [...prev, data];
        });
        setTimeout(() => {
          if (chatHistoryRef.current) chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
        }, 100);
      }

      // Update matching thread timestamp in place and throttle server list refreshes cleanly.
      if (targetLeadId) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === targetLeadId
              ? { ...l, last_message_time: new Date().toISOString(), ...(data.lead || {}) }
              : l,
          ),
        );
      }
      const now = Date.now();
      if (now - lastSocketRefreshRef.current >= 3000) {
        lastSocketRefreshRef.current = now;
        void fetchLeads(1, false, false);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [token, fetchLeads]);

  const isManualMode = !!selectedLead?.human_agent_active;

  /**
   * Claims or releases the conversation on the server. Claiming suppresses the automation
   * engine for this thread and attributes outbound messages to this agent.
   */
  const handleToggleManualMode = async () => {
    if (!selectedLead || isTogglingMode) return;
    setIsTogglingMode(true);
    try {
      if (isManualMode) {
        const res = await releaseConversation(selectedLead.id);
        if (res.Success || res.Data) {
          applyLeadUpdate({ ...selectedLead, human_agent_active: false, assigned_agent_id: null });
          setOutsideWindow(false);
          toast.success('Handed back to the assistant.');
        } else {
          toast.error(res.Message || 'Could not hand the conversation back.');
        }
      } else {
        const res = await claimConversation(selectedLead.id);
        const data = (res.Data as ConversationHandoffResult | undefined);
        if (res.Success || data) {
          applyLeadUpdate({
            ...selectedLead,
            human_agent_active: true,
            assigned_agent_id: data?.assigned_agent_id ?? null,
            lead_status: 'Handoff'
          });
          setOutsideWindow(!!data?.outside_standard_window);
          toast.success('You have this conversation. The assistant will not reply.');
        } else {
          toast.error(res.Message || 'Could not take over the conversation.');
        }
      }
    } catch (err) {
      toast.error(extractApiMessage(err, 'Could not change who is handling this conversation.'));
    } finally {
      setIsTogglingMode(false);
    }
  };

  const applyLeadUpdate = (updated: Lead) => {
    setSelectedLead(updated);
    setLeads(prev => prev.map(l => (l.id === updated.id ? updated : l)));
  };

  const handleSendMessage = async () => {
    if (!selectedLead || !messageText.trim()) return;
    const textToSend = messageText.trim();
    const tempId = `temp_${Date.now()}`;
    const optimisticMessage: Message = {
      id: tempId,
      lead_id: selectedLead.id,
      message_text: textToSend,
      direction: 'Outbound',
      action_taken: 'HUMAN_AGENT_REPLY',
      created_on: new Date().toISOString(),
    };

    // Instant optimistic update
    setMessageText('');
    setMessages(prev => [...prev, optimisticMessage]);
    setTimeout(() => {
      if (chatHistoryRef.current) chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }, 50);

    try {
      const res = await sendMessage(selectedLead.id, textToSend);
      if (res?.Data) {
        setMessages(prev => prev.map(m => (m.id === tempId ? res.Data : m)));
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Rollback optimistic message and restore text so the user doesn't lose it
      setMessages(prev => prev.filter(m => m.id !== tempId));
      setMessageText(textToSend);
      toast.error(extractApiMessage(error, 'Instagram did not accept the message.'));
    }
  };

  const visibleLeads = leads;

  return (
    // Fills the viewport under the 56px header, minus the content padding (16px a side on phones, 24px above 860px).
    <div className="page-fill flex h-[calc(100dvh-88px)] flex-col min-[861px]:h-[calc(100dvh-104px)]">
      <div className="surface flex min-h-0 flex-grow overflow-hidden">
        {/* Thread list. The page heading lives here, above the list it names. */}
        <div className={`${showThreadOnMobile ? 'hidden md:flex' : 'flex'} w-full shrink-0 flex-col border-hairline bg-porcelain md:w-[300px] md:border-r lg:w-[320px]`}>
          <div className="shrink-0 space-y-2.5 border-b border-hairline px-3 pb-3 pt-3.5">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h1 className="text-[18px] font-semibold tracking-[-0.014em] text-ink">Inbox</h1>
              <span
                className={isConnected ? 'chip chip-dot chip-go' : 'chip chip-dot chip-warn is-pulsing'}
                role="status"
              >
                {isConnected ? 'Live' : hasConnected ? 'Reconnecting' : 'Connecting'}
              </span>
            </div>

            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                type="search"
                value={threadQuery}
                onChange={(e) => setThreadQuery(e.target.value)}
                placeholder="Search name or handle"
                className="field py-[7px] pl-8 text-[14px]"
                aria-label="Search conversations"
              />
            </div>

            <div className="segmented" role="group" aria-label="Filter conversations">
              {(Object.keys(THREAD_FILTERS) as ThreadFilter[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={threadFilter === key}
                  onClick={() => setThreadFilter(key)}
                >
                  {THREAD_FILTERS[key].label}
                  <span className="count">{filterCounts[key]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="premium-scroll flex-grow overflow-y-auto">
            {isLoadingLeads ? (
              <ThreadListSkeleton />
            ) : leadsError ? (
              <div className="p-3">
                <RetryNotice
                  title="Could not load inbox"
                  message={leadsError}
                  isRetrying={isLoadingLeads}
                  onRetry={() => void fetchLeads(1, false, true)}
                />
              </div>
            ) : visibleLeads.length === 0 ? (
              filterCounts.all === 0 && !debouncedThreadQuery && threadFilter === 'all' ? (
                <div className="empty px-6 py-12">
                  <span className="empty-mark"><InboxIcon /></span>
                  <p className="empty-title">No conversations yet</p>
                  <p className="empty-body">Threads appear the moment someone messages your Instagram account.</p>
                  <Link to="/meta-integration" className="btn btn-sm">Check Instagram connection</Link>
                </div>
              ) : (
                <div className="empty px-6 py-12">
                  <span className="empty-mark"><SearchX /></span>
                  <p className="empty-title">Nothing matches</p>
                  <p className="empty-body">No conversation fits this search and filter.</p>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => { setThreadQuery(''); setThreadFilter('all'); }}
                  >
                    Clear filters
                  </button>
                </div>
              )
            ) : (
              <>
                {visibleLeads.map((lead) => {
                  const isSelected = selectedLead?.id === lead.id;
                  const railClass = lead.human_agent_active ? 'rail-human' : 'rail-machine';
                  return (
                    <button
                      key={lead.id}
                      onClick={() => {
                        void handleSelectLead(lead, 1, false);
                        setShowThreadOnMobile(true);
                      }}
                      aria-current={isSelected}
                      className={`flex w-full items-center gap-2.5 border-b border-hairline px-3 py-2.5 text-left transition-colors ${railClass} ${
                        isSelected ? 'bg-surface' : 'hover:bg-porcelain-deep'
                      }`}
                    >
                      {lead.profile_pic_url ? (
                        <img
                          src={lead.profile_pic_url}
                          alt={lead.customer_name}
                          className="h-8 w-8 shrink-0 rounded-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = 'none';
                            const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                            if (fallback) fallback.style.display = 'inline-flex';
                          }}
                        />
                      ) : null}
                      <span
                        className="avatar-initial"
                        style={{
                          width: 32,
                          height: 32,
                          fontSize: 13,
                          display: lead.profile_pic_url ? 'none' : 'inline-flex',
                        }}
                      >
                        {lead.customer_name?.[0] || 'U'}
                      </span>
                      <span className="min-w-0 flex-grow">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className={`truncate text-[14px] text-ink ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                            {lead.customer_name}
                          </span>
                          <span className="shrink-0 text-[12px] tabular-nums text-ink-faint">
                            {formatListTime(lead.last_message_time)}
                          </span>
                        </span>
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-[13px] text-ink-soft">@{lead.instagram_username || lead.instagram_handle}</span>
                          {lead.lead_status === 'Needs_Human' && (
                            <span className="chip chip-dot chip-stop shrink-0 px-1.5 py-0 text-[12px]">Needs you</span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
                {leadsPagination.hasNextPage && (
                  <div className="p-2.5">
                    <button
                      type="button"
                      onClick={() => void fetchLeads(leadsPagination.page + 1, true, false)}
                      disabled={isLoadingMoreLeads}
                      className="btn btn-sm btn-block"
                    >
                      {isLoadingMoreLeads ? <Loader2 size={13} className="animate-spin" /> : null}
                      {isLoadingMoreLeads ? 'Loading…' : `Load older conversations (${visibleLeads.length} of ${leadsPagination.total})`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Conversation */}
        <div className={`${showThreadOnMobile ? 'flex' : 'hidden md:flex'} min-w-0 flex-grow flex-col`}>
          {selectedLead ? (
            <>
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-hairline px-5 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowThreadOnMobile(false)}
                    className="btn btn-ghost btn-icon btn-sm -ml-2 md:hidden"
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  {selectedLead.profile_pic_url ? (
                    <img
                      src={selectedLead.profile_pic_url}
                      alt={selectedLead.customer_name}
                      className="h-9 w-9 shrink-0 rounded-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                        const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'inline-flex';
                      }}
                    />
                  ) : null}
                  <span
                    className="avatar-initial"
                    style={{ display: selectedLead.profile_pic_url ? 'none' : 'inline-flex' }}
                  >
                    {selectedLead.customer_name?.[0] || 'U'}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="title-display truncate font-display text-[17px] font-semibold leading-tight text-ink">
                        {selectedLead.customer_name}
                      </h2>
                      <LeadStatusChip status={selectedLead.lead_status} />
                    </div>
                    <p className="truncate text-[13px] text-ink-soft">@{selectedLead.instagram_username || selectedLead.instagram_handle}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className={`${isManualMode ? 'chip chip-dot chip-ink' : 'chip chip-dot chip-accent'} hidden sm:inline-flex`}>
                    {isManualMode ? 'You are replying' : 'Assistant is replying'}
                  </span>
                  <button
                    onClick={handleToggleManualMode}
                    disabled={isTogglingMode}
                    className={isManualMode ? 'btn' : 'btn btn-primary'}
                  >
                    {isTogglingMode && <Loader2 size={14} className="animate-spin" />}
                    {isManualMode ? 'Hand back to assistant' : 'Take over'}
                  </button>
                </div>
              </div>

              {isManualMode && outsideWindow && (
                <div className="shrink-0 border-b border-hairline bg-signal-warn-tint px-5 py-2 text-[13px] text-signal-warn">
                  The 24-hour reply window has closed. Your message will be sent with the human agent tag.
                </div>
              )}

              {/* Message history. Each message carries a rail in its actor's
                  colour, so who said what is legible without reading labels. */}
              <div
                className="chat-thread premium-scroll flex flex-grow flex-col gap-4 overflow-y-auto px-5 py-6 sm:px-8"
                ref={chatHistoryRef}
              >
                {messagesError && (
                  <RetryNotice
                    title="Could not load messages"
                    message={messagesError}
                    isRetrying={isLoadingMessages}
                    onRetry={() => selectedLead && void handleSelectLead(selectedLead, 1, false)}
                  />
                )}
                {!isLoadingMessages && messagesPagination.hasNextPage && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      disabled={isLoadingOlderMessages}
                      onClick={() => selectedLead && void handleSelectLead(selectedLead, messagesPagination.page + 1, true)}
                      className="btn btn-sm"
                    >
                      {isLoadingOlderMessages ? <Loader2 size={13} className="animate-spin" /> : null}
                      {isLoadingOlderMessages ? 'Loading older messages…' : 'Load older messages'}
                    </button>
                  </div>
                )}
                {isLoadingMessages && <ChatSkeleton />}
                {!isLoadingMessages && !messagesError && messages.length === 0 && (
                  <div className="empty my-auto py-10">
                    <span className="empty-mark"><MessageCircle /></span>
                    <p className="empty-title">No messages yet</p>
                    <p className="empty-body">New messages in this thread land here as they arrive.</p>
                  </div>
                )}

                {!isLoadingMessages && messages.map((msg) => {
                  const isOutbound = msg.direction === 'Outbound';
                  // Outbound traffic is the assistant unless a person has the
                  // thread, in which case it is the person on your team.
                  const fromHuman = isOutbound && isManualMode;
                  const author = !isOutbound
                    ? (selectedLead?.customer_name || selectedLead?.instagram_handle || 'Customer')
                    : fromHuman ? 'You' : 'Assistant';
                  // Comments the webhook relays into the thread arrive with this prefix.
                  const COMMENT_PREFIX = '[COMMENT ON REEL/POST]';
                  const isComment = !isOutbound && !!msg.message_text?.startsWith(COMMENT_PREFIX);
                  const text = isComment ? msg.message_text.slice(COMMENT_PREFIX.length).trim() : msg.message_text;
                  const kind = !isOutbound ? 'is-in' : fromHuman ? 'is-human' : 'is-ai';

                  return (
                    <div
                      key={msg.id}
                      className={`flex max-w-[78%] flex-col gap-1.5 ${isOutbound ? 'self-end items-end' : 'self-start'}`}
                    >
                      <div className={`flex items-center gap-2 text-[12.5px] ${isOutbound ? 'flex-row-reverse' : ''}`}>
                        <span className={`chat-author ${kind}`}>
                          {kind === 'is-ai' && <Sparkles size={12} aria-hidden="true" />}
                          {author}
                        </span>
                        <span className="text-[12px] font-medium text-ink-faint">{formatTime(msg.created_on)}</span>
                      </div>

                      <PressMenu
                        label={`Message from ${author}`}
                        align={isOutbound ? 'end' : 'start'}
                        items={[
                          {
                            label: 'Copy message',
                            icon: <Copy />,
                            onSelect: () => {
                              navigator.clipboard?.writeText(text || '');
                              toast.success('Message copied.');
                            },
                          },
                          {
                            label: isManualMode ? 'Hand back to AI' : 'Take over chat',
                            icon: isManualMode ? <Bot /> : <UserCheck />,
                            onSelect: () => {
                              void handleToggleManualMode();
                            },
                          },
                        ]}
                      >
                        <div className={`chat-bubble ${kind}`}>
                          {isComment && (
                            <span className="chat-comment-tag">
                              <MessageCircle size={12} aria-hidden="true" /> Comment on a reel or post
                            </span>
                          )}
                          {text?.startsWith('[IMAGE]') ? (
                            <img
                              src={text.replace('[IMAGE] ', '')}
                              alt="Shared by the customer"
                              className="max-w-full rounded-[10px]"
                            />
                          ) : (
                            <p className="whitespace-pre-wrap">{text}</p>
                          )}
                        </div>
                      </PressMenu>

                      {msg.ai_notes && (
                        <div className="chat-note shadow-2xs">
                          <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#9A5B00] dark:text-[#FDE351]">
                            <Sparkles size={12} aria-hidden="true" />
                            {String(msg.action_taken || 'AI Summary').replace(/_/g, ' ')}
                          </p>
                          <p className="mt-1 text-[13.5px] font-medium leading-relaxed text-ink">
                            {msg.ai_notes}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Composer. Always visible so user can type or take over anytime. */}
              <div className="shrink-0 border-t border-hairline bg-surface p-3.5">
                {!isManualMode && (
                  <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-hairline bg-porcelain px-3.5 py-2 text-xs text-ink">
                    <span className="flex items-center gap-2 font-medium text-ink-soft">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#0A0A0A] text-[#FDE351] dark:bg-[#FDE351] dark:text-[#0A0A0A]">
                        <Sparkles size={11} />
                      </span>
                      <span>The assistant is currently replying automatically.</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleManualMode}
                      disabled={isTogglingMode}
                      className="btn btn-sm shrink-0"
                    >
                      {isTogglingMode && <Loader2 size={12} className="animate-spin" />}
                      Take over conversation
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={`Message ${selectedLead.customer_name || selectedLead.instagram_username || 'customer'}…`}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={async (e) => {
                      if (e.key === 'Enter' && messageText.trim()) {
                        if (!isManualMode) {
                          await handleToggleManualMode();
                        }
                        handleSendMessage();
                      }
                    }}
                    className="field rounded-xl py-2.5 px-3.5"
                    aria-label="Your reply"
                  />
                  <button
                    onClick={async () => {
                      if (!isManualMode) {
                        await handleToggleManualMode();
                      }
                      handleSendMessage();
                    }}
                    disabled={!messageText.trim() || isTogglingMode}
                    className="btn btn-primary btn-lg shrink-0"
                  >
                    <Send size={15} />
                    <span>Send</span>
                  </button>
                </div>
              </div>
            </>
          ) : isLoadingLeads ? (
            // While the list loads, the conversation pane loads too, not "pick one".
            <div className="chat-thread flex flex-grow flex-col px-5 py-6 sm:px-8">
              <ChatSkeleton />
            </div>
          ) : (
            <div className="empty flex-grow bg-porcelain">
              <span className="empty-mark"><MessagesSquare /></span>
              <p className="empty-title">Pick a conversation</p>
              <p className="empty-body">Choose a thread on the left to read it and step in if it needs you.</p>
              {filterCounts.needs_you > 0 && (
                <button type="button" className="btn btn-primary" onClick={() => setThreadFilter('needs_you')}>
                  Show the {filterCounts.needs_you} that need you
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inbox;
