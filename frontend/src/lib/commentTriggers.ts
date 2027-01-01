import type { InstagramMediaItem } from '../models/crm.models';

export interface CommentTrigger {
  id: string;
  mediaId: string | null;
  postTitle: string;
  keyword: string;
  replyMessage: string;
  publicReply: string;
  isActive: boolean;
}

export interface CommentTriggerRow {
  id: string;
  media_id?: string | null;
  post_title: string;
  keyword: string;
  reply_message: string;
  public_reply_message?: string | null;
  is_active: boolean;
}

// Mirrors the backend limits in Instagram.service.ts (validateCommentTrigger).
export const MAX_MESSAGE = 1000;
export const MAX_PUBLIC_REPLY = 300;
export const MAX_KEYWORD = 50;
export const ALL_POSTS = '';

export const fromApiCommentTrigger = (item: CommentTriggerRow): CommentTrigger => ({
  id: item.id,
  mediaId: item.media_id ?? null,
  postTitle: item.post_title,
  keyword: item.keyword,
  replyMessage: item.reply_message,
  publicReply: item.public_reply_message ?? '',
  isActive: item.is_active,
});

/** Returns the server message when present (validation, plan limit), else fallback. */
export const commentTriggerErrorText = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { Message?: string } } })?.response?.data?.Message || fallback;

/** Formats an Instagram post into a short single-line label. */
export const formatTriggerPostLabel = (m: InstagramMediaItem) => {
  const caption = (m.caption || '').replace(/\s+/g, ' ').trim();
  const kind = m.media_type === 'VIDEO' ? 'Reel' : m.media_type === 'CAROUSEL_ALBUM' ? 'Carousel' : 'Post';
  const date = new Date(m.timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return caption ? `${caption.length > 56 ? `${caption.slice(0, 56)}…` : caption}` : `${kind} · ${date}`;
};

export const parseTriggerKeywords = (raw: string) =>
  [...new Set(raw.split(',').map((k) => k.trim().replace(/\s+/g, ' ').toUpperCase()).filter(Boolean))];
