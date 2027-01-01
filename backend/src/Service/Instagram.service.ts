import { Injectable, Inject } from '@nestjs/common';
import { instagram_lead } from '@Database/Table/CRM/instagram_lead';
import { instagram_message } from '@Database/Table/CRM/instagram_message';
import { knowledge_base } from '@Database/Table/CRM/knowledge_base';
import { company as CompanyTable } from '@Database/Table/Admin/company';
import { comment_trigger } from '@Database/Table/CRM/comment_trigger';
import { InstagramMessageContext, InstagramActionResponse } from '@Model/Instagram.model';
import { InstagramGateway } from '../Gateway/Instagram.gateway';
import { AIService } from './AI.service';
import { KnowledgeBaseService } from './KnowledgeBase.service';
import axios from 'axios';
import { PLAN_LIMITS } from '@Config/PlanLimits';
import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { matchCommentTrigger, parseTriggerKeywords } from './CommentTrigger.matcher';

const MAX_TRIGGER_KEYWORDS = 10;
const MAX_TRIGGER_KEYWORD_LENGTH = 50;
// Instagram rejects messages longer than 1000 characters.
const MAX_TRIGGER_MESSAGE_LENGTH = 1000;
// Public replies are meant to be one short line ("Sent you a DM 📩"), not the answer.
const MAX_TRIGGER_PUBLIC_REPLY_LENGTH = 300;
import { MoreThan } from 'typeorm';
import {
  buildPaginationMeta,
  parsePaginationQuery,
  type PaginationQueryInput,
} from '@Helper/Pagination.helper';

export interface LeadsListQuery extends PaginationQueryInput {
  qualified?: string;
  status?: string;
  filter?: string;
}

export interface DashboardSummaryQuery extends PaginationQueryInput {
  range?: string;
  attentionFilter?: string;
}

export interface CommentTriggersQuery extends PaginationQueryInput {
  status?: string;
}
import { MailerService } from './Mailer.service';
import { Redis } from 'ioredis';

import * as crypto from 'crypto';

import { story_context } from '@Database/Table/CRM/story_context';
import { OCRService } from './OCR.service';
import { ProductCatalogService } from './ProductCatalog.service';

/**
 * Graph API version used for every Meta call. Override with META_GRAPH_VERSION so the
 * version can be rolled forward without a code change — Graph versions are deprecated
 * roughly two years after release, and a deprecated version starts failing silently.
 */
export const GRAPH_VERSION = process.env.META_GRAPH_VERSION || 'v21.0';

/**
 * Page fields for POST /{page-id}/subscribed_apps.
 *
 * Instagram DMs and comments are delivered through the **Instagram** webhook object
 * (fields chosen in the Meta App Dashboard), not through Page fields. Meta only requires
 * that the Page be subscribed to the app on *some* Page field to start routing them.
 * `feed` needs just `pages_manage_metadata`; the Page `messages`/`messaging_postbacks`
 * fields are Facebook Messenger fields and need `pages_messaging`, which this app does
 * not request — Meta rejects them with (#200). Page-object events are ignored by the
 * webhook controller, which only processes `object === 'instagram'`.
 */
export const WEBHOOK_FIELDS = ['feed'];

/**
 * Permissions the Instagram-API-with-Facebook-Login integration actually calls.
 * `pages_manage_metadata` is required to subscribe a Page to webhooks — without it
 * the subscribed_apps call fails and no real-time events ever arrive.
 */
export const REQUIRED_SCOPES = [
  'instagram_basic',
  'instagram_manage_messages',
  'instagram_manage_comments',
  'pages_show_list',
  'pages_read_engagement',
  'pages_manage_metadata'
];

@Injectable()
export class InstagramService {
  private processedMids = new Set<string>();
  private readonly CACHE_LIMIT = 500;

  constructor(
    private readonly instagramGateway: InstagramGateway,
    private readonly aiService: AIService,
    private readonly knowledgeBaseService: KnowledgeBaseService,
    private readonly mailerService: MailerService,
    private readonly ocrService: OCRService,
    private readonly productCatalogService: ProductCatalogService,
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis
  ) { }

  /**
   * Automatically connects an Instagram account using a user access token.
   */
  async linkInstagramAccount(companyId: string, userToken: string, pageId?: string) {
    console.log(`[CONNECT] Linking Instagram for Company: ${companyId}`);

    const APP_ID = process.env.FB_APP_ID;
    const APP_SECRET = process.env.FB_APP_SECRET;

    if (!APP_ID || !APP_SECRET) {
      throw new Error('PLATFORM_CONFIG_MISSING: The server is not configured with a Meta App ID/Secret.');
    }

    // The client hands us a token it obtained from the Facebook JS SDK. Confirm it was
    // issued for THIS app before exchanging it, so a token minted for an unrelated
    // Facebook app can never be used to attach an account to this workspace.
    try {
      const debugRes = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/debug_token`, {
        params: { input_token: userToken, access_token: `${APP_ID}|${APP_SECRET}` }
      });
      const info = debugRes.data?.data;
      if (!info?.is_valid) {
        throw new Error('META_TOKEN_INVALID: The Facebook token is not valid. Please try connecting again.');
      }
      if (String(info.app_id) !== String(APP_ID)) {
        console.error(`[CONNECT] Rejected token issued for app ${info.app_id}, expected ${APP_ID}.`);
        throw new Error('META_TOKEN_WRONG_APP: That Facebook token was not issued for this application.');
      }
    } catch (err: any) {
      if (String(err.message).startsWith('META_TOKEN_')) throw err;
      console.error('[CONNECT] Token inspection failed:', err.response?.data?.error?.message || err.message);
      throw new Error('META_TOKEN_UNVERIFIABLE: Could not verify the Facebook token with Meta. Please try again.');
    }

    try {
      let exchangeRes = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/oauth/access_token`, {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: APP_ID,
          client_secret: APP_SECRET,
          fb_exchange_token: userToken
        }
      });

      const longLivedUserToken = exchangeRes.data.access_token;

      // Record who authorised the connection: Meta's data-deletion and deauthorization
      // callbacks identify the app user by this app-scoped id and nothing else.
      let metaUserId: string | null = null;
      try {
        const meRes = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/me`, {
          params: { fields: 'id', access_token: longLivedUserToken }
        });
        metaUserId = meRes.data?.id || null;
      } catch (err: any) {
        console.warn('[CONNECT] Could not resolve the authorising Meta user id:', err.message);
      }

      const pagesRes = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/me/accounts`, {
        params: {
          fields: 'name,access_token,instagram_business_account',
          access_token: longLivedUserToken
        }
      });

      const pages = pagesRes.data.data;
      // Never log the raw response: each page object carries a live Page access token.
      console.log(
        `[CONNECT] Meta returned ${pages?.length || 0} page(s); ` +
        `${pages?.filter((p: any) => p.instagram_business_account).length || 0} with a linked Instagram account.`
      );
      const eligiblePages = (pages || []).filter((p: any) => p.instagram_business_account);

      if (eligiblePages.length === 0) {
        throw new Error('META_NO_INSTAGRAM_LINKED: No Instagram Business Account linked to any of your Facebook Pages.');
      }

      // Honour an explicit choice when the user administers several eligible pages.
      // Previously this always took the first page Graph happened to return, which could
      // silently connect the wrong Instagram account.
      let targetPage: any;
      if (pageId) {
        targetPage = eligiblePages.find((p: any) => String(p.id) === String(pageId));
        if (!targetPage) {
          throw new Error('META_PAGE_NOT_ELIGIBLE: The selected Facebook Page is not available or has no linked Instagram account.');
        }
      } else if (eligiblePages.length > 1) {
        const err: any = new Error('META_MULTIPLE_PAGES: Several Facebook Pages with a linked Instagram account were found. Please choose one.');
        err.choices = eligiblePages.map((p: any) => ({
          page_id: p.id,
          page_name: p.name,
          instagram_business_id: p.instagram_business_account.id
        }));
        throw err;
      } else {
        targetPage = eligiblePages[0];
      }

      const igBusinessId = targetPage.instagram_business_account.id;
      const pageAccessToken = targetPage.access_token;
      const selectedPageId = targetPage.id;

      const company = await CompanyTable.findOne({ where: { id: companyId } });
      if (!company) throw new Error('Company not found');

      company.instagram_business_id = igBusinessId;
      company.instagram_page_id = selectedPageId;
      company.instagram_access_token = pageAccessToken;
      company.instagram_username = targetPage.name; // Save the name too!
      if (metaUserId) company.meta_user_id = metaUserId;
      await company.save();

      // Subscribe the linked Page to the app so Meta routes its Instagram webhooks to us.
      // `subscribed_fields` is required, must be a comma-separated string, and the granting
      // user must have given `pages_manage_metadata` or Graph rejects the call outright.
      // See https://developers.facebook.com/documentation/instagram-platform/webhooks/setup
      const warnings: string[] = [];
      try {
        const subRes = await axios.post(
          `https://graph.facebook.com/${GRAPH_VERSION}/${selectedPageId}/subscribed_apps`,
          null,
          {
            params: {
              subscribed_fields: WEBHOOK_FIELDS.join(','),
              access_token: pageAccessToken
            }
          }
        );
        if (subRes.data?.success !== true) {
          warnings.push('Meta did not confirm the webhook subscription. Comment and message automation may not receive events.');
          console.error('[WEBHOOK SUBSCRIBE] Unexpected response:', JSON.stringify(subRes.data));
        } else {
          console.log(`[WEBHOOK SUBSCRIBE] Page ${selectedPageId} subscribed to: ${WEBHOOK_FIELDS.join(',')}`);
        }
      } catch (err: any) {
        const metaErr = err.response?.data?.error;
        console.error('[WEBHOOK SUBSCRIBE FAILED]', JSON.stringify(metaErr || err.message));
        warnings.push(
          `Automatic webhook subscription failed${metaErr?.message ? `: ${metaErr.message}` : ''}. ` +
          'Real-time DM and comment automation will not work until this succeeds. ' +
          'This usually means the pages_manage_metadata permission was not granted.'
        );
      }

      // Report which of the permissions this integration depends on were actually granted,
      // instead of letting the user discover a half-working connection later.
      const missingScopes = await this.findMissingScopes(longLivedUserToken, APP_ID, APP_SECRET);
      if (missingScopes.length > 0) {
        warnings.push(`Missing Meta permissions: ${missingScopes.join(', ')}.`);
      }

      // Clear any stale "reconnect required" flag now that fresh credentials are stored.
      await this.setConnectionHealth(companyId, null);

