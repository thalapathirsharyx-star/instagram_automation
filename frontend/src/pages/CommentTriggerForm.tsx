import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Link2,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  Send,
  Zap,
} from 'lucide-react';
import api from '../lib/axios';
import { getInstagramMedia } from '../api/crm.api';
import type { InstagramMediaItem } from '../models/crm.models';
import { useToast } from '../context/ToastContext';
import { Skeleton } from '../components/Skeleton';
import {
  ALL_POSTS,
  commentTriggerErrorText,
  formatTriggerPostLabel,
  fromApiCommentTrigger,
  MAX_KEYWORD,
  MAX_MESSAGE,
  MAX_PUBLIC_REPLY,
  parseTriggerKeywords,
  type CommentTrigger,
  type CommentTriggerRow,
} from '../lib/commentTriggers';

interface LocationState {
  trigger?: CommentTrigger;
  limit?: number | null;
  triggerCount?: number;
}

const CommentTriggerForm: React.FC = () => {
  const { triggerId } = useParams<{ triggerId?: string }>();
  const isEditMode = Boolean(triggerId);
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as LocationState | null) || null;
  const { toast } = useToast();

  const [isConnected, setIsConnected] = useState(true);
  const [limit, setLimit] = useState<number | null>(routeState?.limit ?? null);
  const [triggerCount, setTriggerCount] = useState<number>(routeState?.triggerCount ?? 0);
  const [loadedTrigger, setLoadedTrigger] = useState<CommentTrigger | null>(routeState?.trigger ?? null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'not-found' | 'error'>(
    routeState?.trigger || !isEditMode ? 'ready' : 'loading'
  );

  const [posts, setPosts] = useState<InstagramMediaItem[]>([]);
  const [postsCursor, setPostsCursor] = useState<string | null>(null);
  const [isLoadingMorePosts, setIsLoadingMorePosts] = useState(false);
  const [postsState, setPostsState] = useState<'loading' | 'ready' | 'error'>('loading');

  const [mediaId, setMediaId] = useState<string>(routeState?.trigger?.mediaId || ALL_POSTS);
  const [keyword, setKeyword] = useState<string>(routeState?.trigger?.keyword || '');
  const [message, setMessage] = useState<string>(routeState?.trigger?.replyMessage || '');
  const [publicReply, setPublicReply] = useState<string>(routeState?.trigger?.publicReply || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadContext = useCallback(async () => {
    try {
      const [settingsRes, triggersRes] = await Promise.all([
        api.get('/Instagram/Settings').catch(() => null),
        api.get('/Instagram/CommentTriggers'),
      ]);

      const connected = Boolean(settingsRes?.data?.Data?.isConnected);
      setIsConnected(connected);

      if (triggersRes?.data?.Success && Array.isArray(triggersRes.data.Data)) {
        const mapped = (triggersRes.data.Data as CommentTriggerRow[]).map(fromApiCommentTrigger);
        setTriggerCount(mapped.length);
        setLimit(typeof triggersRes.data.Limit === 'number' ? triggersRes.data.Limit : null);

        if (triggerId) {
          const match = mapped.find((item) => item.id === triggerId);
          if (!match) {
            setLoadState('not-found');
            return;
          }
          setLoadedTrigger(match);
          // Populate form values only when opening directly/refreshing without route state.
          if (!routeState?.trigger) {
            setMediaId(match.mediaId || ALL_POSTS);
            setKeyword(match.keyword);
            setMessage(match.replyMessage);
            setPublicReply(match.publicReply);
          }
        }
        setLoadState('ready');
      } else {
        setLoadState(routeState?.trigger ? 'ready' : 'error');
      }
    } catch {
      setLoadState(routeState?.trigger ? 'ready' : 'error');
    }
  }, [triggerId, routeState?.trigger]);

  const loadPosts = useCallback(async () => {
    setPostsState('loading');
    try {
      const res = await getInstagramMedia(25);
      setPosts(res?.Data?.data || []);
      const after = res?.Data?.paging?.cursors?.after && res?.Data?.paging?.next ? res.Data.paging.cursors.after : null;
      setPostsCursor(after);
      setPostsState('ready');
    } catch {
      setPostsState('error');
    }
  }, []);

  const loadMorePosts = async () => {
    if (!postsCursor || isLoadingMorePosts) return;
    setIsLoadingMorePosts(true);
    try {
      const res = await getInstagramMedia(25, postsCursor);
      const next = res?.Data?.data || [];
      setPosts((prev) => [...prev, ...next]);
      const after = res?.Data?.paging?.cursors?.after && res?.Data?.paging?.next ? res.Data.paging.cursors.after : null;
      setPostsCursor(after);
    } catch {
      toast.error('Could not load older posts.');
    } finally {
      setIsLoadingMorePosts(false);
    }
  };

  useEffect(() => {
    void loadContext();
  }, [loadContext]);

  useEffect(() => {
    if (isConnected) {
      void loadPosts();
    } else {
      setPostsState('ready');
    }
  }, [isConnected, loadPosts]);

  const keywords = parseTriggerKeywords(keyword);
  const keywordTooLong = keywords.some((k) => k.length > MAX_KEYWORD);
  const messageTooLong = message.trim().length > MAX_MESSAGE;
  const publicReplyTooLong = publicReply.trim().length > MAX_PUBLIC_REPLY;
  const atLimit = !isEditMode && limit !== null && triggerCount >= limit;
  const canSubmit =
    keywords.length > 0 &&
    message.trim().length > 0 &&
    !keywordTooLong &&
    !messageTooLong &&
    !publicReplyTooLong &&
    !atLimit;

  const selectedPost = posts.find((p) => p.id === mediaId);
  // A trigger being edited may point at a post that is no longer in the recent media list.
  const orphanPost =
    mediaId && !selectedPost && loadedTrigger?.mediaId === mediaId ? loadedTrigger : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!canSubmit) {
      setFormError(
        keywords.length === 0
          ? 'Enter at least one keyword.'
          : !message.trim()
            ? 'Enter the message to send.'
            : null
      );
      return;
    }

    const payload = {
      keyword: keywords.join(', '),
      replyMessage: message.trim(),
      publicReply: publicReply.trim(),
      mediaId: mediaId || null,
      postTitle: selectedPost ? formatTriggerPostLabel(selectedPost) : orphanPost?.postTitle,
    };

    setIsSubmitting(true);
    setFormError(null);
    try {
      if (isEditMode && triggerId) {
        await api.put(`/Instagram/CommentTriggers/${triggerId}`, payload);
        toast.success('Trigger updated');
      } else {
        await api.post('/Instagram/CommentTriggers', payload);
        toast.success('Trigger created');
      }
      navigate('/automation');
    } catch (err) {
      setFormError(
        commentTriggerErrorText(
          err,
          isEditMode ? 'Could not save the trigger. Try again.' : 'Could not create the trigger. Try again.'
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page">
      <Link to="/automation" className="page-back">
        <ArrowLeft size={16} /> Back to Automation
      </Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">{isEditMode ? 'Edit comment trigger' : 'New comment trigger'}</h1>
          <p className="page-sub">
            {isEditMode
              ? 'Update the target post, keywords, or automated replies for this comment rule.'
              : 'Send a private DM automatically when someone comments a matching keyword.'}
          </p>
        </div>

        <div className="page-actions">
          {isEditMode && loadedTrigger && (
            <span className={`chip chip-dot ${loadedTrigger.isActive ? 'chip-go' : ''}`}>
              {loadedTrigger.isActive ? 'Active' : 'Paused'}
            </span>
          )}
          {limit !== null && limit < 1000 && (
            <span className="chip tabular">
              {triggerCount} / {limit} triggers used
            </span>
          )}
        </div>
      </div>

      {loadState === 'loading' && (
        <div role="status" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <span className="sr-only">Loading comment trigger</span>
          <div className="surface space-y-4 p-6 lg:col-span-8" aria-hidden="true">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
          <div className="surface space-y-3 p-5 lg:col-span-4" aria-hidden="true">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        </div>
      )}

      {loadState === 'error' && (
        <div className="surface max-w-2xl p-6">
          <div className="notice notice-stop" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="notice-title">Couldn&apos;t load comment trigger</p>
                <p className="notice-body">Check your connection and retry to load the existing settings.</p>
              </div>
            </div>
            <button type="button" onClick={loadContext} className="btn btn-sm">
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        </div>
      )}

      {loadState === 'not-found' && (
        <div className="surface empty max-w-xl py-12">
          <span className="empty-mark"><AlertCircle /></span>
          <p className="empty-title">Comment trigger not found</p>
          <p className="empty-body">This trigger may have been deleted or belongs to another workspace.</p>
          <Link to="/automation" className="btn btn-primary mt-3">
            Return to Automation
          </Link>
        </div>
      )}

      {loadState === 'ready' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <section className="surface overflow-hidden lg:col-span-8" aria-labelledby="trigger-config-title">
            <form onSubmit={handleSubmit} noValidate>
              <div className="surface-head">
                <div>
                  <h2 id="trigger-config-title">
                    <span className="icon-tile is-sm"><Zap size={16} /></span>
                    Trigger configuration
                  </h2>
                  <p>Choose which post to monitor and what messages Flazly sends.</p>
                </div>
              </div>

              <div className="surface-body space-y-5">
                {!isConnected && (
                  <div className="notice notice-warn py-2.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <AlertCircle size={16} className="shrink-0 text-signal-warn" />
                      <p className="notice-body m-0">
                        Connect your Instagram account to target specific posts and deliver automated replies.
                      </p>
                    </div>
                    <Link to="/meta-integration" className="btn btn-sm shrink-0">
                      <Link2 size={14} /> Connect Instagram
                    </Link>
                  </div>
                )}

                {atLimit && (
                  <div className="notice notice-warn py-2.5 px-4" role="status">
                    <p className="notice-body m-0">
                      You have reached all {limit} comment triggers allowed on your current plan. Delete one or upgrade in{' '}
                      <Link to="/billing" className="font-semibold underline">Billing</Link> to add more.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="trigger-post" className="field-label">Target post</label>
                    <div className="flex items-center gap-2.5">
                      {selectedPost && (selectedPost.thumbnail_url || selectedPost.media_url) && (
                        <img
                          src={selectedPost.thumbnail_url || selectedPost.media_url}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-lg border border-hairline object-cover"
                        />
                      )}
                      <select
                        id="trigger-post"
                        value={mediaId}
                        onChange={(e) => setMediaId(e.target.value)}
                        className="field min-w-0"
                        disabled={postsState === 'loading'}
                        aria-describedby="trigger-post-hint"
                      >
                        <option value={ALL_POSTS}>All posts and reels</option>
                        {orphanPost && <option value={orphanPost.mediaId!}>{orphanPost.postTitle}</option>}
                        {posts.map((p) => (
                          <option key={p.id} value={p.id}>{formatTriggerPostLabel(p)}</option>
                        ))}
                      </select>
                    </div>
                    <p id="trigger-post-hint" className="field-hint">
                      {postsState === 'loading' && 'Loading your recent posts…'}
                      {postsState === 'error' && (
                        <>
                          Couldn&apos;t load posts; only &ldquo;All posts&rdquo; is available.{' '}
                          <button type="button" className="font-semibold text-viridian underline" onClick={loadPosts}>
                            Retry
                          </button>
                        </>
                      )}
                      {postsState === 'ready' &&
                        (isConnected
                          ? 'Target one post or run across all posts and reels.'
                          : 'Connect Instagram to select a specific post.')}
                    </p>
                    {postsCursor && (
                      <button
                        type="button"
                        onClick={() => void loadMorePosts()}
                        disabled={isLoadingMorePosts}
                        className="mt-1.5 text-[12px] font-semibold text-viridian hover:underline"
                      >
                        {isLoadingMorePosts ? 'Loading older posts…' : 'Load older posts'}
                      </button>
                    )}
                  </div>

                  <div className="min-w-0">
                    <label htmlFor="trigger-keyword" className="field-label">Keywords</label>
                    <input
                      id="trigger-keyword"
                      type="text"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder="e.g. LINK, PRICE"
                      className="field"
                      maxLength={300}
                      aria-invalid={keywordTooLong || undefined}
                      aria-describedby="trigger-keyword-hint"
                    />
                    {keywords.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {keywords.slice(0, 8).map((k) => (
                          <span key={k} className="chip chip-accent text-[11px]">{k}</span>
                        ))}
                        {keywords.length > 8 && <span className="chip text-[11px]">+{keywords.length - 8}</span>}
                      </div>
                    )}
                    <p id="trigger-keyword-hint" className={keywordTooLong ? 'field-error' : 'field-hint'}>
                      {keywordTooLong
                        ? `Each keyword can be at most ${MAX_KEYWORD} characters.`
                        : 'Comma-separated whole words, any capitalization.'}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor="trigger-reply" className="field-label m-0">Private DM reply</label>
                    <span className="text-[12px] tabular-nums text-ink-faint">
                      {message.trim().length} / {MAX_MESSAGE}
                    </span>
                  </div>
                  <textarea
                    id="trigger-reply"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Hey! Thanks for commenting. Here is the link you asked for…"
                    rows={4}
                    className="field"
                    aria-invalid={messageTooLong || undefined}
                    aria-describedby="trigger-reply-hint"
                  />
                  <p id="trigger-reply-hint" className={messageTooLong ? 'field-error' : 'field-hint'}>
                    {messageTooLong
                      ? `DM reply must be at most ${MAX_MESSAGE} characters.`
                      : 'Sent privately as a DM. If Meta blocks the DM, nothing is posted publicly.'}
                  </p>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor="trigger-public-reply" className="field-label m-0">
                      Public comment reply <span className="font-normal text-ink-faint">(optional)</span>
                    </label>
                    <span className="text-[12px] tabular-nums text-ink-faint">
                      {publicReply.trim().length} / {MAX_PUBLIC_REPLY}
                    </span>
                  </div>
                  <input
                    id="trigger-public-reply"
                    type="text"
                    value={publicReply}
                    onChange={(e) => setPublicReply(e.target.value)}
                    placeholder="e.g. Sent you a DM"
                    className="field"
                    aria-invalid={publicReplyTooLong || undefined}
                    aria-describedby="trigger-public-reply-hint"
                  />
                  <p id="trigger-public-reply-hint" className={publicReplyTooLong ? 'field-error' : 'field-hint'}>
                    {publicReplyTooLong
                      ? `Public reply can be at most ${MAX_PUBLIC_REPLY} characters.`
                      : 'Visible under the comment after the DM sends. Leave blank to send only the DM.'}
                  </p>
                </div>

                {formError && (
                  <p className="field-error flex items-center gap-1.5" role="alert">
                    <AlertCircle size={14} className="shrink-0" /> {formError}
                  </p>
                )}
              </div>

              <div className="surface-foot justify-end gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/automation')}
                  className="btn"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting || atLimit}
                  aria-busy={isSubmitting || undefined}
                >
                  {isSubmitting ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : isEditMode ? (
                    <Save size={15} />
                  ) : (
                    <Plus size={15} />
                  )}
                  {isEditMode ? 'Save changes' : 'Create trigger'}
                </button>
              </div>
            </form>
          </section>

          <aside className="space-y-4 lg:col-span-4">
            <section className="surface overflow-hidden">
              <div className="surface-head">
                <h2 className="text-[15px]">Reply preview</h2>
                <span className="chip">Live</span>
              </div>
              <div className="surface-body space-y-3">
                <div className="inset-panel space-y-2 p-3">
                  <div className="flex items-start gap-2 text-[13px]">
                    <Send size={13.5} className="mt-0.5 shrink-0 text-ink-faint" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                        Private DM
                      </span>
                      <p className="mt-0.5 whitespace-pre-wrap break-words text-ink">
                        {message.trim() || 'Your private DM response appears here…'}
                      </p>
                    </div>
                  </div>

                  {publicReply.trim() && (
                    <div className="flex items-start gap-2 border-t border-hairline/70 pt-2 text-[12.5px]">
                      <MessageCircle size={13} className="mt-0.5 shrink-0 text-ink-faint" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                          Public reply
                        </span>
                        <p className="mt-0.5 break-words text-ink-soft">{publicReply.trim()}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="surface p-5">
              <h3 className="flex items-center gap-2 text-[14.5px] font-semibold text-ink">
                <span className="icon-tile is-sm"><Zap size={15} /></span>
                How comment triggers work
              </h3>
              <ul className="mt-3.5 space-y-2 text-[13px] leading-relaxed text-ink-soft">
                {[
                  'Matching comments automatically receive your private DM reply within seconds.',
                  'A trigger for a specific post takes priority over an "All posts" trigger with the same keyword.',
                  'Meta allows one private reply per comment within 7 days.',
                  'Pausing automatic replies in Routing & Hours pauses all comment triggers.',
                ].map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D8B020]" aria-hidden="true" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CommentTriggerForm;
