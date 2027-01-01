import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  RefreshCw, 
  Send, 
  EyeOff, 
  Eye, 
  Trash2, 
  ExternalLink, 
  Heart, 
  AlertCircle, 
  CornerDownRight,
  Search,
  X
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import PressMenu from '../components/PressMenu';
import { RetryNotice } from '../components/RetryNotice';
import { CommentsMediaSkeleton, CommentsFeedSkeleton } from '../components/Skeleton';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { 
  getInstagramSettings, 
  getInstagramMedia, 
  getInstagramComments, 
  replyToInstagramComment, 
  hideInstagramComment, 
  deleteInstagramComment 
} from '../api/crm.api';
import type { InstagramMediaItem, InstagramCommentItem } from '../models/crm.models';
import { Link } from 'react-router-dom';

const renderFormattedText = (text: string) => {
  if (!text) return null;
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, index) => {
    if (part.match(urlRegex)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 text-ink underline decoration-[#D8B020] decoration-2 underline-offset-2 hover:opacity-80 font-medium break-all"
          onClick={(e) => e.stopPropagation()}
        >
          <span>{part}</span>
          <ExternalLink size={11} className="inline ml-0.5 opacity-70" />
        </a>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

const InstagramIcon: React.FC<{ size?: number; className?: string }> = ({ size = 18, className = "" }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

const CommentsManager: React.FC = () => {
  const { toast } = useToast();
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [connectedAccount, setConnectedAccount] = useState<{ name: string; id: string } | null>(null);
  const [mediaList, setMediaList] = useState<InstagramMediaItem[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<InstagramMediaItem | null>(null);
  const [comments, setComments] = useState<InstagramCommentItem[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState(false);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [replyTargetComment, setReplyTargetComment] = useState<InstagramCommentItem | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<InstagramCommentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [commentFilter, setCommentFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [commentSearch, setCommentSearch] = useState('');
  const debouncedCommentSearch = useDebouncedValue(commentSearch, 250);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  // Graph returns results in pages; keep the `after` cursors so the agent can reach
  // older posts and long comment threads rather than only the most recent page.
  const [mediaCursor, setMediaCursor] = useState<string | null>(null);
  const [commentCursor, setCommentCursor] = useState<string | null>(null);
  const [isLoadingMoreMedia, setIsLoadingMoreMedia] = useState(false);
  const [isLoadingMoreComments, setIsLoadingMoreComments] = useState(false);

  useEffect(() => {
    checkConnectionAndLoad();
  }, []);

  const checkConnectionAndLoad = async () => {
    setIsLoadingMedia(true);
    setSettingsError(null);
    try {
      const settingsRes = await getInstagramSettings();
      if (settingsRes.Success && settingsRes.Data?.isConnected) {
        setIsConnected(true);
        setConnectedAccount({
          name: settingsRes.Data.page_name || 'Connected Instagram Page',
          id: settingsRes.Data.business_id || ''
        });
        await fetchMedia();
      } else {
        setIsConnected(false);
        setIsLoadingMedia(false);
      }
    } catch (err: any) {
      console.error('Failed to load Instagram settings:', err);
      setSettingsError('Unable to check Instagram connection status. Check your connection and retry.');
      setIsLoadingMedia(false);
    }
  };

  const fetchMedia = async () => {
    setIsLoadingMedia(true);
    try {
      const res = await getInstagramMedia(25);
      if (res.Success && res.Data?.data) {
        setMediaList(res.Data.data);
        setMediaCursor(res.Data.paging?.cursors?.after && res.Data.paging?.next ? res.Data.paging.cursors.after : null);
        if (res.Data.data.length > 0) {
          handleSelectMedia(res.Data.data[0]);
        }
      } else {
        setMediaList([]);
        setMediaCursor(null);
      }
    } catch (err: any) {
      console.error('Failed to load media:', err);
      toast.error('Failed to load Instagram posts: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsLoadingMedia(false);
    }
  };

  const handleSelectMedia = async (media: InstagramMediaItem) => {
    setSelectedMedia(media);
    setIsLoadingComments(true);
    setReplyTargetComment(null);
    setReplyText('');
    setCommentFilter('all');
    try {
      const res = await getInstagramComments(media.id, 50);
      if (res.Success && res.Data?.data) {
        setComments(res.Data.data);
        setCommentCursor(res.Data.paging?.cursors?.after && res.Data.paging?.next ? res.Data.paging.cursors.after : null);
      } else {
        setComments([]);
        setCommentCursor(null);
      }
    } catch (err: any) {
      console.error('Failed to load comments:', err);
      toast.error('Failed to load comments: ' + (err.response?.data?.message || err.message));
      setComments([]);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleLoadMoreMedia = async () => {
    if (!mediaCursor || isLoadingMoreMedia) return;
    setIsLoadingMoreMedia(true);
    try {
      const res = await getInstagramMedia(25, mediaCursor);
      if (res.Success && res.Data?.data) {
        setMediaList(prev => [...prev, ...res.Data!.data]);
        setMediaCursor(res.Data.paging?.cursors?.after && res.Data.paging?.next ? res.Data.paging.cursors.after : null);
      } else {
        setMediaCursor(null);
      }
    } catch (err: any) {
      toast.error('Failed to load more posts: ' + (err.response?.data?.Message || err.message));
    } finally {
      setIsLoadingMoreMedia(false);
    }
  };

  const handleLoadMoreComments = async () => {
    if (!selectedMedia || !commentCursor || isLoadingMoreComments) return;
    setIsLoadingMoreComments(true);
    try {
      const res = await getInstagramComments(selectedMedia.id, 50, commentCursor);
      if (res.Success && res.Data?.data) {
        setComments(prev => [...prev, ...res.Data!.data]);
        setCommentCursor(res.Data.paging?.cursors?.after && res.Data.paging?.next ? res.Data.paging.cursors.after : null);
      } else {
        setCommentCursor(null);
      }
    } catch (err: any) {
      toast.error('Failed to load more comments: ' + (err.response?.data?.Message || err.message));
    } finally {
      setIsLoadingMoreComments(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTargetComment || !replyText.trim()) return;

    setIsSubmittingReply(true);
    try {
      const res = await replyToInstagramComment(replyTargetComment.id, replyText.trim());
      if (res.Success) {
        toast.success('Public reply posted successfully on Instagram!');
        const newReplyObj = {
          id: res.Data?.id || `reply-${Date.now()}`,
          text: replyText.trim(),
          timestamp: new Date().toISOString(),
          username: connectedAccount?.name || 'You'
        };

        setComments(prev => prev.map(c => {
          if (c.id === replyTargetComment.id) {
            const existingReplies = c.replies?.data || [];
            return {
              ...c,
              replies: {
                data: [...existingReplies, newReplyObj]
              }
            };
          }
          return c;
        }));

        setReplyText('');
        setReplyTargetComment(null);
      } else {
        toast.error('Failed to reply: ' + (res.Message || 'Unknown error'));
      }
    } catch (err: any) {
      console.error('Reply failed:', err);
      toast.error('Reply failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleToggleHide = async (comment: InstagramCommentItem) => {
    const targetState = !comment.hidden;
    setActionLoadingId(comment.id);
    try {
      const res = await hideInstagramComment(comment.id, targetState);
      if (res.Success) {
        toast.success(targetState ? 'Comment hidden from public view.' : 'Comment unhidden.');
        setComments(prev => prev.map(c => c.id === comment.id ? { ...c, hidden: targetState } : c));
      } else {
        toast.error('Failed to update comment visibility: ' + (res.Message || ''));
      }
    } catch (err: any) {
      console.error('Toggle hide failed:', err);
      toast.error('Action failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoadingId(null);
    }
  };

  const confirmDeleteComment = async () => {
    if (!commentToDelete) return;
    setIsDeleting(true);
    try {
      const res = await deleteInstagramComment(commentToDelete.id);
      if (res.Success) {
        toast.success('Comment deleted from Instagram.');
        setComments(prev => prev.filter(c => c.id !== commentToDelete.id));
        setCommentToDelete(null);
      } else {
        toast.error('Failed to delete comment: ' + (res.Message || ''));
      }
    } catch (err: any) {
      console.error('Delete failed:', err);
      toast.error('Delete failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredComments = comments.filter((c) => {
    if (commentFilter === 'visible' && c.hidden) return false;
    if (commentFilter === 'hidden' && !c.hidden) return false;
    const q = debouncedCommentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(c.text || '').toLowerCase().includes(q) ||
      String(c.username || '').toLowerCase().includes(q)
    );
  });

  const hiddenCount = comments.filter((c) => !!c.hidden).length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Comments</h1>
          <p className="page-sub">
            Moderate, reply publicly, hide, and manage comments across your connected Instagram posts in real time.
          </p>
        </div>

        <div className="page-actions">
          {isConnected && (
            <span className="chip chip-dot chip-go">{connectedAccount?.name}</span>
          )}
          <button
            onClick={() => {
              if (selectedMedia) handleSelectMedia(selectedMedia);
              else fetchMedia();
            }}
            disabled={isLoadingMedia || isLoadingComments}
            className="btn"
          >
            <RefreshCw size={15} className={isLoadingMedia || isLoadingComments ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {settingsError && (
        <RetryNotice
          title="Could not verify Instagram connection"
          message={settingsError}
          isRetrying={isLoadingMedia}
          onRetry={() => void checkConnectionAndLoad()}
          className="mb-6"
        />
      )}

      {!settingsError && isConnected === false && (
        <div className="notice notice-warn mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-signal-warn" />
            <div>
              <p className="notice-title">Instagram isn't connected</p>
              <p className="notice-body">
                Link your Facebook Page and Instagram professional account to manage and reply to comments.
              </p>
            </div>
          </div>
          <Link to="/meta-integration" className="btn btn-primary btn-sm">
            Connect Instagram
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Posts and reels */}
        <section className="surface flex max-h-[460px] flex-col overflow-hidden lg:col-span-5 lg:h-[calc(100dvh-240px)] lg:max-h-none lg:min-h-[560px]">
          <div className="surface-head py-3">
            <h2 className="text-[15px]">
              <InstagramIcon size={17} className="text-ink-soft" />
              Recent posts and reels
            </h2>
            <span className="text-[13px] tabular-nums text-ink-soft">{mediaList.length} items</span>
          </div>

          <div className="premium-scroll flex-1 space-y-2 overflow-y-auto p-3">
            {isLoadingMedia ? (
              <CommentsMediaSkeleton rows={5} />
            ) : mediaList.length === 0 ? (
              <div className="empty py-12">
                <span className="empty-mark"><InstagramIcon size={22} /></span>
                <p className="empty-title">No posts yet</p>
                <p className="empty-body">Posts and reels from your connected account appear here.</p>
              </div>
            ) : (
              mediaList.map(item => {
                const isSelected = selectedMedia?.id === item.id;
                const thumb = item.thumbnail_url || item.media_url;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectMedia(item)}
                    aria-pressed={isSelected}
                    className={`flex w-full gap-3 rounded-xl border p-2.5 text-left transition-all duration-150 ${
                      isSelected
                        ? 'border-ink bg-viridian-tint/70 shadow-xs ring-1 ring-[#D8B020]/50 dark:border-[#FDE351] dark:bg-viridian-tint'
                        : 'border-hairline bg-surface hover:border-hairline-strong hover:bg-porcelain'
                    }`}
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[8px] bg-porcelain-deep">
                      {thumb ? (
                        <img src={thumb} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-ink-faint">
                          <InstagramIcon size={22} />
                        </div>
                      )}
                      <span className="absolute bottom-1 right-1 rounded bg-[#0A0A0A]/80 px-1.5 py-0.5 text-[10px] font-bold text-[#FDE351]">
                        {item.media_type === 'VIDEO' ? 'Reel' : 'Post'}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                      <p className="line-clamp-2 text-[14px] leading-snug text-ink">
                        {item.caption || <span className="text-ink-faint">No caption</span>}
                      </p>
                      <div className="mt-1 flex items-center gap-3 text-[13px] tabular-nums text-ink-soft">
                        <span className="flex items-center gap-1" aria-label={`${item.like_count ?? 0} likes`}>
                          <Heart size={12} /> {item.like_count ?? 0}
                        </span>
                        <span className="flex items-center gap-1" aria-label={`${item.comments_count ?? 0} comments`}>
                          <MessageSquare size={12} /> {item.comments_count ?? 0}
                        </span>
                        <span>
                          {new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}

            {mediaCursor && (
              <button
                onClick={handleLoadMoreMedia}
                disabled={isLoadingMoreMedia}
                aria-busy={isLoadingMoreMedia || undefined}
                className="btn btn-sm btn-block mt-1"
              >
                {isLoadingMoreMedia && <RefreshCw size={13} className="animate-spin" />}
                {isLoadingMoreMedia ? 'Loading…' : 'Load older posts'}
              </button>
            )}
          </div>
        </section>

        {/* Comment thread */}
        <section className="surface flex min-h-[480px] flex-col overflow-hidden lg:col-span-7 lg:h-[calc(100dvh-240px)] lg:min-h-[560px]">
          {selectedMedia ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-porcelain px-4 py-3 sm:px-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip chip-accent text-[11px] font-bold uppercase tracking-wider">
                    <InstagramIcon size={12} />
                    Selected Post
                  </span>
                  <span className="text-[12px] font-medium tabular-nums text-ink-soft">
                    {comments.length} comment{comments.length === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="mt-1 truncate text-[14px] font-medium text-ink" title={selectedMedia.caption}>
                  {selectedMedia.caption || `Post ID: ${selectedMedia.id}`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {comments.length > 0 && (
                  <>
                    <div className="field-icon w-full sm:w-44">
                      <Search size={13} />
                      <input
                        type="search"
                        value={commentSearch}
                        onChange={(e) => setCommentSearch(e.target.value)}
                        placeholder="Search comments…"
                        aria-label="Search comments"
                        className="field py-1 text-[12.5px]"
                      />
                    </div>
                    <div className="segmented" role="group" aria-label="Filter comments">
                    <button type="button" aria-pressed={commentFilter === 'all'} onClick={() => setCommentFilter('all')}>
                      All <span className="count">{comments.length}</span>
                    </button>
                    <button type="button" aria-pressed={commentFilter === 'visible'} onClick={() => setCommentFilter('visible')}>
                      Visible <span className="count">{comments.length - hiddenCount}</span>
                    </button>
                    <button type="button" aria-pressed={commentFilter === 'hidden'} onClick={() => setCommentFilter('hidden')}>
                      Hidden <span className="count">{hiddenCount}</span>
                    </button>
                  </div>
                  </>
                )}
                {selectedMedia.permalink && (
                  <a
                    href={selectedMedia.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm shrink-0"
                  >
                    <span>View on Instagram</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center border-b border-hairline bg-porcelain px-4 py-3 sm:px-5">
              <h2 className="text-[15px] font-semibold text-ink">Comments</h2>
            </div>
          )}

          <div className="chat-thread premium-scroll flex-1 space-y-3.5 overflow-y-auto p-4 sm:p-5">
            {isLoadingComments ? (
              <CommentsFeedSkeleton rows={4} />
            ) : !selectedMedia ? (
              <div className="empty h-full">
                <span className="empty-mark"><MessageSquare /></span>
                <p className="empty-title">Pick a post</p>
                <p className="empty-body">Choose a post or reel to read, reply to, hide or delete its comments.</p>
              </div>
            ) : filteredComments.length === 0 ? (
              <div className="empty h-full">
                <span className="empty-mark"><MessageSquare /></span>
                <p className="empty-title">{comments.length === 0 ? 'No comments yet' : 'No comments match this filter'}</p>
                <p className="empty-body">
                  {comments.length === 0
                    ? 'New comments on this post show up here.'
                    : 'Switch the visibility filter above to inspect other comments.'}
                </p>
              </div>
            ) : (
              filteredComments.map(c => {
                const isHidden = !!c.hidden;
                const isTargetReply = replyTargetComment?.id === c.id;
                // @username, or plain words when Meta returns a commenter without one.
                const handle = c.username ? `@${c.username}` : 'Instagram user';
                const initial = (c.username ? c.username.charAt(0) : 'U').toUpperCase();

                return (
                  <PressMenu
                    key={c.id}
                    label={`Comment from ${handle}`}
                    className="w-full rounded-2xl"
                    items={[
                      {
                        label: isTargetReply ? 'Cancel reply' : 'Reply',
                        icon: <Send />,
                        onSelect: () => setReplyTargetComment(isTargetReply ? null : c),
                      },
                      {
                        label: isHidden ? 'Unhide comment' : 'Hide comment',
                        icon: isHidden ? <Eye /> : <EyeOff />,
                        onSelect: () => {
                          void handleToggleHide(c);
                        },
                      },
                      {
                        label: 'Delete comment',
                        icon: <Trash2 />,
                        danger: true,
                        onSelect: () => setCommentToDelete(c),
                      },
                    ]}
                  >
                  <article
                    className={`group relative w-full rounded-2xl border transition-all duration-150 p-4 ${
                      isTargetReply
                        ? 'border-ink bg-viridian-tint/40 ring-2 ring-[#FDE351] shadow-xs dark:border-[#FDE351]'
                        : isHidden
                          ? 'border-dashed border-hairline-strong bg-porcelain opacity-85'
                          : 'border-hairline bg-surface hover:border-hairline-strong'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0A0A0A] text-[#FDE351] border border-[#D8B020]/40 text-[13px] font-bold dark:bg-[#FDE351] dark:text-[#0A0A0A]">
                          {initial}
                        </div>
                        {/* Name and time stack, so a long handle truncates instead of
                            running under the action buttons on a phone. */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-[14px] text-ink tracking-tight truncate">
                              {handle}
                            </span>
                            {isHidden && (
                              <span className="chip chip-warn px-2 py-0 text-[11px]">
                                Hidden
                              </span>
                            )}
                          </div>
                          <span className="block text-[12px] font-normal text-ink-faint mt-0.5">
                            {new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(c.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          onClick={() => setReplyTargetComment(isTargetReply ? null : c)}
                          aria-pressed={isTargetReply}
                          aria-label={`Reply to ${handle}`}
                          className={`btn btn-sm rounded-full ${
                            isTargetReply
                              ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FDE351] dark:border-[#FDE351] dark:bg-[#FDE351] dark:text-[#0A0A0A]'
                              : ''
                          }`}
                        >
                          <Send size={12} className={isTargetReply ? 'rotate-45' : ''} />
                          <span>{isTargetReply ? 'Replying' : 'Reply'}</span>
                        </button>
                        <button
                          onClick={() => handleToggleHide(c)}
                          disabled={actionLoadingId === c.id}
                          aria-busy={actionLoadingId === c.id || undefined}
                          aria-label={isHidden ? `Unhide comment by ${handle}` : `Hide comment by ${handle}`}
                          title={isHidden ? 'Unhide comment' : 'Hide comment'}
                          className="btn btn-ghost btn-icon btn-sm"
                        >
                          {isHidden ? <Eye size={15} /> : <EyeOff size={15} />}
                        </button>
                        <button
                          onClick={() => setCommentToDelete(c)}
                          aria-label={`Delete comment by ${handle}`}
                          title="Delete comment"
                          className="btn btn-ghost btn-icon btn-sm is-danger"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <p className={`mt-2.5 text-[14px] leading-relaxed break-words sm:pl-[48px] ${
                      isHidden ? 'italic text-ink-faint' : 'text-ink'
                    }`}>
                      {renderFormattedText(c.text)}
                    </p>

                    {c.replies?.data && c.replies.data.length > 0 && (
                      <div className="mt-3.5 space-y-2 border-l-2 border-[#D8B020] pl-3.5 sm:ml-[48px]">
                        {c.replies.data.map(reply => (
                          <div
                            key={reply.id}
                            className="rounded-xl border border-hairline bg-porcelain p-3 transition-colors"
                          >
                            <div className="mb-1 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                                <CornerDownRight size={13} className="text-[#9A5B00] dark:text-[#FDE351] shrink-0" />
                                <span>@{reply.username || connectedAccount?.name || 'Reply'}</span>
                                <span className="rounded bg-[#0A0A0A] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FDE351] dark:bg-[#FDE351] dark:text-[#0A0A0A]">
                                  Account
                                </span>
                              </div>
                              <span className="text-[11px] font-normal text-ink-faint">
                                {new Date(reply.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="pl-4 text-[13.5px] leading-relaxed text-ink-soft font-normal">
                              {renderFormattedText(reply.text)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                  </PressMenu>
                );
              })
            )}

            {commentCursor && (
              <button
                onClick={handleLoadMoreComments}
                disabled={isLoadingMoreComments}
                aria-busy={isLoadingMoreComments || undefined}
                className="btn btn-sm btn-block"
              >
                {isLoadingMoreComments && <RefreshCw size={13} className="animate-spin" />}
                {isLoadingMoreComments ? 'Loading…' : 'Load older comments'}
              </button>
            )}
          </div>

          {selectedMedia && (
            <div className="border-t border-hairline bg-surface p-3.5 sm:p-4">
              {replyTargetComment ? (
                <div className="mb-2.5 flex items-center justify-between gap-3 rounded-xl border border-hairline bg-viridian-tint/70 px-3.5 py-2 text-[13px]">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0A0A0A] text-[#FDE351] dark:bg-[#FDE351] dark:text-[#0A0A0A]">
                      <CornerDownRight size={11} />
                    </span>
                    <span className="truncate text-ink font-normal">
                      Replying publicly to <strong className="font-semibold text-ink">@{replyTargetComment.username || 'user'}</strong>:
                      <span className="ml-1 text-ink-soft italic">“{replyTargetComment.text.slice(0, 48)}{replyTargetComment.text.length > 48 ? '…' : ''}”</span>
                    </span>
                  </div>
                  <button
                    onClick={() => setReplyTargetComment(null)}
                    className="btn btn-ghost btn-sm shrink-0"
                  >
                    <X size={13} />
                    <span>Cancel</span>
                  </button>
                </div>
              ) : (
                <div className="mb-2.5 flex items-center justify-between gap-2 px-1 text-[12.5px] text-ink-soft">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-[#D8B020] dark:bg-[#FDE351]"></span>
                    <span>Click <strong className="text-ink">Reply</strong> on any comment above to answer publicly.</span>
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 text-ink-faint">
                    <span>Posting as</span>
                    <span className="chip px-2 py-0 text-[11px] font-semibold text-ink">
                      @{connectedAccount?.name || 'account'}
                    </span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSendReply} className="flex items-center gap-2.5">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={
                      replyTargetComment
                        ? `Write a public reply to @${replyTargetComment.username}…`
                        : 'Choose a comment above to write a reply'
                    }
                    aria-label="Public reply"
                    disabled={!replyTargetComment || isSubmittingReply}
                    className="field rounded-xl py-2.5 px-3.5"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!replyTargetComment || !replyText.trim() || isSubmittingReply}
                  aria-busy={isSubmittingReply || undefined}
                  className="btn btn-primary btn-lg shrink-0"
                >
                  {isSubmittingReply ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Send size={14} />
                  )}
                  <span>Reply</span>
                </button>
              </form>
            </div>
          )}
        </section>
      </div>

      {commentToDelete && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget && !isDeleting) setCommentToDelete(null); }}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-comment-title" className="modal max-w-md p-6">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-signal-stop-tint text-signal-stop border border-hairline">
                <Trash2 size={18} />
              </span>
              <div>
                <h3 id="delete-comment-title" className="text-base font-semibold text-ink">Delete this comment?</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">
                  The comment by <strong className="font-semibold text-ink">@{commentToDelete.username}</strong> will be permanently removed from Instagram. This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="mt-4">
              <blockquote className="line-clamp-3 rounded-xl border-l-3 border-signal-stop bg-porcelain px-3.5 py-2.5 text-[13.5px] italic text-ink-soft">
                “{commentToDelete.text}”
              </blockquote>
            </div>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                autoFocus
                onClick={() => setCommentToDelete(null)}
                disabled={isDeleting}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteComment}
                disabled={isDeleting}
                aria-busy={isDeleting || undefined}
                className="btn btn-sm btn-danger inline-flex items-center gap-1.5"
              >
                {isDeleting ? <RefreshCw size={13} className="animate-spin" /> : <Trash2 size={13} />}
                {isDeleting ? 'Deleting…' : 'Delete comment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommentsManager;