      return {
        Success: true,
        Data: {
          business_id: igBusinessId,
          page_name: targetPage.name,
          warnings,
          missing_scopes: missingScopes
        }
      };

    } catch (error: any) {
      console.error('[CONNECT FAILED]', error);
      if (error.response?.data?.error?.message) {
        throw new Error(`Meta API Error: ${error.response.data.error.message}`);
      }
      throw error;
    }
  }

  /**
   * Returns the REQUIRED_SCOPES the app user did NOT grant, by inspecting the token with
   * debug_token. Returns [] when the check itself cannot be performed, so a transient
   * Graph failure never blocks an otherwise valid connection.
   */
  private async findMissingScopes(userToken: string, appId: string, appSecret: string): Promise<string[]> {
    try {
      const res = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/debug_token`, {
        params: { input_token: userToken, access_token: `${appId}|${appSecret}` }
      });
      const granted: string[] = res.data?.data?.scopes || [];
      if (granted.length === 0) return [];
      return REQUIRED_SCOPES.filter(s => !granted.includes(s));
    } catch (err: any) {
      console.warn('[SCOPE CHECK] Could not inspect granted scopes:', err.response?.data?.error?.message || err.message);
      return [];
    }
  }

  /**
   * Records whether a workspace's Meta connection needs attention, so the dashboard can
   * tell the user to reconnect instead of silently failing. Kept in Redis to avoid a
   * schema change; absence simply means "healthy".
   */
  private async setConnectionHealth(companyId: string, state: { status: string; detail: string } | null) {
    const key = `ig_conn_health:${companyId}`;
    try {
      if (state === null) {
        await this.redisClient.del(key);
      } else {
        await this.redisClient.set(key, JSON.stringify({ ...state, at: new Date().toISOString() }));
      }
    } catch (err: any) {
      console.warn('[CONN HEALTH] Could not record connection health:', err.message);
    }
  }

  private async getConnectionHealth(companyId: string): Promise<{ status: string; detail: string; at: string } | null> {
    try {
      const raw = await this.redisClient.get(`ig_conn_health:${companyId}`);
      return raw ? JSON.parse(raw) : null;
    } catch (err: any) {
      console.warn('[CONN HEALTH] Could not read connection health:', err.message);
      return null;
    }
  }

  /** Called by the token monitor when Meta reports a token as revoked or expired. */
  async markConnectionRevoked(companyId: string, detail: string) {
    await this.setConnectionHealth(companyId, { status: 'reconnect_required', detail });
  }

  async disconnectInstagramAccount(companyId: string) {
    console.log(`[DISCONNECT] Unlinking Instagram for Company: ${companyId}`);
    const company = await CompanyTable.findOne({ where: { id: companyId as any } });
    if (!company) throw new Error('Company not found');
    
    // Unsubscribe the app from the Facebook Page webhooks
    if (company.instagram_page_id && company.instagram_access_token) {
      try {
        await axios.delete(`https://graph.facebook.com/${GRAPH_VERSION}/${company.instagram_page_id}/subscribed_apps`, {
          params: { access_token: company.instagram_access_token }
        });
      } catch (err: any) {
        console.warn('[DISCONNECT] Could not unsubscribe from webhooks:', err.response?.data?.error?.message || err.message);
      }
    }

    company.instagram_business_id = null as any;
    company.instagram_page_id = null as any;
    company.instagram_access_token = null as any;
    company.instagram_username = null as any;
    await company.save();
    
    return { Success: true };
  }

  /**
   * Honours Meta's data-deletion callback: removes the Instagram-derived personal data
   * (leads, conversation history, story context) for every workspace the given Meta user
   * authorised, and discards the stored credentials.
   *
   * Returns a confirmation code Meta surfaces to the user. The code is recorded in Redis
   * so a status lookup can confirm the request was genuinely processed.
   */
  async handleMetaDataDeletion(metaUserId: string) {
    const confirmationCode = `DEL-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;

    const companies = await CompanyTable.find({ where: { meta_user_id: metaUserId } });

    if (companies.length === 0) {
      // Either the user never connected, or they connected before meta_user_id was
      // recorded. Say so plainly rather than implying data was deleted.
      console.warn(
        `[DATA DELETION] No workspace is mapped to Meta user ${metaUserId}. ` +
        'Nothing to delete. If this account connected before meta_user_id was captured, ' +
        'it must be resolved manually via the documented email process.'
      );
    }

    let deletedLeads = 0;
    let deletedMessages = 0;

    for (const company of companies) {
      const msgResult = await instagram_message.delete({ company_id: company.id });
      deletedMessages += msgResult.affected || 0;

      await story_context.delete({ company_id: company.id });

      const leadResult = await instagram_lead.delete({ company_id: company.id });
      deletedLeads += leadResult.affected || 0;

      // Revoke and discard the Meta credentials for this workspace.
      await this.disconnectInstagramAccount(company.id).catch(err =>
        console.error(`[DATA DELETION] Disconnect failed for company ${company.id}:`, err.message)
      );

      await CompanyTable.update(company.id, { meta_user_id: null as any });
    }

    try {
      await this.redisClient.set(
        `meta_deletion:${confirmationCode}`,
        JSON.stringify({
          meta_user_id: metaUserId,
          companies: companies.map(c => c.id),
          deleted_leads: deletedLeads,
          deleted_messages: deletedMessages,
          completed_at: new Date().toISOString()
        }),
        'EX',
        90 * 24 * 60 * 60
      );
    } catch (err: any) {
      console.error('[DATA DELETION] Could not record the confirmation code:', err.message);
    }

    console.log(
      `[DATA DELETION] ${confirmationCode}: ${companies.length} workspace(s), ` +
      `${deletedLeads} lead(s), ${deletedMessages} message(s) removed.`
    );

    return { confirmation_code: confirmationCode, workspaces: companies.length };
  }

  /**
   * Handles Meta's deauthorization callback. The token is already dead at this point,
   * so the stored copy is cleared; CRM records are kept because the business may still
   * be a paying customer who simply reconnects. Full erasure goes through
   * handleMetaDataDeletion.
   */
  async handleMetaDeauthorization(metaUserId: string) {
    const companies = await CompanyTable.find({ where: { meta_user_id: metaUserId } });
    for (const company of companies) {
      await CompanyTable.update(company.id, {
        instagram_access_token: null as any,
        instagram_business_id: null as any,
        instagram_page_id: null as any,
        instagram_username: null as any
      });
      console.log(`[DEAUTHORIZE] Cleared Instagram credentials for company ${company.id}.`);
    }
    return { workspaces: companies.length };
  }

  /**
   * Self-serve erasure for the in-app "Delete Account & Purge Data" action, matching what
   * the published data-deletion instructions promise.
   */
  async purgeCompanyData(companyId: string) {
    const company = await CompanyTable.findOne({ where: { id: companyId as any } });
    if (!company) throw new Error('Workspace not found');

    if (company.instagram_access_token) {
      await this.disconnectInstagramAccount(companyId).catch(err =>
        console.error(`[PURGE] Disconnect failed for company ${companyId}:`, err.message)
      );
    }

    const msgResult = await instagram_message.delete({ company_id: companyId });
    await story_context.delete({ company_id: companyId });
    await comment_trigger.delete({ company_id: companyId });
    await knowledge_base.delete({ company_id: companyId });
    const leadResult = await instagram_lead.delete({ company_id: companyId });

    await CompanyTable.update(companyId, {
      meta_user_id: null as any,
      instagram_access_token: null as any,
      instagram_business_id: null as any,
      instagram_page_id: null as any,
      instagram_username: null as any,
      status: false as any
    });

    console.log(
      `[PURGE] Company ${companyId}: removed ${leadResult.affected || 0} lead(s) and ` +
      `${msgResult.affected || 0} message(s); workspace deactivated.`
    );

    return {
      Success: true,
      Data: {
        deleted_leads: leadResult.affected || 0,
        deleted_messages: msgResult.affected || 0
      }
    };
  }

  /**
   * Claims a message id exactly once, so a Meta webhook retry cannot produce a second
   * reply. Backed by Redis rather than process memory: the in-memory Set was lost on every
   * restart and was not shared between instances, so duplicates slipped through in both
   * cases. Falls back to the in-memory set if Redis is unreachable.
   */
  private async claimMessageId(messageId: string): Promise<boolean> {
    try {
      const claimed = await this.redisClient.set(`ig_mid_seen:${messageId}`, '1', 'EX', 7 * 24 * 60 * 60, 'NX');
      return claimed === 'OK';
    } catch (err: any) {
      console.warn('[DEDUPE] Redis unavailable, falling back to in-memory set:', err.message);
      if (this.processedMids.has(messageId)) return false;
      this.processedMids.add(messageId);
      if (this.processedMids.size > this.CACHE_LIMIT) {
        const iterator = this.processedMids.values();
        this.processedMids.delete(iterator.next().value);
      }
      return true;
    }
  }

  async processIncomingMessage(input: InstagramMessageContext | string, text?: string, messageId?: string, igBusinessId?: string, skipDedupe = false, storyInfo?: { id: string, url?: string }): Promise<InstagramActionResponse | void> {
    if (messageId && !skipDedupe) {
      const isNew = await this.claimMessageId(messageId);
      if (!isNew) {
        console.log(`[DEDUPE] Duplicate delivery for MID ${messageId}; ignoring.`);
        return;
      }
    }

    // If the controller couldn't provide a sender ID/text (e.g. message_edit), we fetch it now
    if (typeof input === 'string' && input === 'FETCH_PENDING' && messageId) {
      console.log(`[RESOLVE] Fetching real content for MID: ${messageId}`);
      const company = await CompanyTable.findOne({ where: { instagram_business_id: igBusinessId } });
      const details = await this.fetchMessageDetails(messageId, company?.instagram_access_token);

      if (details && details.from) {
        // If the sender ID matches the Page's Business ID, it's an echo of our own message.
        if (details.from.id === igBusinessId) {
          console.log(`[RESOLVE] Skipping echo message (Page's own message) for MID: ${messageId}`);
          return;
        }

        input = details.from.id;
        text = details.message;
        console.log(`[RESOLVE] Success! Sender: ${input}, Text: "${text}"`);
      } else {
        console.error(`[RESOLVE] Failed to resolve message details for MID: ${messageId}`);
        return;
      }
    }

    const company = igBusinessId
      ? await CompanyTable.findOne({ where: { instagram_business_id: igBusinessId } })
      : (typeof input !== 'string' && input?.company_id)
        ? await CompanyTable.findOne({ where: { id: input.company_id } })
        : null;
    const companyId = company?.id || (typeof input !== 'string' ? input?.company_id : undefined);

    let context: InstagramMessageContext;
    if (typeof input === 'string') {
      context = {
        instagram_handle: input,
        customer_name: 'Customer',
        message_text: text || '',
        company_id: companyId,
        last_message_time: new Date(),
        product_context: [],
        conversation_history: [],
        tags: [],
        lead_status: 'New',
        auto_reply_settings: { is_enabled: true, min_delay_ms: 1000, max_delay_ms: 3000, allow_ai_override: true }
      };
    } else {
      context = { ...input, company_id: companyId };
    }

    if (company) {
      // 1. Expiration Check
      if (company.plan !== 'Free' && company.plan_expires_at && new Date() > new Date(company.plan_expires_at)) {
        console.log(`[BILLING] Company ${companyId} plan expired. Downgrading to Free.`);
        company.plan = 'Free';
        company.plan_expires_at = null;
        await CompanyTable.update(companyId, { plan: 'Free', plan_expires_at: null });
      }

      // 2. AI Usage Check
      const currentPlan = company.plan || 'Free';
      const limits = PLAN_LIMITS[currentPlan] || PLAN_LIMITS.Free;
      
      if (company.monthly_ai_usage >= limits.aiMessagesLimit) {
        console.warn(`[LIMIT EXCEEDED] Company ${companyId} hit AI usage limit of ${limits.aiMessagesLimit}`);
        if (company.instagram_access_token) {
          await this.sendInstagramMessage(
            context.instagram_handle,
            "Automated AI responses are temporarily offline due to usage limits.",
            company.instagram_access_token
          );
        }
        return;
      }
    }

    let lead = await instagram_lead.findOne({ where: { instagram_handle: context.instagram_handle, company_id: companyId } });

    if (!lead) {
      // Check Active Contacts Limit
      const currentPlan = company?.plan || 'Free';
      const limits = PLAN_LIMITS[currentPlan] || PLAN_LIMITS.Free;

      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const activeContactsCount = await instagram_lead.count({
        where: {
          company_id: companyId,
          created_on: MoreThan(startOfMonth)
        }
      });

      if (activeContactsCount >= limits.activeContactsLimit) {
        console.warn(`[LIMIT EXCEEDED] Company ${companyId} has reached the active contact limit of ${limits.activeContactsLimit} for the '${currentPlan}' plan.`);
        if (company?.instagram_access_token) {
          await this.sendInstagramMessage(
            context.instagram_handle,
            "Automated responses are temporarily offline due to channel capacity limits.",
            company.instagram_access_token
          );
        }
        return;
      }

      lead = new instagram_lead();
      lead.company_id = companyId;
      lead.instagram_handle = context.instagram_handle;
      lead.customer_name = `User_${context.instagram_handle.slice(-4)}`;
      lead.lead_status = 'New';

      try {
        if (company?.instagram_access_token) {
          const profileData = await this.fetchUserProfile(context.instagram_handle, company.instagram_access_token);
          if (profileData) {
            if (profileData.name) lead.customer_name = profileData.name;
            if (profileData.username) lead.instagram_username = profileData.username;
            if (profileData.profile_pic) lead.profile_pic_url = profileData.profile_pic;
          }
        }
      } catch (e: any) {
        console.error('[IG PROFILE ERROR] Could not fetch profile details:', e.message);
      }

      lead.created_by_id = '00000000-0000-0000-0000-000000000000';
      lead.created_on = new Date();
      await lead.save();

      // Send Welcome Message if configured
      if (company?.welcome_message) {
        let textToSend = company.welcome_message;
        const limits = PLAN_LIMITS[company?.plan || 'Free'] || PLAN_LIMITS.Free;
        if (limits.hasBranding) {
          textToSend += "\n\n⚡ Powered by Flazly";
        }
        await this.sendInstagramMessage(lead.instagram_handle, textToSend, company.instagram_access_token);
        await this.logOutboundMessage(lead, { reply: textToSend, action: 'welcome' } as any);
      }
    } else {
      // If existing lead is missing username or profile pic, refresh in background
      if ((!lead.profile_pic_url || !lead.instagram_username) && company?.instagram_access_token) {
        this.fetchUserProfile(lead.instagram_handle, company.instagram_access_token).then(async (profileData) => {
          if (profileData) {
            let updated = false;
            if (profileData.name && profileData.name !== lead.customer_name) {
              lead.customer_name = profileData.name;
              updated = true;
            }
            if (profileData.username && profileData.username !== lead.instagram_username) {
              lead.instagram_username = profileData.username;
              updated = true;
            }
            if (profileData.profile_pic && profileData.profile_pic !== lead.profile_pic_url) {
              lead.profile_pic_url = profileData.profile_pic;
              updated = true;
            }
            if (updated) {
              await lead.save();
              this.instagramGateway.emitNewMessage({ company_id: companyId, lead });
            }
          }
        }).catch(() => undefined);
      }

      // Reset follow-up status when user replies so they can be followed up again if they go cold later
      if (lead.follow_up_sent) {
        lead.follow_up_sent = false;
        await lead.save();
      }
    }

    // Process story reply OCR if storyInfo is present
    if (storyInfo && storyInfo.id && company) {
      try {
        console.log(`[STORY REPLY DETECTED] Story ID: ${storyInfo.id}`);
        // 1. Check if we already have story_context saved
        let sc = await story_context.findOne({ where: { instagram_story_id: storyInfo.id, company_id: companyId } });
        if (!sc) {
          console.log(`[STORY REPLY] Context not found. Fetching media from Meta...`);
          let storyMediaUrl = storyInfo.url;
          
          // Fetch the real media_url from Meta Graph API
          if (company.instagram_access_token) {
            try {
              const res = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/${storyInfo.id}`, {
                params: {
                  fields: 'media_url,media_type',
                  access_token: company.instagram_access_token
                }
              });
              if (res.data?.media_url) {
                storyMediaUrl = res.data.media_url;
                console.log(`[STORY REPLY] Successfully retrieved Meta media URL: ${storyMediaUrl}`);
              }
            } catch (err: any) {
              console.error('[STORY REPLY ERROR] Failed to fetch story details from Graph API:', err.response?.data || err.message);
            }
          }

          if (storyMediaUrl) {
            // Download & OCR
            const ocrText = await this.ocrService.extractTextFromUrl(storyMediaUrl);
            if (ocrText && ocrText.trim().length > 0) {
              // Analyze with LLM to get structured JSON
              const structuredData = await this.aiService.analyzeStoryOcrText(ocrText);
              
              sc = new story_context();
              sc.company_id = companyId;
              sc.instagram_story_id = storyInfo.id;
              sc.story_media_url = storyMediaUrl;
              sc.ocr_text = ocrText;
              sc.structured_data = structuredData;
              sc.created_by_id = '00000000-0000-0000-0000-000000000000';
              sc.created_on = new Date();
              await sc.save();
              console.log(`[STORY REPLY] Saved new story context:`, JSON.stringify(structuredData));
            }
          }
        } else {
          console.log(`[STORY REPLY] Existing story context found:`, JSON.stringify(sc.structured_data));
        }

        if (sc) {
          lead.last_story_context_id = sc.id;
          await lead.save();
        }
      } catch (err: any) {
        console.error('[STORY OCR PROCESS ERROR] Failed in OCR story flow:', err.message);
      }
    }

    const inboundMsg = new instagram_message();
    inboundMsg.lead_id = lead.id;
    inboundMsg.message_text = context.message_text;
    inboundMsg.direction = 'Inbound';
    inboundMsg.created_by_id = '00000000-0000-0000-0000-000000000000';
    inboundMsg.created_on = new Date();
    inboundMsg.company_id = companyId;
    await inboundMsg.save();

    // -- 2. STORY MENTION AUTOMATION --
    if (context.message_text.startsWith('[STORY_MENTION]')) {
      console.log(`[STORY MENTION DETECTED] for company ${companyId}`);
      if (company?.story_mention_enabled && company.story_mention_message) {
        // Send auto-reply
        const currentPlan = company?.plan || 'Free';
        const limits = PLAN_LIMITS[currentPlan] || PLAN_LIMITS.Free;
        let textToSend = company.story_mention_message;
        if (limits.hasBranding) {
          textToSend += "\n\n⚡ Powered by Flazly";
        }
        
        await this.logOutboundMessage(lead, {
          reply: textToSend,
          action: 'story_mention_auto_reply',
          notes: 'Auto-reply to story mention.'
        } as any);
        await this.sendInstagramMessage(lead.instagram_handle, textToSend, company.instagram_access_token);
        
        // Boost score slightly for engagement
        lead.lead_score = (lead.lead_score || 0) + 2;
        await lead.save();
        return;
      } else {
        return;
      }
    }
    this.instagramGateway.emitNewMessage({
      id: inboundMsg.id,
      lead_id: inboundMsg.lead_id,
      company_id: inboundMsg.company_id,
      message_text: inboundMsg.message_text,
      direction: inboundMsg.direction,
      created_on: inboundMsg.created_on,
      lead
    });

    // --- AUTOMATION SUPPRESSION ---
    // Everything above persists the inbound message and pushes it to the agent's inbox.
    // Everything below generates an automated reply, which must not happen when a human
    // is handling the conversation or the business has switched automation off.
    //
    // This is the substance of the human-agent handoff: without it the AI keeps replying
    // over the top of the agent, which is neither a credible handoff nor something Meta
    // would accept as a Human Agent demonstration.
    if (lead.human_agent_active) {
      console.log(`[HANDOFF] Lead ${lead.id} is owned by agent ${lead.assigned_agent_id}; suppressing automation.`);
      return;
    }

    if (company && company.auto_reply_enabled === false) {
      console.log(`[AUTOMATION OFF] Company ${companyId} has auto-reply disabled; suppressing automation.`);
      return;
    }

    // Handle Image Messages (Simple Approach)
    if (context.message_text.startsWith('[IMAGE]')) {
      const currentPlan = company?.plan || 'Free';
      const limits = PLAN_LIMITS[currentPlan] || PLAN_LIMITS.Free;
      let replyText = "I received your image! Let me connect you with a human to check it.";
      if (limits.hasBranding) {
        replyText += "\n\n⚡ Powered by Flazly";
      }
      const handoffResponse: any = {
        reply: replyText,
        action: 'human_required',
        status_update: 'Handoff',
        notes: 'User sent an image'
      };

      lead.lead_status = 'Handoff';
      await lead.save();

      await this.logOutboundMessage(lead, handoffResponse as any);
      await this.sendInstagramMessage(lead.instagram_handle, handoffResponse.reply, company?.instagram_access_token);
      return handoffResponse;
    }

    // 1. Check for Direct FAQ Match (Fuzzy Word Match)
    // NOTE: This only triggers for specific, substantial queries. Greetings and short messages
    // are always routed to the LLM for a natural conversational response.
    const knowledgeItems = await knowledge_base.find({ where: { company_id: companyId } });
    console.log(`[FAQ DEBUG] Checking ${knowledgeItems.length} items in Brain Base for company ${companyId}`);

    const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const queryWords = normalize(context.message_text).split(' ').filter(w => w.length >= 3); // Only consider words with 3+ chars
    console.log(`[FAQ DEBUG] Normalized Query Words: ${JSON.stringify(queryWords)}`);

    // Skip FAQ shortcut for greetings and very short messages — let the LLM handle them naturally
    const greetings = ['hi', 'hey', 'hello', 'hii', 'hiii', 'yo', 'yoo', 'sup', 'hai', 'helo', 'vanakkam', 'namaste', 'thanks', 'thank', 'ok', 'okay', 'cool', 'bye', 'good', 'morning', 'evening', 'night'];
    const rawNormalized = normalize(context.message_text);
    const isGreeting = greetings.includes(rawNormalized) || queryWords.length === 0;

    if (!isGreeting && queryWords.length >= 1) {
      for (const item of knowledgeItems) {
        const titleWords = normalize(item.title).split(' ').filter(w => w !== 'pdf' && w !== 'docx' && w !== 'txt' && w !== 'faq' && w.length >= 3);
        if (titleWords.length === 0) continue;

        // Check if words in the FAQ title exist in the user's message (fuzzy)
        // Require exact word match (not substring) to prevent false positives
        const matchCount = titleWords.filter(tw => queryWords.some(qw => qw === tw || (qw.length >= 4 && tw.length >= 4 && (qw.includes(tw) || tw.includes(qw))))).length;
        const matchPercentageTitle = matchCount / titleWords.length;
        const matchPercentageQuery = matchCount / queryWords.length;

        console.log(`[FAQ DEBUG] Comparing with "${item.title}" | Title Match: ${Math.round(matchPercentageTitle * 100)}% | Query Match: ${Math.round(matchPercentageQuery * 100)}%`);

        // Match only if BOTH title match is strong AND query match is strong
        if (matchPercentageTitle >= 0.65 && matchPercentageQuery >= 0.5 && matchCount >= 1) {
          console.log(`[FAQ MATCH] Found strong match: ${item.title}`);
          
          // FAQ matched — but DON'T send raw content. Let the LLM handle it naturally.
          // The knowledge base context will be injected into the LLM prompt automatically.
          console.log(`[FAQ] Routing matched FAQ "${item.title}" through LLM for natural response.`);
          break; // Let it fall through to the LLM call below
        }
      }
    } else {
      console.log(`[FAQ SKIP] Greeting or short message detected ("${rawNormalized}"). Routing to LLM.`);
    }

    // 3. Preprocess Message
    const normalizedMessage = context.message_text.toLowerCase().trim();

    // 3.5 Execute Playbook Triggers (Deterministic Bypass)
    const playbookSteps = company?.playbook_steps || [];
    if (playbookSteps.length > 0) {
      let currentTriggerMatched = false;
      let matchedActions: string[] = [];
      let playbookTitle = '';

      for (let i = 0; i < playbookSteps.length; i++) {
        const step = playbookSteps[i];
        
        if (step.type === 'trigger') {
          // If we already matched a trigger and collected its actions, we stop evaluating further triggers
          // This keeps it to the first matching trigger block
          if (matchedActions.length > 0) break;

          const keywords = step.value.split(',').map((k: string) => k.toLowerCase().trim()).filter((k: string) => k.length > 0);
          currentTriggerMatched = keywords.some((kw: string) => normalizedMessage.includes(kw));
        }
        
        if (step.type === 'action' && currentTriggerMatched) {
          matchedActions.push(step.value);
          if (!playbookTitle) playbookTitle = step.title;
        }
      }

      if (matchedActions.length > 0) {
        console.log(`[PLAYBOOK EXECUTED] Trigger matched! Executing ${matchedActions.length} actions.`);
        
        // Combine multiple actions into a single multi-line message to avoid rate limits
        let combinedText = matchedActions.join('\n\n');
        
        const currentPlan = company?.plan || 'Free';
        const limits = PLAN_LIMITS[currentPlan] || PLAN_LIMITS.Free;
        if (limits.hasBranding) {
          combinedText += "\n\n⚡ Powered by Flazly";
        }

        const directResponse: any = {
          reply: combinedText,
          action: 'playbook_automated',
          status_update: 'Qualified',
          notes: `Executed Playbook Action: ${playbookTitle} (+${matchedActions.length - 1} more)`
        };

        lead.is_qualified = true;
        lead.lead_status = 'Hot';
        lead.lead_score = Math.max(lead.lead_score || 0, 8); // boost score
        await lead.save();

        await this.logOutboundMessage(lead, directResponse as any);
        await this.sendInstagramMessage(lead.instagram_handle, combinedText, company?.instagram_access_token);
        
        return directResponse;
      }
    }

    // 4. Rule-Based Scoring
    let rule_score = 0;
    const leadRules = company?.lead_rules || { 
      keywords: ['price', 'size', 'available', 'buy', 'order', 'cost', 'shipping', 'delivery', 'stock'], 
      score_threshold: 3 
    };
    
    for (const kw of leadRules.keywords || []) {
      if (normalizedMessage.includes(kw.toLowerCase())) {
        if (kw.toLowerCase() === 'book' || kw.toLowerCase() === 'appointment') rule_score += 3;
        else rule_score += 2;
      }
    }

    // Trigger typing indicator immediately before the AI starts "thinking"
    await this.sendSenderAction(lead.instagram_handle, 'typing_on', company?.instagram_access_token);

    // 5. Dynamic AI Classification
    const aiResponse = await this.aiService.generateAiReply(context.message_text, lead, companyId);

    if (aiResponse.reply) {
      // Decrement stock if order confirmed
      if (aiResponse.confirmed_order && aiResponse.confirmed_order.sku) {
        try {
          const orderSku = aiResponse.confirmed_order.sku;
          const orderQty = parseInt(aiResponse.confirmed_order.quantity, 10) || 1;
          const orderSize = aiResponse.confirmed_order.size;
          const orderColor = aiResponse.confirmed_order.color;
          console.log(`[ORDER CONFIRMED] Decrementing stock for SKU: ${orderSku}, Qty: ${orderQty}, Size: ${orderSize || 'N/A'}, Color: ${orderColor || 'N/A'}`);
          await this.productCatalogService.decrementStock(companyId, orderSku, orderQty, { size: orderSize, color: orderColor });
        } catch (err: any) {
          console.error('[ORDER STOCK DECREMENT ERROR]', err.message);
        }
      }
      // 6. Combine Logic (Decision Engine)
      const ai_confidence = parseFloat(aiResponse.confidence) || 0;
      const final_score = Math.min(10, rule_score + (ai_confidence * 7)); // Boost AI influence on score
      const threshold = leadRules.score_threshold || 3;

      const isLead = final_score >= threshold || aiResponse.lead === 'yes';

      // 7. Update User State
      lead.lead_score = final_score;
      if (isLead) {
        lead.lead_status = 'Hot';
        lead.is_qualified = true;
      }
      
      if (aiResponse.tags) lead.tags = aiResponse.tags;
      if (aiResponse.notes) lead.notes = aiResponse.notes;
      if (aiResponse.summary) lead.conversation_summary = aiResponse.summary;
      if (aiResponse.intent) lead.last_intent = aiResponse.intent;
      await lead.save();

      // 8. Trigger Actions
      if (isLead) {
        console.log(`[LEAD DETECTED] Score: ${final_score}. Intent: ${aiResponse.intent}. Notifying CRM/Business...`);
        // Notification logic would go here
      } else {
        console.log(`[NOT LEAD] Score: ${final_score}. Continuing auto-reply...`);
      }

      // 9. Smart Auto-Reply
      let textToSend = aiResponse.reply;
      const currentPlan = company?.plan || 'Free';
      const limits = PLAN_LIMITS[currentPlan] || PLAN_LIMITS.Free;
      if (limits.hasBranding) {
        textToSend += "\n\n⚡ Powered by Flazly";
      }
      aiResponse.reply = textToSend;

      // Simulate additional human typing latency (2 seconds)
      await new Promise(resolve => setTimeout(resolve, 2000));

      await this.logOutboundMessage(lead, aiResponse);
      await this.sendInstagramMessage(lead.instagram_handle, textToSend, company?.instagram_access_token);
      
      // 10. Increment AI Usage
      if (company) {
        const usage = aiResponse._usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
        console.log(`[TOKEN ANALYTICS] Company: ${companyId} | Prompt: ${usage.prompt_tokens} | Completion: ${usage.completion_tokens} | Total: ${usage.total_tokens}`);

        company.monthly_ai_usage = (company.monthly_ai_usage || 0) + 1;
        await CompanyTable.update(companyId, { monthly_ai_usage: company.monthly_ai_usage });
        
        // Track consumption limits and trigger proactive alerting
        await this.checkAndSendUsageAlert(company, limits);
      }
    }

    return aiResponse;
  }

  private async checkAndSendUsageAlert(company: any, limits: any) {
    if (!company || !company.email) return;

    const usage = company.monthly_ai_usage || 0;
    const limit = limits.aiMessagesLimit;
    if (limit <= 0) return;

    const percent = (usage / limit) * 100;
    const currentMonth = company.ai_usage_reset_month || new Date().toISOString().slice(0, 7);

    // 100% Exceeded alert
    if (percent >= 100) {
      const key = `ai_usage_alert_100:${company.id}:${currentMonth}`;
      let sent: string | null = null;
      try {
        sent = await this.redisClient.get(key);
        if (!sent) {
          await this.redisClient.set(key, 'true', 'EX', 30 * 24 * 60 * 60); // 30 days expiry
        }
      } catch (err: any) {
        console.warn('[ALERT 100%] Redis unavailable, skipping duplicate check:', err.message);
      }
      if (!sent) {
        await this.mailerService.SendMail({
          to: company.email,
          subject: `[ALERT] AI Response Limits Reached - ${company.name}`,
          template: `Hello,\n\nYour company "${company.name}" has reached 100% of its monthly AI messaging limits (${usage}/${limit} messages) for the '${company.plan}' plan.\n\nAutomated AI responses are temporarily offline until the counter resets or you upgrade your plan.\n\nBest regards,\nFlazly Team`,
          context: {},
          html: false
        });
        console.log(`[ALERT 100%] Sent usage limit exhausted alert to ${company.email}`);
      }
    }
    // 80% Warning alert
    else if (percent >= 80) {
      const key = `ai_usage_alert_80:${company.id}:${currentMonth}`;
      let sent: string | null = null;
      try {
        sent = await this.redisClient.get(key);
        if (!sent) {
          await this.redisClient.set(key, 'true', 'EX', 30 * 24 * 60 * 60); // 30 days expiry
        }
      } catch (err: any) {
        console.warn('[ALERT 80%] Redis unavailable, skipping duplicate check:', err.message);
      }
      if (!sent) {
        await this.mailerService.SendMail({
          to: company.email,
          subject: `[WARNING] AI Response Limit approaching 80% - ${company.name}`,
          template: `Hello,\n\nYour company "${company.name}" has used ${usage} out of ${limit} of its monthly AI messaging limits (80% reached) for the '${company.plan}' plan.\n\nTo ensure uninterrupted service, you can upgrade your plan in the billing settings.\n\nBest regards,\nFlazly Team`,
          context: {},
          html: false
        });
        console.log(`[ALERT 80%] Sent usage approaching 80% warning to ${company.email}`);
      }
    }
  }



  private async fetchUserProfile(instagramId: string, token: string): Promise<{ name?: string; username?: string; profile_pic?: string } | null> {
    try {
      const res = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/${instagramId}`, {
        params: { fields: 'name,username,profile_pic', access_token: token }
      });
      return res.data;
    } catch (e) {
      // If full fields fail (e.g. permission limits in dev mode), fallback to name
      try {
        const fallbackRes = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/${instagramId}`, {
          params: { fields: 'name', access_token: token }
        });
        return fallbackRes.data;
      } catch (err) {
        return null;
      }
    }
  }

  private async fetchMessageDetails(mid: string, token: string) {
    try {
      const res = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/${mid}`, {
        params: { fields: 'from,message', access_token: token }
      });
      return res.data;
    } catch (e: any) {
      console.error('[IG FETCH ERROR] Failed to fetch message details:', e.response?.data || e.message);
      return null;
    }
  }

  private async logOutboundMessage(lead: instagram_lead, response: InstagramActionResponse) {
    const outboundMsg = new instagram_message();
    outboundMsg.lead_id = lead.id;
    outboundMsg.message_text = response.reply;
    outboundMsg.direction = 'Outbound';
    // Mark every automated reply so it is never mistaken for a human agent message.
    outboundMsg.action_taken = (response as any)?.action ? `AI_${(response as any).action}` : 'AI_REPLY';
    outboundMsg.ai_notes = (response as any)?.notes || null;
    outboundMsg.created_by_id = '00000000-0000-0000-0000-000000000000';
    outboundMsg.created_on = new Date();
    outboundMsg.company_id = lead.company_id;
    await outboundMsg.save();

    // Notify the UI via WebSocket
    this.instagramGateway.emitNewMessage({
      id: outboundMsg.id,
      lead_id: outboundMsg.lead_id,
      company_id: outboundMsg.company_id,
      message_text: outboundMsg.message_text,
      direction: outboundMsg.direction,
      created_on: outboundMsg.created_on,
      lead
    });

    lead.last_message_time = new Date();
    await lead.save();
  }

  async getAllLeads(companyId: string, qualifiedOrQuery?: boolean | LeadsListQuery) {
    const isQueryObject = typeof qualifiedOrQuery === 'object' && qualifiedOrQuery !== null;
    const query: LeadsListQuery | undefined = isQueryObject ? qualifiedOrQuery : undefined;

    let isQualified: boolean | undefined = typeof qualifiedOrQuery === 'boolean' ? qualifiedOrQuery : undefined;
    if (query?.qualified === 'true') isQualified = true;
    if (query?.qualified === 'false') isQualified = false;

    const parsed = parsePaginationQuery(query, {
      defaultLimit: 20,
      maxLimit: 100,
      allowedSortFields: ['last_message_time', 'lead_score', 'created_on', 'customer_name'] as const,
      defaultSortBy: 'last_message_time',
      defaultSortOrder: 'DESC',
    });

    const hasServerFiltering =
      parsed.isPaginated ||
      Boolean(parsed.search) ||
      Boolean(query?.status && query.status !== 'All') ||
      Boolean(query?.filter && query.filter !== 'all');

    if (!companyId) {
      return hasServerFiltering
        ? {
            items: [],
            pagination: buildPaginationMeta(parsed.page, parsed.limit, 0),
            counts: { All: 0, New: 0, Hot: 0, Needs_Human: 0, Handoff: 0, Buyer: 0, Lost: 0, all: 0, needs_you: 0, assistant: 0 },
          }
        : [];
    }

    const qb = instagram_lead.createQueryBuilder('l')
      .addSelect('l.created_on')
      .where('l.company_id = :companyId', { companyId });

    if (isQualified === true) qb.andWhere('l.is_qualified = true');
    if (isQualified === false) qb.andWhere('l.is_qualified = false');

    if (query?.status && query.status !== 'All') {
      qb.andWhere('l.lead_status = :leadStatus', { leadStatus: query.status });
    }

    if (query?.filter === 'needs_you') {
      qb.andWhere("l.lead_status = 'Needs_Human'");
    } else if (query?.filter === 'assistant') {
      qb.andWhere('l.human_agent_active = false');
    }

    if (parsed.search) {
      qb.andWhere(
        "(l.customer_name ILIKE :q OR COALESCE(l.instagram_username, '') ILIKE :q OR l.instagram_handle ILIKE :q)",
        { q: `%${parsed.search}%` },
      );
    }

    const sortColumnMap: Record<'last_message_time' | 'lead_score' | 'created_on' | 'customer_name', string> = {
      last_message_time: 'l.last_message_time',
      lead_score: 'l.lead_score',
      created_on: 'l.created_on',
      customer_name: 'l.customer_name',
    };
    const sortExpr = sortColumnMap[parsed.sortBy];
    qb.orderBy(sortExpr, parsed.sortOrder);
    if (sortExpr !== 'l.created_on') {
      qb.addOrderBy('l.created_on', 'DESC');
    }

    let leads: instagram_lead[];
    let total = 0;

    if (hasServerFiltering) {
      qb.take(parsed.limit).skip(parsed.skip);
      const [rows, count] = await qb.getManyAndCount();
      leads = rows;
      total = count;
    } else {
      leads = await qb.getMany();
      total = leads.length;
    }

    // Asynchronously backfill missing profile pic or username for visible leads
    const missing = leads.filter(l => !l.profile_pic_url || !l.instagram_username).slice(0, 5);
    if (missing.length > 0) {
      CompanyTable.findOne({ where: { id: companyId as any } }).then(async (company) => {
        if (!company?.instagram_access_token) return;
        for (const ml of missing) {
          const profile = await this.fetchUserProfile(ml.instagram_handle, company.instagram_access_token);
          if (profile) {
            let changed = false;
            if (profile.name && profile.name !== ml.customer_name) { ml.customer_name = profile.name; changed = true; }
            if (profile.username && profile.username !== ml.instagram_username) { ml.instagram_username = profile.username; changed = true; }
            if (profile.profile_pic && profile.profile_pic !== ml.profile_pic_url) { ml.profile_pic_url = profile.profile_pic; changed = true; }
            if (changed) {
              await ml.save();
              this.instagramGateway.emitNewMessage({ company_id: companyId, lead: ml });
            }
          }
        }
      }).catch(() => undefined);
    }

    if (!hasServerFiltering) {
      return leads;
    }

    // Compute workspace-wide status and thread facet counts in SQL for tab pills.
    const countsQb = instagram_lead.createQueryBuilder('l')
      .select('COUNT(*)::int', 'total_all')
      .addSelect("COUNT(*) FILTER (WHERE l.lead_status = 'New')::int", 'New')
      .addSelect("COUNT(*) FILTER (WHERE l.lead_status = 'Hot')::int", 'Hot')
      .addSelect("COUNT(*) FILTER (WHERE l.lead_status = 'Needs_Human')::int", 'Needs_Human')
      .addSelect("COUNT(*) FILTER (WHERE l.lead_status = 'Handoff')::int", 'Handoff')
      .addSelect("COUNT(*) FILTER (WHERE l.lead_status = 'Buyer')::int", 'Buyer')
      .addSelect("COUNT(*) FILTER (WHERE l.lead_status = 'Lost')::int", 'Lost')
      .addSelect('COUNT(*) FILTER (WHERE l.human_agent_active = false)::int', 'assistant')
      .where('l.company_id = :companyId', { companyId });
    if (isQualified === true) countsQb.andWhere('l.is_qualified = true');
    if (isQualified === false) countsQb.andWhere('l.is_qualified = false');

    const rawCounts = await countsQb.getRawOne<Record<string, number>>();
    return {
      items: leads,
      pagination: buildPaginationMeta(parsed.page, parsed.limit, total),
      counts: {
        All: Number(rawCounts?.total_all ?? 0),
        New: Number(rawCounts?.New ?? 0),
        Hot: Number(rawCounts?.Hot ?? 0),
        Needs_Human: Number(rawCounts?.Needs_Human ?? 0),
        Handoff: Number(rawCounts?.Handoff ?? 0),
        Buyer: Number(rawCounts?.Buyer ?? 0),
        Lost: Number(rawCounts?.Lost ?? 0),
        all: Number(rawCounts?.total_all ?? 0),
        needs_you: Number(rawCounts?.Needs_Human ?? 0),
        assistant: Number(rawCounts?.assistant ?? 0),
      },
    };
  }

  async getDashboardSummary(companyId: string, query?: DashboardSummaryQuery) {
    const range = ['7d', '14d', '30d', '90d', 'all'].includes(String(query?.range))
      ? String(query?.range)
      : '7d';

    const parsed = parsePaginationQuery(query, {
      defaultLimit: 8,
      maxLimit: 50,
      allowedSortFields: ['priority', 'lead_score', 'last_message_time'] as const,
      defaultSortBy: 'priority',
      defaultSortOrder: 'DESC',
    });

    const daysMap: Record<string, number> = { '7d': 7, '14d': 14, '30d': 30, '90d': 90 };
    const rangeDays = daysMap[range] ?? null;
    const cutoffDate = rangeDays ? new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000) : null;

    // 1. KPI metrics + pipeline breakdown in SQL within the selected time window
    const kpiQb = instagram_lead.createQueryBuilder('l')
      .select('COUNT(*)::int', 'total_leads')
      .addSelect("COUNT(*) FILTER (WHERE l.lead_status != 'Lost')::int", 'open_conversations')
      .addSelect('COUNT(*) FILTER (WHERE l.human_agent_active = true)::int', 'with_human')
      .addSelect("COUNT(*) FILTER (WHERE l.lead_status = 'Buyer')::int", 'buyers')
      .where('l.company_id = :companyId', { companyId });
    if (cutoffDate) {
      kpiQb.andWhere('COALESCE(l.created_on, l.last_message_time) >= :cutoff', { cutoff: cutoffDate });
    }

    const pipelineQb = instagram_lead.createQueryBuilder('l')
      .select('l.lead_status', 'name')
      .addSelect('COUNT(*)::int', 'value')
      .where('l.company_id = :companyId', { companyId });
    if (cutoffDate) {
      pipelineQb.andWhere('COALESCE(l.created_on, l.last_message_time) >= :cutoff', { cutoff: cutoffDate });
    }
    pipelineQb.groupBy('l.lead_status').orderBy('value', 'DESC');

    // 2. Daily lead volume buckets for chart
    const dailyQb = instagram_lead.createQueryBuilder('l')
      .select("TO_CHAR(DATE_TRUNC('day', COALESCE(l.created_on, l.last_message_time)), 'YYYY-MM-DD')", 'day_key')
      .addSelect('COUNT(*)::int', 'leads')
      .where('l.company_id = :companyId', { companyId });
    if (cutoffDate) {
      dailyQb.andWhere('COALESCE(l.created_on, l.last_message_time) >= :cutoff', { cutoff: cutoffDate });
    }
    dailyQb.groupBy('day_key').orderBy('day_key', 'ASC');

    // 3. Paginated Needs-your-attention rows
    const attentionQb = instagram_lead.createQueryBuilder('l')
      .addSelect('l.created_on')
      .where('l.company_id = :companyId', { companyId });

    const attentionFilter = String(query?.attentionFilter || 'all');
    if (attentionFilter === 'needs_human') {
      attentionQb.andWhere("(l.lead_status = 'Needs_Human' OR l.human_agent_active = true)");
    } else if (attentionFilter === 'hot') {
      attentionQb.andWhere("(l.lead_status = 'Hot' OR l.lead_score >= 7)");
    } else if (attentionFilter === 'new') {
      attentionQb.andWhere("l.lead_status = 'New'");
    } else {
      attentionQb.andWhere("l.lead_status NOT IN ('Lost', 'Buyer')");
    }

    if (parsed.search) {
      attentionQb.andWhere(
        "(l.customer_name ILIKE :q OR COALESCE(l.instagram_username, '') ILIKE :q OR l.instagram_handle ILIKE :q)",
        { q: `%${parsed.search}%` },
      );
    }

    if (parsed.sortBy === 'lead_score') {
      attentionQb.orderBy('l.lead_score', parsed.sortOrder).addOrderBy('l.last_message_time', 'DESC');
    } else if (parsed.sortBy === 'last_message_time') {
      attentionQb.orderBy('l.last_message_time', parsed.sortOrder);
    } else {
      attentionQb
        .addSelect("CASE WHEN l.lead_status = 'Needs_Human' THEN 1 ELSE 0 END", 'needs_rank')
        .orderBy('needs_rank', 'DESC')
        .addOrderBy('l.lead_score', 'DESC')
        .addOrderBy('l.last_message_time', 'DESC');
    }

    const [rawKpi, rawPipeline, rawDaily, [attentionItems, attentionTotal]] = await Promise.all([
      kpiQb.getRawOne<{ total_leads: number; open_conversations: number; with_human: number; buyers: number }>(),
      pipelineQb.getRawMany<{ name: string; value: number }>(),
      dailyQb.getRawMany<{ day_key: string; leads: number }>(),
      attentionQb.take(parsed.limit).skip(parsed.skip).getManyAndCount(),
    ]);

    const leadsInPeriod = Number(rawKpi?.total_leads ?? 0);
    const buyers = Number(rawKpi?.buyers ?? 0);

    // Format time-series chart points cleanly from aggregated daily buckets
    const dailyMap = new Map(rawDaily.map((d) => [d.day_key, Number(d.leads) || 0]));
    const chartBuckets: { key: string; day: string; leads: number }[] = [];

    if (rangeDays !== null && rangeDays <= 30) {
      for (let i = rangeDays - 1; i >= 0; i--) {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        chartBuckets.push({
          key,
          day:
            rangeDays <= 7
              ? d.toLocaleDateString('en-US', { weekday: 'short' })
              : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          leads: dailyMap.get(key) ?? 0,
        });
      }
    } else {
      const now = new Date();
      const firstDayKey = rawDaily[0]?.day_key;
      const start =
        rangeDays === 90
          ? new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
          : firstDayKey
            ? new Date(`${firstDayKey}T00:00:00.000Z`)
            : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const bucketCount = 10;
      const intervalMs = Math.max((now.getTime() - start.getTime()) / bucketCount, 24 * 60 * 60 * 1000);
      for (let i = 0; i <= bucketCount; i++) {
        const bucketTime = new Date(start.getTime() + i * intervalMs);
        chartBuckets.push({
          key: bucketTime.toISOString(),
          day: bucketTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          leads: 0,
        });
      }
      for (const [dayKey, count] of dailyMap.entries()) {
        if (!dayKey) continue;
        const t = new Date(`${dayKey}T12:00:00.000Z`).getTime();
        if (t < start.getTime() || t > now.getTime()) continue;
        const idx = Math.min(Math.floor((t - start.getTime()) / intervalMs), bucketCount);
        if (chartBuckets[idx]) chartBuckets[idx].leads += count;
      }
    }

    return {
      range,
      metrics: {
        leadsInPeriod,
        openConversations: Number(rawKpi?.open_conversations ?? 0),
        withHuman: Number(rawKpi?.with_human ?? 0),
        buyers,
        buyerShare: leadsInPeriod > 0 ? Math.round((buyers / leadsInPeriod) * 100) : 0,
      },
      pipeline: rawPipeline.map((p) => ({ name: p.name, value: Number(p.value) || 0 })),
      chartBuckets,
      attention: {
        items: attentionItems,
        pagination: buildPaginationMeta(parsed.page, parsed.limit, attentionTotal),
      },
    };
  }

  async getMessagesByLead(leadId: string, companyId?: string, query?: PaginationQueryInput) {
    const parsed = parsePaginationQuery(query, {
      defaultLimit: 50,
      maxLimit: 200,
      allowedSortFields: ['created_on'] as const,
      defaultSortBy: 'created_on',
      defaultSortOrder: 'DESC',
    });

    const qb = instagram_message.createQueryBuilder('m')
      .addSelect('m.created_on')
      .where('m.lead_id = :leadId', { leadId });
    if (companyId) {
      qb.andWhere('m.company_id = :companyId', { companyId });
    }

    if (!parsed.isPaginated) {
      return await qb.orderBy('m.created_on', 'ASC').getMany();
    }

    // Fetch newest-first page so UI loads most recent chat history cleanly, then chronological order.
    const [descRows, total] = await qb
      .orderBy('m.created_on', 'DESC')
      .take(parsed.limit)
      .skip(parsed.skip)
      .getManyAndCount();

    return {
      items: descRows.reverse(),
      pagination: buildPaginationMeta(parsed.page, parsed.limit, total),
    };
  }

  private async sendSenderAction(recipientId: string, action: string, token: string) {
    const url = `https://graph.facebook.com/${GRAPH_VERSION}/me/messages`;
    const payload = { recipient: { id: recipientId }, sender_action: action };
    const headers = { 'Authorization': `Bearer ${token}` };
    try {
      await axios.post(url, payload, { headers, timeout: 5000 });
    } catch (e: any) {
      console.error(`[IG ERROR] Failed to send sender_action '${action}':`, e.response?.data || e.message);
    }
  }

  /**
   * Sends a DM. Returns the outcome rather than throwing, so the automated paths keep
   * their existing fire-and-forget behaviour while interactive callers can surface the
   * real Meta error instead of reporting a message that was never delivered.
   */
  private async sendInstagramMessage(
    recipientId: string,
    text: string,
    token: string,
    isHumanAgent: boolean = false
  ): Promise<{ ok: boolean; error?: string }> {
    const url = `https://graph.facebook.com/${GRAPH_VERSION}/me/messages`;
    const payload: any = { recipient: { id: recipientId }, message: { text } };

    // Only set when the caller has established the 24-hour window has closed.
    if (isHumanAgent) {
      payload.messaging_type = 'MESSAGE_TAG';
      payload.tag = 'HUMAN_AGENT';
    } else {
      payload.messaging_type = 'RESPONSE';
    }

    const headers = { 'Authorization': `Bearer ${token}` };
    let lastError = 'Unknown error';

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        await axios.post(url, payload, { headers, timeout: 15000 });
        return { ok: true };
      } catch (error: any) {
        const errData = error.response?.data;
        const errStatus = error.response?.status;
        const errMsg = error.message;
        lastError = errData?.error?.message || errMsg;
        console.error(`[IG ERROR] Message failed to send (attempt ${attempt}/2):`, JSON.stringify({ status: errStatus, data: errData, message: errMsg }));

        if (attempt < 2 && (errStatus === 429 || errStatus >= 500)) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          continue;
        }
        break;
      }
    }
    return { ok: false, error: lastError };
  }

  /**
   * Returns true when the standard 24-hour messaging window for this conversation has
   * closed, i.e. the HUMAN_AGENT tag is both permitted and required to deliver a reply.
   *
   * The tag must NOT be attached inside the window: Meta restricts message-tag use to
   * its approved cases, and tagging an ordinary in-window reply is misuse.
   * https://developers.facebook.com/documentation/business-messaging/messenger-platform/policy
   */
  private async isOutsideStandardWindow(leadId: string): Promise<boolean> {
    const lastInbound = await instagram_message.findOne({
      where: { lead_id: leadId, direction: 'Inbound' },
      order: { created_on: 'DESC' }
    });
    // No inbound message on record: there is no window to extend, so do not tag.
    if (!lastInbound?.created_on) return false;
    const ageMs = Date.now() - new Date(lastInbound.created_on).getTime();
    return ageMs > 24 * 60 * 60 * 1000;
  }

  async sendManualMessage(companyId: string, leadId: string, text: string, agentUserId?: string) {
    const company = await CompanyTable.findOne({ where: { id: companyId } });
    if (!company?.instagram_access_token) {
      throw new Error('Instagram account not connected for this workspace');
    }
    const lead = await instagram_lead.findOne({ where: { id: leadId, company_id: companyId } });
    if (!lead) throw new Error('Lead not found');

    // A human agent is replying from the inbox. Only escalate to the HUMAN_AGENT tag when
    // the 24-hour window has already closed; inside the window send a standard response.
    const useHumanAgentTag = await this.isOutsideStandardWindow(leadId);
    if (useHumanAgentTag) {
      console.log(`[HUMAN AGENT] Lead ${leadId} is outside the 24h window; sending with HUMAN_AGENT tag.`);
    }
    const sendResult = await this.sendInstagramMessage(
      lead.instagram_handle,
      text,
      company.instagram_access_token,
      useHumanAgentTag
    );

    // Never log an undelivered message as sent — the agent must see the real failure.
    if (!sendResult.ok) {
      throw new Error(`Instagram did not accept the message: ${sendResult.error}`);
    }

    const outboundMsg = new instagram_message();
    outboundMsg.lead_id = lead.id;
    outboundMsg.message_text = text;
    outboundMsg.direction = 'Outbound';
    // Distinguishes a human agent's reply from an AI-generated one, both in the UI and
    // in the audit trail Meta asks for when reviewing the Human Agent feature.
    outboundMsg.action_taken = useHumanAgentTag ? 'HUMAN_AGENT_TAGGED_REPLY' : 'HUMAN_AGENT_REPLY';
    outboundMsg.created_by_id = agentUserId || '00000000-0000-0000-0000-000000000000';
    outboundMsg.created_on = new Date();
    outboundMsg.company_id = companyId;
    await outboundMsg.save();

    this.instagramGateway.emitNewMessage({ ...outboundMsg, lead });

    lead.last_message_time = new Date();
    await lead.save();

    return outboundMsg;
  }

  /**
   * A human agent takes ownership of a conversation. While owned, the automation engine
   * stops replying (see processIncomingMessage) and every outbound message is attributed
   * to this agent.
   *
   * Scoped by company_id, so an agent can only claim conversations in their own workspace.
   */
  async claimConversation(companyId: string, leadId: string, agentUserId: string) {
    const lead = await instagram_lead.findOne({ where: { id: leadId, company_id: companyId } });
    if (!lead) throw new Error('Conversation not found');

    lead.human_agent_active = true;
    lead.assigned_agent_id = agentUserId;
    lead.handoff_at = new Date();
    lead.lead_status = 'Handoff';
    await lead.save();

    console.log(`[HANDOFF] Agent ${agentUserId} claimed lead ${leadId}.`);

    return {
      Success: true,
      Data: {
        lead_id: lead.id,
        human_agent_active: true,
        assigned_agent_id: agentUserId,
        handoff_at: lead.handoff_at,
        // Tells the UI whether a reply now needs the HUMAN_AGENT tag.
        outside_standard_window: await this.isOutsideStandardWindow(leadId)
      }
    };
  }

  /** Returns the conversation to the automation engine. */
  async releaseConversation(companyId: string, leadId: string) {
    const lead = await instagram_lead.findOne({ where: { id: leadId, company_id: companyId } });
    if (!lead) throw new Error('Conversation not found');

    lead.human_agent_active = false;
    lead.assigned_agent_id = null as any;
    lead.handoff_at = null as any;
    await lead.save();

    console.log(`[HANDOFF] Lead ${leadId} released back to automation.`);
    return { Success: true, Data: { lead_id: lead.id, human_agent_active: false } };
  }

  async getKnowledgeBase(companyId: string, query?: PaginationQueryInput & { tab?: string }) {
    return await this.knowledgeBaseService.getKnowledgeBase(companyId, query);
  }

  async createKnowledgeItem(companyId: string, data: any) {
    return await this.knowledgeBaseService.createKnowledgeItem(companyId, data);
  }

  async deleteKnowledgeItem(companyId: string, id: string) {
    return await this.knowledgeBaseService.deleteKnowledgeItem(companyId, id);
  }

  async updateKnowledgeItem(companyId: string, id: string, data: any) {
    return await this.knowledgeBaseService.updateKnowledgeItem(companyId, id, data);
  }

  async uploadKnowledgeFile(companyId: string, file: any) {
    return await this.knowledgeBaseService.uploadKnowledgeFile(companyId, file);
  }

  async updateWelcomeMessage(companyId: string, message: string) {
    const company = await CompanyTable.findOneBy({ id: companyId as any });
    if (!company) throw new Error('Company not found');
    company.welcome_message = message;
    await company.save();
    return { Success: true };
  }

  async getIntegrationSettings(companyId: string) {
    const company = await CompanyTable.findOneBy({ id: companyId as any });
    const health = company?.instagram_business_id ? await this.getConnectionHealth(companyId) : null;
    return {
      Success: true,
      Data: {
        isConnected: !!company?.instagram_business_id,
        business_id: company?.instagram_business_id,
        page_name: company?.instagram_username || 'Connected Account',
        // Surfaces a revoked or expired token so the user is told to reconnect rather than
        // seeing automation quietly stop working.
        needs_reconnect: health?.status === 'reconnect_required',
        connection_detail: health?.detail || null,
        welcome_message: company?.welcome_message,
        auto_follow_up_enabled: company?.auto_follow_up_enabled || false,
        auto_follow_up_delay_hours: company?.auto_follow_up_delay_hours ?? 24,
        auto_follow_up_message: company?.auto_follow_up_message || '',
        story_mention_enabled: company?.story_mention_enabled || false,
        story_mention_message: company?.story_mention_message || '',
        auto_reply_enabled: company?.auto_reply_enabled !== false, // default true
        human_handoff_alerts: company?.human_handoff_alerts !== false, // default true
        timezone: company?.timezone || 'UTC',
        working_hours_start: company?.working_hours_start || '09:00',
        working_hours_end: company?.working_hours_end || '18:00',
        ooo_message: company?.ooo_message || ''
      }
    };
  }

  async updateIntegrationSettings(companyId: string, data: any) {
    const company = await CompanyTable.findOneBy({ id: companyId as any });
    if (!company) throw new Error('Company not found');
    
    if (data.welcome_message !== undefined) company.welcome_message = data.welcome_message;
    if (data.auto_follow_up_enabled !== undefined) company.auto_follow_up_enabled = data.auto_follow_up_enabled;
    if (data.auto_follow_up_delay_hours !== undefined) company.auto_follow_up_delay_hours = data.auto_follow_up_delay_hours;
    if (data.auto_follow_up_message !== undefined) company.auto_follow_up_message = data.auto_follow_up_message;
    if (data.story_mention_enabled !== undefined) company.story_mention_enabled = data.story_mention_enabled;
    if (data.story_mention_message !== undefined) company.story_mention_message = data.story_mention_message;
    if (data.auto_reply_enabled !== undefined) company.auto_reply_enabled = data.auto_reply_enabled;
    if (data.human_handoff_alerts !== undefined) company.human_handoff_alerts = data.human_handoff_alerts;
    if (data.timezone !== undefined) company.timezone = data.timezone;
    if (data.working_hours_start !== undefined) company.working_hours_start = data.working_hours_start;
    if (data.working_hours_end !== undefined) company.working_hours_end = data.working_hours_end;
    if (data.ooo_message !== undefined) company.ooo_message = data.ooo_message;

    await company.save();
    return { Success: true };
  }

  async getWalletBalance(companyId: string) {
    const company = await CompanyTable.findOneBy({ id: companyId as any });
    return company?.wallet_balance || 0;
  }

  async getPrompt(companyId: string) {
    const company = await CompanyTable.findOne({ where: { id: companyId as any } });
    return { prompt: company?.system_prompt || '' };
  }

  async updatePrompt(companyId: string, prompt: string) {
    const company = await CompanyTable.findOne({ where: { id: companyId as any } });
    if (company) {
      const limits = PLAN_LIMITS[company.plan || 'Free'] || PLAN_LIMITS.Free;
      if (!limits.hasFullAi) {
        throw new ForbiddenException('Custom AI Persona is available on Pro and Business plans.');
      }
      company.system_prompt = prompt;
      await company.save();
    }
    return { success: true };
  }

  async getPlaybook(companyId: string) {
    const company = await CompanyTable.findOne({ where: { id: companyId as any } });
    return { Success: true, Data: company?.playbook_steps || [] };
  }

  async updatePlaybook(companyId: string, steps: any) {
    const company = await CompanyTable.findOne({ where: { id: companyId as any } });
    if (!company) throw new Error('Company not found');
    company.playbook_steps = steps;
    await company.save();
    return { Success: true };
  }

  async getCommentTriggers(companyId: string, query?: CommentTriggersQuery) {
    const parsed = parsePaginationQuery(query, {
      defaultLimit: 10,
      maxLimit: 100,
      allowedSortFields: ['created_on', 'keyword'] as const,
      defaultSortBy: 'created_on',
      defaultSortOrder: 'DESC',
    });

    if (!parsed.isPaginated && !parsed.search && (!query?.status || query.status === 'all')) {
      return await comment_trigger.find({
        where: { company_id: companyId },
        order: { created_on: 'DESC' }
      });
    }

    const qb = comment_trigger.createQueryBuilder('ct')
      .addSelect('ct.created_on')
      .where('ct.company_id = :companyId', { companyId });

    if (query?.status === 'active') {
      qb.andWhere('ct.is_active = true');
    } else if (query?.status === 'paused') {
      qb.andWhere('ct.is_active = false');
    }

    if (parsed.search) {
      qb.andWhere(
        "(ct.keyword ILIKE :q OR ct.post_title ILIKE :q OR ct.reply_message ILIKE :q OR COALESCE(ct.public_reply_message, '') ILIKE :q)",
        { q: `%${parsed.search}%` },
      );
    }

    const sortCol = parsed.sortBy === 'keyword' ? 'ct.keyword' : 'ct.created_on';
    qb.orderBy(sortCol, parsed.sortOrder);

    const summaryQb = comment_trigger.createQueryBuilder('ct')
      .select('COUNT(*)::int', 'all_count')
      .addSelect('COUNT(*) FILTER (WHERE ct.is_active = true)::int', 'active_count')
      .addSelect('COUNT(*) FILTER (WHERE ct.is_active = false)::int', 'paused_count')
      .where('ct.company_id = :companyId', { companyId });

    const [[items, total], rawSummary] = await Promise.all([
      qb.take(parsed.limit).skip(parsed.skip).getManyAndCount(),
      summaryQb.getRawOne<{ all_count: number; active_count: number; paused_count: number }>(),
    ]);

    return {
      items,
      pagination: buildPaginationMeta(parsed.page, parsed.limit, total),
      summary: {
        all: Number(rawSummary?.all_count ?? 0),
        active: Number(rawSummary?.active_count ?? 0),
        paused: Number(rawSummary?.paused_count ?? 0),
      },
    };
  }

  /**
   * Checks and normalises a comment trigger before it is stored. Keywords are
   * comma-separated and stored uppercase; a trigger is either scoped to one post
   * (media_id) or to every post (media_id null).
   */
  private async validateCommentTrigger(companyId: string, data: any, excludeId?: string) {
    const keywords = parseTriggerKeywords(data?.keyword);
    if (keywords.length === 0) throw new BadRequestException('Enter at least one keyword.');
    if (keywords.length > MAX_TRIGGER_KEYWORDS) {
      throw new BadRequestException(`Use at most ${MAX_TRIGGER_KEYWORDS} keywords per trigger.`);
    }
    const tooLong = keywords.find(k => k.length > MAX_TRIGGER_KEYWORD_LENGTH);
    if (tooLong) {
      throw new BadRequestException(`Keywords can be at most ${MAX_TRIGGER_KEYWORD_LENGTH} characters.`);
    }

    const replyMessage = typeof data?.replyMessage === 'string' ? data.replyMessage.trim() : '';
    if (!replyMessage) throw new BadRequestException('Enter the message to send.');
    if (replyMessage.length > MAX_TRIGGER_MESSAGE_LENGTH) {
      throw new BadRequestException(`Instagram messages can be at most ${MAX_TRIGGER_MESSAGE_LENGTH} characters.`);
    }

    // Optional; empty means the trigger only sends the DM.
    const publicReply = typeof data?.publicReply === 'string' ? data.publicReply.trim() : '';
    if (publicReply.length > MAX_TRIGGER_PUBLIC_REPLY_LENGTH) {
      throw new BadRequestException(`Public replies can be at most ${MAX_TRIGGER_PUBLIC_REPLY_LENGTH} characters.`);
    }

    const rawMediaId = data?.mediaId ? String(data.mediaId).trim() : '';
    if (rawMediaId && !/^\d{1,40}$/.test(rawMediaId)) throw new BadRequestException('Choose a valid post.');
    const mediaId = rawMediaId || null;
    const postTitle = mediaId
      ? String(data?.postTitle || '').trim().slice(0, 200) || 'Selected post'
      : 'All Posts & Reels';

    // The same keyword on overlapping posts would make the winner arbitrary.
    const existing = await comment_trigger.find({ where: { company_id: companyId } });
    for (const other of existing) {
      if (other.id === excludeId) continue;
      const overlapsPost = !mediaId || !other.media_id || other.media_id === mediaId;
      if (!overlapsPost) continue;
      const clash = parseTriggerKeywords(other.keyword).find(k => keywords.includes(k));
      if (clash) {
        throw new ConflictException(`"${clash}" is already used by another trigger on the same post.`);
      }
    }

    return {
      keyword: keywords.join(', '),
      replyMessage,
      publicReply: publicReply || null,
      mediaId,
      postTitle,
      existingCount: existing.length
    };
  }

  /** How many comment triggers the workspace's plan allows. */
  async getCommentTriggerLimit(companyId: string): Promise<number> {
    const company = await CompanyTable.findOne({ where: { id: companyId as any } });
    return (PLAN_LIMITS[company?.plan || 'Free'] || PLAN_LIMITS.Free).maxAutomationsLimit;
  }

  async createCommentTrigger(companyId: string, data: any) {
    const valid = await this.validateCommentTrigger(companyId, data);

    const limit = await this.getCommentTriggerLimit(companyId);
    if (valid.existingCount >= limit) {
      throw new ForbiddenException(
        `Your plan allows ${limit} comment triggers. Delete one or upgrade to add more.`
      );
    }

    const trigger = new comment_trigger();
    trigger.company_id = companyId;
    trigger.media_id = valid.mediaId;
    trigger.post_title = valid.postTitle;
    trigger.keyword = valid.keyword;
    trigger.reply_message = valid.replyMessage;
    trigger.public_reply_message = valid.publicReply;
    trigger.is_active = true;
    trigger.created_by_id = '00000000-0000-0000-0000-000000000000';
    trigger.created_on = new Date();
    await trigger.save();
    return { Success: true, Data: trigger };
  }

  async updateCommentTrigger(companyId: string, id: string, data: any) {
    const trigger = await comment_trigger.findOne({ where: { id, company_id: companyId } });
    if (!trigger) throw new NotFoundException('Trigger not found');
    const valid = await this.validateCommentTrigger(companyId, data, id);
    trigger.media_id = valid.mediaId;
    trigger.post_title = valid.postTitle;
    trigger.keyword = valid.keyword;
    trigger.reply_message = valid.replyMessage;
    trigger.public_reply_message = valid.publicReply;
    trigger.updated_on = new Date();
    await trigger.save();
    return { Success: true, Data: trigger };
  }

  async deleteCommentTrigger(companyId: string, id: string) {
    const trigger = await comment_trigger.findOne({ where: { id, company_id: companyId } });
    if (!trigger) throw new NotFoundException('Trigger not found');
    await trigger.remove();
    return { Success: true };
  }

  async toggleCommentTrigger(companyId: string, id: string) {
    const trigger = await comment_trigger.findOne({ where: { id, company_id: companyId } });
    if (!trigger) throw new NotFoundException('Trigger not found');
    trigger.is_active = !trigger.is_active;
    await trigger.save();
    return { Success: true, Data: trigger };
  }

  async processIncomingComment(changeValue: any, igBusinessId: string) {
    const commenterId = changeValue.from?.id;
    const commentId = changeValue.id;

    // Replies the account posts itself (from Instagram, or from the Comments page) come
    // back as `comments` events. Acting on them could make the app reply to itself.
    if (commenterId && igBusinessId && String(commenterId) === String(igBusinessId)) {
      console.log(`[COMMENT WEBHOOK] Skipping our own comment (${commentId}).`);
      return;
    }

    const company = await CompanyTable.findOne({ where: { instagram_business_id: igBusinessId } });
    if (!company) {
      console.error(`[COMMENT WEBHOOK] No company found with instagram_business_id: ${igBusinessId}`);
      return;
    }

    if (commenterId && company.instagram_page_id && String(commenterId) === String(company.instagram_page_id)) {
      console.log(`[COMMENT WEBHOOK] Skipping comment authored by the connected Page (${commentId}).`);
      return;
    }

    // Meta retries a webhook delivery until it gets a 200, and may redeliver afterwards.
    // Claim each comment id once so a retry cannot produce a second reply.
    if (commentId) {
      const dedupeKey = `ig_comment_seen:${company.id}:${commentId}`;
      try {
        const claimed = await this.redisClient.set(dedupeKey, '1', 'EX', 7 * 24 * 60 * 60, 'NX');
        if (claimed !== 'OK') {
          console.log(`[COMMENT WEBHOOK] Duplicate delivery for comment ${commentId}; ignoring.`);
          return;
        }
      } catch (err: any) {
        // Redis unavailable: continue rather than dropping a genuine event.
        console.warn('[COMMENT WEBHOOK] Dedupe check unavailable:', err.message);
      }
    }

    // The workspace-wide "auto-reply" switch covers comment triggers as well as DMs.
    if (company.auto_reply_enabled === false) {
      console.log(`[AUTOMATION OFF] Company ${company.id} has auto-reply disabled; skipping comment trigger.`);
      return;
    }

    const triggers = await comment_trigger.find({ where: { company_id: company.id, is_active: true } });
    const matchedTrigger = matchCommentTrigger(triggers, changeValue.text, changeValue.media?.id);

    // Comment text is customer content: log the event shape only.
    if (!matchedTrigger) {
      console.log(`[COMMENT WEBHOOK] Comment ${commentId} matched no active trigger.`);
      return;
    }

    console.log(`[COMMENT WEBHOOK] Trigger ${matchedTrigger.id} matched comment ${commentId}.`);

    // The trigger promises a private DM. If Meta refuses it (app in Dev mode, comment
    // older than 7 days, missing permission) we stop: posting the message as a public
    // reply instead would publish whatever the business meant to send privately.
    try {
      // Instagram private replies go through the Send API with a comment_id recipient.
      // `/{comment-id}/private_replies` is the Facebook Page-comment endpoint; Instagram
      // comment ids reject it with 100/33 "Unsupported post request".
      const url = `https://graph.facebook.com/${GRAPH_VERSION}/me/messages`;
      await axios.post(url, {
        recipient: { comment_id: commentId },
        message: { text: matchedTrigger.reply_message }
      }, {
        headers: { 'Authorization': `Bearer ${company.instagram_access_token}` }
      });
      console.log(`[COMMENT WEBHOOK] Private reply sent for comment ${commentId}.`);
    } catch (err: any) {
      const metaError = err.response?.data?.error;
      console.error(
        `[COMMENT WEBHOOK ERROR] Private reply failed for comment ${commentId}:`,
        metaError ? `${metaError.code}/${metaError.error_subcode ?? '-'} ${metaError.message}` : err.message
      );
      return;
    }

    // Optional public reply under the comment ("Sent you a DM 📩"). Only after the DM
    // succeeded, so it never claims a DM that was not delivered. Our reply comes back as
    // a `comments` event from our own account and is skipped at the top of this method.
    // A failure here must not undo the DM or skip the CRM record below.
    if (matchedTrigger.public_reply_message) {
      try {
        await axios.post(
          `https://graph.facebook.com/${GRAPH_VERSION}/${commentId}/replies`,
          null,
          { params: { message: matchedTrigger.public_reply_message, access_token: company.instagram_access_token } }
        );
        console.log(`[COMMENT WEBHOOK] Public reply posted under comment ${commentId}.`);
      } catch (err: any) {
        const metaError = err.response?.data?.error;
        console.error(
          `[COMMENT WEBHOOK ERROR] Public reply failed for comment ${commentId}:`,
          metaError ? `${metaError.code}/${metaError.error_subcode ?? '-'} ${metaError.message}` : err.message
        );
      }
    }

    // Save user interaction as lead & message history in CRM
    if (changeValue.from && changeValue.from.id) {
      const senderId = changeValue.from.id;
      const customerName = changeValue.from.username || 'Instagram User';

      let lead = await instagram_lead.findOne({ where: { instagram_handle: senderId, company_id: company.id } });
      if (!lead) {
        lead = new instagram_lead();
        lead.instagram_handle = senderId;
        lead.customer_name = customerName;
        lead.company_id = company.id;
        lead.lead_status = 'New';
        lead.is_qualified = false;
        lead.created_by_id = '00000000-0000-0000-0000-000000000000';
        lead.created_on = new Date();
        await lead.save();
      }

      const commentMsg = new instagram_message();
      commentMsg.lead_id = lead.id;
      commentMsg.message_text = `[COMMENT ON REEL/POST] ${changeValue.text}`;
      commentMsg.direction = 'Inbound';
      commentMsg.created_by_id = '00000000-0000-0000-0000-000000000000';
      commentMsg.created_on = new Date();
      commentMsg.company_id = company.id;
      await commentMsg.save();

      const replyMsg = new instagram_message();
      replyMsg.lead_id = lead.id;
      replyMsg.message_text = matchedTrigger.reply_message;
      replyMsg.direction = 'Outbound';
      replyMsg.created_by_id = '00000000-0000-0000-0000-000000000000';
      replyMsg.created_on = new Date();
      replyMsg.company_id = company.id;
      await replyMsg.save();

      this.instagramGateway.emitNewMessage({ ...replyMsg, lead });

      lead.last_message_time = new Date();
      await lead.save();
    }
  }

  // --- COMMENTS MANAGEMENT (instagram_business_manage_comments) ---

  async getMedia(companyId: string, limit: number = 25, after?: string) {
    const company = await CompanyTable.findOne({ where: { id: companyId as any } });
    if (!company || !company.instagram_business_id || !company.instagram_access_token) {
      throw new Error('Instagram account not connected for this workspace');
    }

    try {
      const params: any = {
        fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,comments_count,like_count',
        limit: Math.min(Number(limit) || 25, 50),
        access_token: company.instagram_access_token
      };
      if (after) {
        params.after = after;
      }

      const response = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/${company.instagram_business_id}/media`, { params });
      return response.data;
    } catch (error: any) {
      console.error('[INSTAGRAM GET MEDIA ERROR]', error.response?.data || error.message);
      const metaMsg = error.response?.data?.error?.message || error.message;
      throw new Error(`Meta API Error: ${metaMsg}`);
    }
  }

  /**
   * Confirms the given media id belongs to the workspace's own connected Instagram account
   * before any comment is read or modified. The access token already scopes Graph to that
   * account, but checking here turns a confusing Meta error into a clear 403 and stops a
   * tenant from probing ids that are not theirs.
   */
  private async assertOwnsMedia(company: any, mediaId: string) {
    const res = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/${mediaId}`, {
      params: { fields: 'id,owner', access_token: company.instagram_access_token }
    });
    const ownerId = res.data?.owner?.id;
    if (ownerId && String(ownerId) !== String(company.instagram_business_id)) {
      throw new Error('FORBIDDEN_MEDIA: This post does not belong to the connected Instagram account.');
    }
  }

  /**
   * Confirms the comment hangs off media owned by the workspace's connected account.
   */
  private async assertOwnsComment(company: any, commentId: string) {
    const res = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/${commentId}`, {
      params: { fields: 'id,media{id,owner}', access_token: company.instagram_access_token }
    });
    const ownerId = res.data?.media?.owner?.id;
    if (ownerId && String(ownerId) !== String(company.instagram_business_id)) {
      throw new Error('FORBIDDEN_COMMENT: This comment does not belong to the connected Instagram account.');
    }
  }

  private async requireConnectedCompany(companyId: string) {
    const company = await CompanyTable.findOne({ where: { id: companyId as any } });
    if (!company || !company.instagram_business_id || !company.instagram_access_token) {
      throw new Error('Instagram account not connected for this workspace');
    }
    return company;
  }

  async getComments(companyId: string, mediaId: string, limit: number = 50, after?: string) {
    const company = await this.requireConnectedCompany(companyId);

    try {
      await this.assertOwnsMedia(company, mediaId);

      const params: any = {
        fields: 'id,text,timestamp,username,like_count,hidden,replies{id,text,timestamp,username}',
        limit: Math.min(Number(limit) || 50, 100),
        access_token: company.instagram_access_token
      };
      if (after) {
        params.after = after;
      }

      const response = await axios.get(`https://graph.facebook.com/${GRAPH_VERSION}/${mediaId}/comments`, { params });
      return response.data;
    } catch (error: any) {
      if (String(error.message).startsWith('FORBIDDEN_MEDIA')) throw error;
      console.error('[INSTAGRAM GET COMMENTS ERROR]', error.response?.data || error.message);
      const metaMsg = error.response?.data?.error?.message || error.message;
      throw new Error(`Meta API Error: ${metaMsg}`);
    }
  }

  async replyToComment(companyId: string, commentId: string, message: string) {
    const company = await this.requireConnectedCompany(companyId);

    try {
      await this.assertOwnsComment(company, commentId);

      const url = `https://graph.facebook.com/${GRAPH_VERSION}/${commentId}/replies`;
      const response = await axios.post(url, null, {
        params: { message, access_token: company.instagram_access_token }
      });
      return response.data;
    } catch (error: any) {
      if (String(error.message).startsWith('FORBIDDEN_COMMENT')) throw error;
      console.error('[INSTAGRAM REPLY COMMENT ERROR]', error.response?.data || error.message);
      throw new Error(`Meta API Error: ${this.describeCommentError(error)}`);
    }
  }

  async hideComment(companyId: string, commentId: string, hide: boolean = true) {
    const company = await this.requireConnectedCompany(companyId);

    try {
      await this.assertOwnsComment(company, commentId);

      const url = `https://graph.facebook.com/${GRAPH_VERSION}/${commentId}`;
      const response = await axios.post(url, null, {
        params: {
          hide,
          access_token: company.instagram_access_token
        }
      });
      return { success: true, hidden: hide, data: response.data };
    } catch (error: any) {
      if (String(error.message).startsWith('FORBIDDEN_COMMENT')) throw error;
      console.error('[INSTAGRAM HIDE COMMENT ERROR]', error.response?.data || error.message);
      throw new Error(`Meta API Error: ${this.describeCommentError(error)}`);
    }
  }

  async deleteComment(companyId: string, commentId: string) {
    const company = await this.requireConnectedCompany(companyId);

    try {
      await this.assertOwnsComment(company, commentId);

      const url = `https://graph.facebook.com/${GRAPH_VERSION}/${commentId}`;
      const response = await axios.delete(url, {
        params: { access_token: company.instagram_access_token }
      });
      return { success: true, data: response.data };
    } catch (error: any) {
      if (String(error.message).startsWith('FORBIDDEN_COMMENT')) throw error;
      console.error('[INSTAGRAM DELETE COMMENT ERROR]', error.response?.data || error.message);
      throw new Error(`Meta API Error: ${this.describeCommentError(error)}`);
    }
  }

  /**
   * Turns Meta's comment errors into something an operator can act on. Comments can be
   * deleted by their author or removed from your own media, a hidden comment cannot be
   * replied to, and a comment deleted on Instagram disappears from the Graph entirely —
   * each of these surfaces as a generic Graph error otherwise.
   */
  private describeCommentError(error: any): string {
    const err = error.response?.data?.error;
    const code = err?.code;
    const subcode = err?.error_subcode;
    const metaMsg = err?.message || error.message;

    if (error.response?.status === 404 || code === 803) {
      return 'This comment no longer exists on Instagram — it may have been deleted by its author. Refresh the comment list.';
    }
    if (code === 190) {
      return 'The Instagram connection has expired or been revoked. Reconnect the account in Meta Integration.';
    }
    if (code === 200 || code === 10) {
      return `Instagram refused this action for the connected account (${metaMsg}). This usually means the instagram_manage_comments permission is missing or still limited to Standard Access.`;
    }
    if (subcode) {
      return `${metaMsg} (code ${code}/${subcode})`;
    }
    return metaMsg;
  }
}
