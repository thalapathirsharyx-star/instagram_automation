import { Injectable, Inject, Optional, BadRequestException, ForbiddenException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { company } from '@Database/Table/Admin/company';
import { instagram_lead } from '@Database/Table/CRM/instagram_lead';
import { user } from '@Database/Table/Admin/user';
import { invoice } from '@Database/Table/Admin/invoice';
import { payment_transaction } from '@Database/Table/Admin/payment_transaction';
import { subscription } from '@Database/Table/Admin/subscription';
import { subscription_history, SubscriptionChangeSource } from '@Database/Table/Admin/subscription_history';
import { LogActionEnum } from '@Helper/Enum/AuditLogEnum';
import { CompanyModel } from '@Model/Admin/Company.model';
import { DataSource, In } from 'typeorm';
import { AuditLogService } from '@Service/Admin/AuditLog.service';
import { CacheService } from '@Service/Cache.service';
import { CacheEnum } from '@Helper/Enum/CacheEnum';
import { getPaidPlanPricing, getPlanLimits, isValidPlanName, PAID_PLAN_PRICING_INR, PLAN_LIMITS, VALID_PLAN_NAMES } from '@Config/PlanLimits';
import {
  buildPaginationMeta,
  parsePaginationQuery,
  type PaginationQueryInput,
} from '@Helper/Pagination.helper';
import { InstagramGateway } from '../../Gateway/Instagram.gateway';
const Razorpay = require('razorpay');

export interface AdminCompanyListQuery extends PaginationQueryInput {
  status?: string;
  plan?: string;
  paidOnly?: string;
}

export interface AdminActivityQuery extends PaginationQueryInput {
  type?: string;
}

export interface AdminSubscriptionDetailQuery {
  historyPage?: string | number;
  historyLimit?: string | number;
}

export interface CompanyInvoicesQuery extends PaginationQueryInput {
  status?: string;
}

export interface AdminUpdateSubscriptionDto {
  plan: string;
  is_complimentary?: boolean;
  period_start?: string | Date | null;
  period_end?: string | Date | null;
  subscription_status?: string;
  reset_usage?: boolean;
  reason: string;
}

@Injectable()
export class CompanyService {
  constructor(
    private _AuditLogService: AuditLogService,
    private _DataSource: DataSource,
    private _CacheService: CacheService,
    @Optional() private readonly _InstagramGateway?: InstagramGateway,
  ) {
  }

  private sanitizeCompanyFields(c: any) {
    if (!c) return null;
    const {
      instagram_access_token: _ignoredToken,
      instagram_app_secret: _ignoredSecret,
      ...safeCompany
    } = c;
    return {
      ...safeCompany,
      instagram_connected: Boolean(c.instagram_business_id),
    };
  }

  async Get() {
    const ResultData = await this._CacheService.Get(`${CacheEnum.Company}:*`);
    if (ResultData.length > 0) {
      return this.sanitizeCompanyFields(ResultData[0]);
    } else {
      const CompanyData = await company.findOne({ where: {} });
      if (CompanyData) {
        await this._CacheService.Store(`${CacheEnum.Company}`, [CompanyData]);
      }
      return this.sanitizeCompanyFields(CompanyData);
    }
  }

  async Update(Id: string, CompanyData: CompanyModel, UserId: string) {
    const CompanyUpdateData = await company.findOne({ where: { id: Id } });
    if (!CompanyUpdateData) {
      throw new Error('Record not found')
    }
    CompanyUpdateData.name = CompanyData.name;
    CompanyUpdateData.address = CompanyData.address;
    CompanyUpdateData.country_id = CompanyData.country_id;
    CompanyUpdateData.currency_id = CompanyData.currency_id;
    CompanyUpdateData.postal_code = CompanyData.postal_code;
    CompanyUpdateData.email = CompanyData.email;
    CompanyUpdateData.website = CompanyData.website;
    CompanyUpdateData.uen_no = CompanyData.uen_no;
    CompanyUpdateData.bank_name = CompanyData.bank_name;
    CompanyUpdateData.bank_acct_no = CompanyData.bank_acct_no;
    CompanyUpdateData.telephone_no = CompanyData.telephone_no;
    CompanyUpdateData.fax_no = CompanyData.fax_no;
    CompanyUpdateData.invoice_footer = CompanyData.invoice_footer;
    CompanyUpdateData.updated_by_id = UserId;
    CompanyUpdateData.updated_on = new Date();
    await company.update(Id, CompanyUpdateData);
    this._AuditLogService.AuditEmitEvent({ PerformedType: company.name, ActionType: LogActionEnum.Update, PrimaryId: [CompanyUpdateData.id] });
    await this._CacheService.Store(`${CacheEnum.Company}`, [{ ...CompanyUpdateData, id: Id }]);
    return CompanyUpdateData;
  }

  async Insert(CompanyData: CompanyModel, UserId: string) {
    const _CompanyData = new company();
    _CompanyData.name = CompanyData.name;
    _CompanyData.address = CompanyData.address;
    _CompanyData.country_id = CompanyData.country_id;
    _CompanyData.currency_id = CompanyData.currency_id;
    _CompanyData.postal_code = CompanyData.postal_code;
    _CompanyData.email = CompanyData.email;
    _CompanyData.website = CompanyData.website;
    _CompanyData.uen_no = CompanyData.uen_no;
    _CompanyData.bank_name = CompanyData.bank_name;
    _CompanyData.bank_acct_no = CompanyData.bank_acct_no;
    _CompanyData.telephone_no = CompanyData.telephone_no;
    _CompanyData.fax_no = CompanyData.fax_no;
    _CompanyData.invoice_footer = CompanyData.invoice_footer;
    _CompanyData.created_by_id = UserId;
    _CompanyData.created_on = new Date();
    await company.insert(_CompanyData);
    this._AuditLogService.AuditEmitEvent({ PerformedType: company.name, ActionType: LogActionEnum.Insert, PrimaryId: [_CompanyData.id] });
    await this._CacheService.Store(`${CacheEnum.Company}`, [_CompanyData]);
    return _CompanyData;
  }


  private applyAdminCompanyFilters(
    qb: ReturnType<typeof company.createQueryBuilder>,
    query: AdminCompanyListQuery | undefined,
    search: string,
  ) {
    if (search) {
      qb.andWhere('(c.name ILIKE :q OR c.email ILIKE :q)', { q: `%${search}%` });
    }
    if (query?.status === 'active') {
      qb.andWhere('c.status = true');
    } else if (query?.status === 'suspended') {
      qb.andWhere('c.status = false');
    }
    if (query?.paidOnly === 'true' || query?.plan === 'paid') {
      qb.andWhere("c.plan != 'Free'");
    } else if (query?.plan && query.plan !== 'all' && isValidPlanName(query.plan)) {
      qb.andWhere('c.plan = :plan', { plan: query.plan });
    }
  }

  async GetAllForAdmin(query?: AdminCompanyListQuery) {
    const parsed = parsePaginationQuery(query, {
      defaultLimit: 10,
      maxLimit: 100,
      allowedSortFields: ['created_on', 'name', 'plan', 'monthly_ai_usage', 'userCount', 'leadCount'] as const,
      defaultSortBy: 'created_on',
      defaultSortOrder: 'DESC',
    });

    const qb = company.createQueryBuilder('c')
      .leftJoinAndSelect('c.country', 'country')
      .leftJoinAndSelect('c.currency', 'currency')
      .addSelect('c.created_on');
    this.applyAdminCompanyFilters(qb, query, parsed.search);

    let companies: company[] = [];
    let total = 0;

    if (parsed.sortBy === 'userCount' || parsed.sortBy === 'leadCount') {
      const sortQb = company.createQueryBuilder('c')
        .select('c.id', 'id')
        .addSelect('COUNT(*) OVER()::int', 'total_count');
      if (parsed.sortBy === 'userCount') {
        sortQb.leftJoin(
          (subQ) => subQ.select('u.company_id', 'company_id').addSelect('COUNT(*)::int', 'cnt').from(user, 'u').where('u.company_id IS NOT NULL').groupBy('u.company_id'),
          'agg',
          'agg.company_id = c.id',
        );
      } else {
        sortQb.leftJoin(
          (subQ) => subQ.select('l.company_id', 'company_id').addSelect('COUNT(*)::int', 'cnt').from(instagram_lead, 'l').where('l.company_id IS NOT NULL').groupBy('l.company_id'),
          'agg',
          'agg.company_id = c.id',
        );
      }
      this.applyAdminCompanyFilters(sortQb, query, parsed.search);

      sortQb.orderBy('COALESCE(agg.cnt, 0)', parsed.sortOrder).addOrderBy('c.created_on', 'DESC');
      if (parsed.isPaginated) {
        sortQb.limit(parsed.limit).offset(parsed.skip);
      }

      const rawIds = await sortQb.getRawMany<{ id: string; total_count: number }>();
      total = Number(rawIds[0]?.total_count ?? 0);
      const orderedIds = rawIds.map((r) => r.id);
      if (orderedIds.length > 0) {
        const fetched = await company.createQueryBuilder('c')
          .leftJoinAndSelect('c.country', 'country')
          .leftJoinAndSelect('c.currency', 'currency')
          .addSelect('c.created_on')
          .where('c.id IN (:...orderedIds)', { orderedIds })
          .getMany();
        const byId = new Map(fetched.map((row) => [row.id, row]));
        companies = orderedIds.map((id) => byId.get(id)).filter((row): row is company => Boolean(row));
      }
    } else {
      const sortColumnMap: Record<'created_on' | 'name' | 'plan' | 'monthly_ai_usage', string> = {
        created_on: 'c.created_on',
        name: 'c.name',
        plan: 'c.plan',
        monthly_ai_usage: 'c.monthly_ai_usage',
      };
      const sortExpr = sortColumnMap[parsed.sortBy as 'created_on' | 'name' | 'plan' | 'monthly_ai_usage'] || 'c.created_on';
      qb.orderBy(sortExpr, parsed.sortOrder);
      if (sortExpr !== 'c.created_on') {
        qb.addOrderBy('c.created_on', 'DESC');
      }

      if (parsed.isPaginated) {
        qb.take(parsed.limit).skip(parsed.skip);
        const [rows, count] = await qb.getManyAndCount();
        companies = rows;
        total = count;
      } else {
        companies = await qb.getMany();
        total = companies.length;
      }
    }

    const companyIds = companies.map((c) => c.id);
    if (companyIds.length === 0) {
      return parsed.isPaginated
        ? { Data: [], Pagination: buildPaginationMeta(parsed.page, parsed.limit, 0) }
        : [];
    }

    // Batch-fetch subscriptions, latest history, and user/lead counts (eliminates 2N N+1 queries).
    const [subscriptions, histories, userCountsRaw, leadCountsRaw] = await Promise.all([
      subscription.find({ where: { company_id: In(companyIds) } }),
      subscription_history.createQueryBuilder('sh')
        .distinctOn(['sh.company_id'])
        .where('sh.company_id IN (:...companyIds)', { companyIds })
        .addSelect('sh.created_on')
        .orderBy('sh.company_id', 'ASC')
        .addOrderBy('sh.created_on', 'DESC')
        .getMany(),
      user.createQueryBuilder('u')
        .select('u.company_id', 'company_id')
        .addSelect('COUNT(*)::int', 'cnt')
        .where('u.company_id IN (:...companyIds)', { companyIds })
        .groupBy('u.company_id')
        .getRawMany<{ company_id: string; cnt: number }>(),
      instagram_lead.createQueryBuilder('l')
        .select('l.company_id', 'company_id')
        .addSelect('COUNT(*)::int', 'cnt')
        .where('l.company_id IN (:...companyIds)', { companyIds })
        .groupBy('l.company_id')
        .getRawMany<{ company_id: string; cnt: number }>(),
    ]);

    const subByCompany = new Map<string, subscription>();
    for (const s of subscriptions) {
      if (!subByCompany.has(s.company_id)) subByCompany.set(s.company_id, s);
    }

    const latestHistoryByCompany = new Map<string, subscription_history>();
    for (const h of histories) {
      if (!latestHistoryByCompany.has(h.company_id)) latestHistoryByCompany.set(h.company_id, h);
    }

    const userCountByCompany = new Map(userCountsRaw.map((r) => [r.company_id, Number(r.cnt) || 0]));
    const leadCountByCompany = new Map(leadCountsRaw.map((r) => [r.company_id, Number(r.cnt) || 0]));

    const companiesWithStats = companies.map((c) => {
      const sub = subByCompany.get(c.id);
      const latestHist = latestHistoryByCompany.get(c.id);
      const effectivePlan = c.plan || 'Free';
      const subStatus = sub?.subscription_status || (effectivePlan === 'Free' ? 'free' : 'active');
      const isComplimentary = Boolean(
        latestHist?.is_complimentary &&
        effectivePlan !== 'Free' &&
        subStatus === 'active'
      );

      return {
        ...this.sanitizeCompanyFields(c),
        subscription_status: subStatus,
        current_period_start: sub?.current_period_start || null,
        current_period_end: sub?.current_period_end || c.plan_expires_at || null,
        is_complimentary: isComplimentary,
        userCount: userCountByCompany.get(c.id) ?? 0,
        leadCount: leadCountByCompany.get(c.id) ?? 0,
      };
    });

    if (parsed.isPaginated) {
      return {
        Data: companiesWithStats,
        Pagination: buildPaginationMeta(parsed.page, parsed.limit, total),
      };
    }

    return companiesWithStats;
  }

  async getAdminRevenueSummary() {
    const [companies, subscriptions, histories] = await Promise.all([
      company.createQueryBuilder('c')
        .select(['c.id', 'c.plan'])
        .getMany(),
      subscription.find({ select: ['company_id', 'subscription_status'] }),
      subscription_history.createQueryBuilder('sh')
        .distinctOn(['sh.company_id'])
        .select(['sh.company_id', 'sh.is_complimentary'])
        .addSelect('sh.created_on')
        .orderBy('sh.company_id', 'ASC')
        .addOrderBy('sh.created_on', 'DESC')
        .getMany(),
    ]);

    const subStatusByCompany = new Map<string, string>();
    for (const s of subscriptions) {
      if (!subStatusByCompany.has(s.company_id)) subStatusByCompany.set(s.company_id, s.subscription_status);
    }

    const compFlagByCompany = new Map<string, boolean>();
    for (const h of histories) {
      if (!compFlagByCompany.has(h.company_id)) compFlagByCompany.set(h.company_id, Boolean(h.is_complimentary));
    }

    const planMap = new Map<string, { plan: string; count: number; complimentaryCount: number; monthlyPriceInr: number; monthlyRevenueInr: number }>();
    for (const p of VALID_PLAN_NAMES) {
      planMap.set(p, {
        plan: p,
        count: 0,
        complimentaryCount: 0,
        monthlyPriceInr: PAID_PLAN_PRICING_INR[p]?.amountInr ?? 0,
        monthlyRevenueInr: 0,
      });
    }

    let paidClients = 0;
    let complimentaryClients = 0;
    let mrr = 0;

    for (const c of companies) {
      const planName = isValidPlanName(c.plan) ? c.plan : 'Free';
      const subStatus = subStatusByCompany.get(c.id) || (planName === 'Free' ? 'free' : 'active');
      const isComp = Boolean(compFlagByCompany.get(c.id) && planName !== 'Free' && subStatus === 'active');

      const bucket = planMap.get(planName)!;
      bucket.count += 1;

      if (planName !== 'Free') {
        paidClients += 1;
        if (isComp) {
          complimentaryClients += 1;
          bucket.complimentaryCount += 1;
        } else {
          const price = PAID_PLAN_PRICING_INR[planName]?.amountInr ?? 0;
          bucket.monthlyRevenueInr += price;
          mrr += price;
        }
      }
    }

    const totalAccounts = companies.length;
    const conversionRate = totalAccounts > 0 ? Math.round((paidClients / totalAccounts) * 100) : 0;

    return {
      totalAccounts,
      paidClients,
      complimentaryClients,
      mrr,
      arr: mrr * 12,
      conversionRate,
      planDistribution: Array.from(planMap.values()).filter((p) => p.count > 0 || p.plan === 'Free' || p.plan === 'Pro' || p.plan === 'Business'),
    };
  }

  async getAdminActivityFeed(query?: AdminActivityQuery) {
    const parsed = parsePaginationQuery(query, {
      defaultLimit: 10,
      maxLimit: 50,
      allowedSortFields: ['timestamp'] as const,
      defaultSortBy: 'timestamp',
      defaultSortOrder: 'DESC',
    });
    const eventType = ['new_client', 'plan_upgrade', 'high_usage'].includes(String(query?.type))
      ? String(query?.type)
      : 'all';

    // Aggregate high-usage threshold SQL CASE matching all 5 PLAN_LIMITS tiers.
    const limitCaseSql = `
      CASE c.plan
        WHEN 'Essential' THEN 2500
        WHEN 'Pro' THEN 25000
        WHEN 'Business' THEN 75000
        WHEN 'Advanced' THEN 250000
        ELSE 250
      END
    `;

    const cteSql = `
      WITH events AS (
        SELECT
          'signup-' || c.id::text AS id,
          'new_client'::text AS type,
          'New account registered'::text AS title,
          (c.name || ' (' || c.email || ') signed up on the platform.')::text AS description,
          c.created_on AS "timestamp",
          c.plan::text AS plan,
          c.name::text AS company_name,
          c.email::text AS company_email,
          NULL::text AS severity
        FROM company c

        UNION ALL

        SELECT
          'upgrade-' || sh.id::text AS id,
          'plan_upgrade'::text AS type,
          ('Plan changed to ' || sh.new_plan)::text AS title,
          (c.name || ' transitioned from ' || COALESCE(sh.previous_plan, 'None') || ' to ' || sh.new_plan ||
            CASE WHEN sh.is_complimentary THEN ' (Complimentary)' ELSE '' END || '.')::text AS description,
          sh.created_on AS "timestamp",
          sh.new_plan::text AS plan,
          c.name::text AS company_name,
          c.email::text AS company_email,
          NULL::text AS severity
        FROM subscription_history sh
        INNER JOIN company c ON c.id = sh.company_id
        WHERE sh.new_plan != 'Free'

        UNION ALL

        SELECT
          'usage-' || c.id::text AS id,
          'high_usage'::text AS type,
          CASE WHEN c.monthly_ai_usage >= (${limitCaseSql}) THEN 'AI credit limit reached' ELSE 'High AI usage alert' END AS title,
          (c.name || ' has used ' || c.monthly_ai_usage || ' of ' || (${limitCaseSql}) || ' AI replies (' ||
            LEAST(999, ROUND((c.monthly_ai_usage::numeric / (${limitCaseSql})) * 100)) || '%).')::text AS description,
          COALESCE(c.updated_on, c.created_on) AS "timestamp",
          c.plan::text AS plan,
          c.name::text AS company_name,
          c.email::text AS company_email,
          CASE WHEN c.monthly_ai_usage >= (${limitCaseSql}) THEN 'critical' ELSE 'warning' END AS severity
        FROM company c
        WHERE c.monthly_ai_usage > (${limitCaseSql}) * 0.8
      )
    `;

    const summaryParams: any[] = [];
    const filterClauses: string[] = [];
    const filterParams: any[] = [];

    if (eventType !== 'all') {
      filterParams.push(eventType);
      filterClauses.push(`type = $${filterParams.length}`);
    }
    if (parsed.search) {
      filterParams.push(`%${parsed.search}%`);
      filterClauses.push(`(company_name ILIKE $${filterParams.length} OR company_email ILIKE $${filterParams.length} OR title ILIKE $${filterParams.length} OR description ILIKE $${filterParams.length})`);
    }
    const whereSql = filterClauses.length ? `WHERE ${filterClauses.join(' AND ')}` : '';
    const orderSql = parsed.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    const limitParamIdx = filterParams.length + 1;
    const offsetParamIdx = filterParams.length + 2;

    const [summaryRows, rows] = await Promise.all([
      this._DataSource.query(
        `${cteSql}
         SELECT
           COUNT(*) FILTER (WHERE type = 'new_client')::int AS new_client_count,
           COUNT(*) FILTER (WHERE type = 'plan_upgrade')::int AS plan_upgrade_count,
           COUNT(*) FILTER (WHERE type = 'high_usage')::int AS high_usage_count
         FROM events`,
        summaryParams,
      ),
      this._DataSource.query(
        `${cteSql}
         SELECT *, COUNT(*) OVER()::int AS total_count
         FROM events
         ${whereSql}
         ORDER BY "timestamp" ${orderSql} NULLS LAST
         LIMIT $${limitParamIdx} OFFSET $${offsetParamIdx}`,
        [...filterParams, parsed.limit, parsed.skip],
      ),
    ]);

    const total = Number(rows[0]?.total_count ?? 0);
    const summary = summaryRows[0] || {};

    return {
      Data: rows.map(({ total_count: _ignored, ...rest }) => rest),
      Pagination: buildPaginationMeta(parsed.page, parsed.limit, total),
      Summary: {
        newClientCount: Number(summary.new_client_count ?? 0),
        planUpgradeCount: Number(summary.plan_upgrade_count ?? 0),
        highUsageCount: Number(summary.high_usage_count ?? 0),
      },
    };
  }

  async ToggleStatus(Id: string, UserId: string) {
    const CompanyData = await company.findOne({ where: { id: Id } });
    if (!CompanyData) {
      throw new Error('Company not found');
    }
    CompanyData.status = !CompanyData.status;
    CompanyData.updated_by_id = UserId;
    CompanyData.updated_on = new Date();
    await company.update(Id, { status: CompanyData.status, updated_by_id: UserId, updated_on: new Date() });

    this._AuditLogService.AuditEmitEvent({
      PerformedType: company.name,
      ActionType: CompanyData.status ? LogActionEnum.Active : LogActionEnum.Suspend,
      PrimaryId: [CompanyData.id]
    });

    await this._CacheService.Remove(`${CacheEnum.Company}:*`, CompanyData);
    return CompanyData;
  }

  async UpdatePlan(Id: string, Plan: string, UserId: string, actorEmail?: string) {
    const CompanyData = await company.findOne({ where: { id: Id } });
    if (!CompanyData) {
      throw new Error('Company not found');
    }

    const previousPlan = CompanyData.plan || 'Free';
    const existingSub = await subscription.findOne({ where: { company_id: Id } });
    const previousStatus = existingSub?.subscription_status || (previousPlan === 'Free' ? 'free' : 'active');

    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setDate(expiresAt.getDate() + 30);

    const isFree = Plan === 'Free';
    CompanyData.plan = Plan;
    CompanyData.plan_expires_at = isFree ? null : expiresAt;
    if (!isFree) {
      CompanyData.monthly_ai_usage = 0;
    }
    CompanyData.updated_by_id = UserId;
    CompanyData.updated_on = now;

    await company.update(Id, {
      plan: Plan,
      plan_expires_at: CompanyData.plan_expires_at,
      ...(isFree ? {} : { monthly_ai_usage: 0 }),
      updated_by_id: UserId,
      updated_on: now,
    });

    if (isFree) {
      await subscription.update(
        { company_id: Id, subscription_status: 'active' },
        { subscription_status: 'cancelled', cancel_at_period_end: false, updated_by_id: UserId, updated_on: now }
      );
    }

    await subscription_history.insert({
      company_id: Id,
      changed_by_user_id: UserId,
      changed_by_email: actorEmail || null,
      source: 'client_downgrade',
      previous_plan: previousPlan,
      new_plan: Plan,
      previous_status: previousStatus,
      new_status: isFree ? 'cancelled' : 'active',
      is_complimentary: false,
      period_start: isFree ? existingSub?.current_period_start || null : now,
      period_end: CompanyData.plan_expires_at,
      usage_reset: !isFree,
      reason: isFree ? 'Workspace owner cancelled or downgraded to Free tier' : `Plan updated to ${Plan}`,
      created_by_id: UserId,
      created_on: now,
    });

    this._AuditLogService.AuditEmitEvent({
      PerformedType: company.name,
      ActionType: LogActionEnum.Update,
      PrimaryId: [CompanyData.id]
    });

    await this._CacheService.Remove(`${CacheEnum.Company}:*`, CompanyData);
    this._InstagramGateway?.emitPlanUpdated(Id, {
      plan: Plan,
      plan_expires_at: CompanyData.plan_expires_at,
      is_complimentary: false,
      subscription_status: isFree ? 'cancelled' : 'active',
      monthly_ai_usage: CompanyData.monthly_ai_usage || 0,
      limits: getPlanLimits(Plan),
    });
    return CompanyData;
  }

  async getSubscriptionSummary(companyId: string) {
    const comp = await company.findOne({ where: { id: companyId } });
    if (!comp) {
      throw new NotFoundException('Workspace not found.');
    }

    const [sub, latestHist] = await Promise.all([
      subscription.findOne({ where: { company_id: companyId } }),
      subscription_history.createQueryBuilder('sh')
        .where('sh.company_id = :companyId', { companyId })
        .addSelect('sh.created_on')
        .orderBy('sh.created_on', 'DESC')
        .getOne(),
    ]);

    const effectivePlan = comp.plan || 'Free';
    const subStatus = sub?.subscription_status || (effectivePlan === 'Free' ? 'free' : 'active');
    const isComplimentary = Boolean(
      latestHist?.is_complimentary &&
      effectivePlan !== 'Free' &&
      subStatus === 'active'
    );

    return {
      plan: effectivePlan,
      plan_expires_at: comp.plan_expires_at,
      monthly_ai_usage: comp.monthly_ai_usage || 0,
      ai_usage_reset_month: comp.ai_usage_reset_month || null,
      subscription_status: subStatus,
      current_period_start: sub?.current_period_start || null,
      current_period_end: sub?.current_period_end || comp.plan_expires_at || null,
      is_complimentary: isComplimentary,
      limits: getPlanLimits(effectivePlan),
    };
  }

  async getAdminCompanySubscription(companyId: string, query?: AdminSubscriptionDetailQuery) {
    const comp = await company.findOne({
      where: { id: companyId },
      relations: ['country', 'currency'],
    });
    if (!comp) {
      throw new NotFoundException('Client workspace not found.');
    }

    const isHistoryPaginated = query?.historyPage !== undefined || query?.historyLimit !== undefined;
    const parsedHistory = parsePaginationQuery(
      { page: query?.historyPage, limit: query?.historyLimit },
      {
        defaultLimit: isHistoryPaginated ? 10 : 50,
        maxLimit: 50,
        allowedSortFields: ['created_on'] as const,
        defaultSortBy: 'created_on',
        defaultSortOrder: 'DESC',
      },
    );

    const historyQb = subscription_history.createQueryBuilder('sh')
      .where('sh.company_id = :companyId', { companyId })
      .addSelect('sh.created_on')
      .orderBy('sh.created_on', 'DESC')
      .take(parsedHistory.limit);

    let sub: subscription | null = null;
    let history: subscription_history[] = [];
    let historyTotal = 0;

    if (isHistoryPaginated) {
      historyQb.skip(parsedHistory.skip);
      const [foundSub, [rows, count]] = await Promise.all([
        subscription.findOne({ where: { company_id: companyId } }),
        historyQb.getManyAndCount(),
      ]);
      sub = foundSub;
      history = rows;
      historyTotal = count;
    } else {
      const [foundSub, rows] = await Promise.all([
        subscription.findOne({ where: { company_id: companyId } }),
        historyQb.getMany(),
      ]);
      sub = foundSub;
      history = rows;
      historyTotal = rows.length;
    }

    const effectivePlan = comp.plan || 'Free';
    const subStatus = sub?.subscription_status || (effectivePlan === 'Free' ? 'free' : 'active');
    const latestHist = parsedHistory.page === 1
      ? (history[0] || null)
      : await subscription_history.createQueryBuilder('sh')
          .where('sh.company_id = :companyId', { companyId })
          .addSelect('sh.created_on')
          .orderBy('sh.created_on', 'DESC')
          .getOne();
    const isComplimentary = Boolean(
      latestHist?.is_complimentary &&
      effectivePlan !== 'Free' &&
      subStatus === 'active'
    );

    return {
      company: {
        ...this.sanitizeCompanyFields(comp),
        plan: effectivePlan,
        monthly_ai_usage: comp.monthly_ai_usage || 0,
      },
      subscription: sub || null,
      is_complimentary: isComplimentary,
      latest_change: latestHist,
      limits: getPlanLimits(effectivePlan),
      available_plans: VALID_PLAN_NAMES,
      plan_limits_map: PLAN_LIMITS,
      history,
      historyPagination: buildPaginationMeta(parsedHistory.page, parsedHistory.limit, historyTotal),
    };
  }

  async getCompanyInvoices(companyId: string, query?: CompanyInvoicesQuery) {
    const parsed = parsePaginationQuery(query, {
      defaultLimit: 10,
      maxLimit: 100,
      allowedSortFields: ['created_on', 'amount_paid'] as const,
      defaultSortBy: 'created_on',
      defaultSortOrder: 'DESC',
    });

    const qb = invoice.createQueryBuilder('i')
      .where('i.company_id = :companyId', { companyId })
      .addSelect('i.created_on');

    const statusFilter = typeof query?.status === 'string' ? query.status.toLowerCase() : 'all';
    if (statusFilter !== 'all' && ['paid', 'pending', 'failed', 'draft'].includes(statusFilter)) {
      qb.andWhere('LOWER(i.invoice_status) = :status', { status: statusFilter });
    }

    const sortColumn = parsed.sortBy === 'amount_paid' ? 'i.amount_paid' : 'i.created_on';
    qb.orderBy(sortColumn, parsed.sortOrder);

    if (parsed.isPaginated) {
      qb.take(parsed.limit).skip(parsed.skip);
      const [items, total] = await qb.getManyAndCount();
      return {
        items,
        pagination: buildPaginationMeta(parsed.page, parsed.limit, total),
      };
    }

    const items = await qb.getMany();
    return {
      items,
      pagination: null,
    };
  }

  async updateAdminCompanySubscription(
    companyId: string,
    adminUser: { user_id: string; email?: string },
    dto: AdminUpdateSubscriptionDto,
  ) {
    const comp = await company.findOne({ where: { id: companyId } });
    if (!comp) {
      throw new NotFoundException('Client workspace not found.');
    }

    if (!isValidPlanName(dto?.plan)) {
      throw new BadRequestException('Invalid subscription plan selected.');
    }

    const reason = String(dto?.reason ?? '').trim();
    if (!reason) {
      throw new BadRequestException('A reason is required for manual subscription changes.');
    }
    if (reason.length > 1000) {
      throw new BadRequestException('Reason must be 1000 characters or fewer.');
    }

    const requestedPlan = dto.plan;
    const allowedStatuses = ['active', 'expired', 'cancelled'];
    if (dto.subscription_status !== undefined && !allowedStatuses.includes(dto.subscription_status)) {
      throw new BadRequestException('Invalid subscription status.');
    }

    const existingSub = await subscription.findOne({ where: { company_id: companyId } });
    const previousPlan = comp.plan || 'Free';
    const previousStatus = existingSub?.subscription_status || (previousPlan === 'Free' ? 'free' : 'active');

    const now = new Date();
    let periodStart = now;
    if (dto.period_start !== undefined && dto.period_start !== null && dto.period_start !== '') {
      periodStart = new Date(dto.period_start);
      if (isNaN(periodStart.getTime())) {
        throw new BadRequestException('Invalid subscription start date.');
      }
    }

    const targetSubStatus =
      dto.subscription_status ||
      (requestedPlan === 'Free' ? (existingSub ? 'cancelled' : 'active') : 'active');
    const isDeactivated = targetSubStatus !== 'active';
    const effectiveCompanyPlan = isDeactivated ? 'Free' : requestedPlan;
    const isComplimentary = effectiveCompanyPlan === 'Free' ? false : Boolean(dto.is_complimentary);

    let periodEnd: Date | null = null;
    if (effectiveCompanyPlan !== 'Free') {
      if (dto.period_end === undefined) {
        const defaultEnd = new Date(periodStart);
        defaultEnd.setDate(defaultEnd.getDate() + 30);
        periodEnd = defaultEnd;
      } else if (dto.period_end === null || dto.period_end === '') {
        if (!isComplimentary) {
          throw new BadRequestException('Expiry date is required unless assigning a complimentary subscription.');
        }
        periodEnd = null;
      } else {
        periodEnd = new Date(dto.period_end);
        if (isNaN(periodEnd.getTime())) {
          throw new BadRequestException('Invalid subscription expiry date.');
        }
        if (periodEnd.getTime() <= periodStart.getTime()) {
          throw new BadRequestException('Expiry date must be after start date.');
        }
      }
    } else if (dto.period_end !== undefined && dto.period_end !== null && dto.period_end !== '') {
      const parsedEnd = new Date(dto.period_end);
      if (isNaN(parsedEnd.getTime()) || parsedEnd.getTime() <= periodStart.getTime()) {
        throw new BadRequestException('Expiry date must be after start date.');
      }
    }

    const usageReset = Boolean(dto.reset_usage);
    const source: SubscriptionChangeSource = isComplimentary ? 'admin_complimentary' : 'admin_manual';
    const providerTag = isComplimentary
      ? 'COMPLIMENTARY'
      : existingSub?.payment_provider_subscription_id?.startsWith('order_')
        ? existingSub.payment_provider_subscription_id
        : 'ADMIN_MANUAL';

    await this._DataSource.transaction(async (manager) => {
      await manager.update(company, companyId, {
        plan: effectiveCompanyPlan,
        plan_expires_at: effectiveCompanyPlan === 'Free' ? null : periodEnd,
        ...(usageReset ? { monthly_ai_usage: 0 } : {}),
        updated_by_id: adminUser.user_id,
        updated_on: now,
      });

      const subInTx = await manager.findOne(subscription, { where: { company_id: companyId } });
      if (subInTx) {
        await manager.update(subscription, subInTx.id, {
          plan_id: requestedPlan,
          subscription_status: targetSubStatus,
          current_period_start: periodStart,
          current_period_end: periodEnd,
          cancel_at_period_end: false,
          payment_provider_subscription_id: providerTag,
          updated_by_id: adminUser.user_id,
          updated_on: now,
        });
      } else {
        await manager.insert(subscription, {
          company_id: companyId,
          plan_id: requestedPlan,
          subscription_status: targetSubStatus,
          current_period_start: periodStart,
          current_period_end: periodEnd,
          cancel_at_period_end: false,
          payment_provider_subscription_id: providerTag,
          created_by_id: adminUser.user_id,
          created_on: now,
        });
      }

      await manager.insert(subscription_history, {
        company_id: companyId,
        changed_by_user_id: adminUser.user_id,
        changed_by_email: adminUser.email || null,
        source,
        previous_plan: previousPlan,
        new_plan: effectiveCompanyPlan,
        previous_status: previousStatus,
        new_status: targetSubStatus,
        is_complimentary: isComplimentary,
        period_start: periodStart,
        period_end: periodEnd,
        usage_reset: usageReset,
        reason,
        created_by_id: adminUser.user_id,
        created_on: now,
      });
    });

    this._AuditLogService.AuditEmitEvent({
      PerformedType: company.name,
      ActionType: LogActionEnum.Update,
      PrimaryId: [companyId],
    });
    await this._CacheService.Remove(`${CacheEnum.Company}:*`, { id: companyId });

    this._InstagramGateway?.emitPlanUpdated(companyId, {
      plan: effectiveCompanyPlan,
      plan_expires_at: effectiveCompanyPlan === 'Free' ? null : periodEnd,
      is_complimentary: isComplimentary,
      subscription_status: targetSubStatus,
      monthly_ai_usage: usageReset ? 0 : (comp.monthly_ai_usage || 0),
      limits: getPlanLimits(effectiveCompanyPlan),
    });

    return await this.getAdminCompanySubscription(companyId);
  }

  protected createRazorpayClient() {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      throw new InternalServerErrorException('Razorpay keys are not configured on the server.');
    }
    return new Razorpay({ key_id: keyId, key_secret: keySecret });
  }

  async createRazorpayOrder(companyId: string, planName: string) {
    const pricing = getPaidPlanPricing(planName);
    if (!pricing) {
      throw new BadRequestException('Invalid plan selected.');
    }

    const rzp = this.createRazorpayClient();
    const order = await rzp.orders.create({
      amount: pricing.amountPaise,
      currency: 'INR',
      receipt: `rcpt_${String(companyId || 'unkn').substring(0, 8)}_${Date.now()}`,
      notes: {
        company_id: String(companyId),
        plan: pricing.plan,
      },
    });

    return {
      ...order,
      key_id: process.env.RAZORPAY_KEY_ID,
    };
  }

  async verifyAndApplyRazorpayPayment(
    companyId: string,
    userId: string,
    body: {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      plan?: string;
    }
  ) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new BadRequestException('Missing Razorpay payment verification fields.');
    }

    const pricing = getPaidPlanPricing(plan);
    if (!pricing) {
      throw new BadRequestException('Invalid plan selected.');
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      throw new InternalServerErrorException('Razorpay keys are not configured on the server.');
    }

    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const providedBuf = Buffer.from(String(razorpay_signature).toLowerCase(), 'utf8');
    const expectedBuf = Buffer.from(expectedSig.toLowerCase(), 'utf8');
    const signatureValid =
      providedBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(providedBuf, expectedBuf);

    if (!signatureValid) {
      throw new BadRequestException('Payment verification failed. Invalid signature.');
    }

    // Idempotency guard against replay or cross-workspace reuse of a payment/order ID.
    const existingTx = await payment_transaction.findOne({
      where: { provider_transaction_id: razorpay_payment_id },
    });
    if (existingTx) {
      if (existingTx.company_id !== companyId) {
        throw new ForbiddenException('Payment belongs to another workspace.');
      }
      return { alreadyProcessed: true, message: 'Payment already verified.' };
    }

    const existingOrderSub = await subscription.findOne({
      where: { payment_provider_subscription_id: razorpay_order_id },
    });
    if (existingOrderSub) {
      if (existingOrderSub.company_id !== companyId) {
        throw new ForbiddenException('Order belongs to another workspace.');
      }
      return { alreadyProcessed: true, message: 'Payment already verified.' };
    }

    // Verify with Razorpay that the order and captured/authorized payment match the server price and plan.
    const rzp = this.createRazorpayClient();
    const order = await rzp.orders.fetch(razorpay_order_id);
    if (!order || Number(order.amount) !== pricing.amountPaise || order.currency !== 'INR') {
      throw new BadRequestException('Payment verification failed. Order amount or currency mismatch.');
    }
    if (order.notes?.company_id && String(order.notes.company_id) !== String(companyId)) {
      throw new ForbiddenException('Payment order belongs to another workspace.');
    }
    if (order.notes?.plan && String(order.notes.plan) !== pricing.plan) {
      throw new BadRequestException('Payment verification failed. Order plan mismatch.');
    }

    const payment = await rzp.payments.fetch(razorpay_payment_id);
    const validStatuses = ['authorized', 'captured'];
    if (
      !payment ||
      payment.order_id !== razorpay_order_id ||
      Number(payment.amount) !== pricing.amountPaise ||
      payment.currency !== 'INR' ||
      !validStatuses.includes(String(payment.status))
    ) {
      throw new BadRequestException('Payment verification failed. Payment status or amount mismatch.');
    }

    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setDate(periodEnd.getDate() + 30);

    await this._DataSource.transaction(async (manager) => {
      const existingCompany = await manager.findOne(company, { where: { id: companyId } });
      const previousPlan = existingCompany?.plan || 'Free';

      await manager.update(company, companyId, {
        plan: pricing.plan,
        plan_expires_at: periodEnd,
        monthly_ai_usage: 0,
        updated_by_id: userId,
        updated_on: now,
      });

      const invNumber = `INV-${now.getTime()}-${companyId.substring(0, 4).toUpperCase()}`;
      const invInsert = await manager.insert(invoice, {
        company_id: companyId,
        invoice_number: invNumber,
        amount_due: pricing.amountInr,
        amount_paid: pricing.amountInr,
        currency: 'INR',
        invoice_status: 'paid',
        due_date: now,
        created_by_id: userId,
        created_on: now,
      });
      const invoiceId = invInsert.identifiers?.[0]?.id;

      await manager.insert(payment_transaction, {
        company_id: companyId,
        invoice_id: invoiceId,
        amount: pricing.amountInr,
        currency: 'INR',
        payment_status: 'succeeded',
        payment_method: 'razorpay',
        provider_transaction_id: razorpay_payment_id,
        provider_response: {
          order_id: razorpay_order_id,
          payment_id: razorpay_payment_id,
          amount: payment.amount,
          status: payment.status,
        } as any,
        created_by_id: userId,
        created_on: now,
      });

      const existingSub = await manager.findOne(subscription, { where: { company_id: companyId } });
      const previousStatus = existingSub?.subscription_status || (previousPlan === 'Free' ? 'free' : 'active');
      if (existingSub) {
        await manager.update(subscription, existingSub.id, {
          plan_id: pricing.plan,
          subscription_status: 'active',
          current_period_start: now,
          current_period_end: periodEnd,
          cancel_at_period_end: false,
          payment_provider_subscription_id: razorpay_order_id,
          updated_by_id: userId,
          updated_on: now,
        });
      } else {
        await manager.insert(subscription, {
          company_id: companyId,
          plan_id: pricing.plan,
          subscription_status: 'active',
          current_period_start: now,
          current_period_end: periodEnd,
          cancel_at_period_end: false,
          payment_provider_subscription_id: razorpay_order_id,
          created_by_id: userId,
          created_on: now,
        });
      }

      await manager.insert(subscription_history, {
        company_id: companyId,
        changed_by_user_id: userId,
        changed_by_email: null,
        source: 'razorpay',
        previous_plan: previousPlan,
        new_plan: pricing.plan,
        previous_status: previousStatus,
        new_status: 'active',
        is_complimentary: false,
        period_start: now,
        period_end: periodEnd,
        usage_reset: true,
        reason: 'Verified Razorpay payment checkout',
        created_by_id: userId,
        created_on: now,
      });
    });

    this._AuditLogService.AuditEmitEvent({
      PerformedType: company.name,
      ActionType: LogActionEnum.Update,
      PrimaryId: [companyId],
    });
    await this._CacheService.Remove(`${CacheEnum.Company}:*`, { id: companyId });

    this._InstagramGateway?.emitPlanUpdated(companyId, {
      plan: pricing.plan,
      plan_expires_at: periodEnd,
      is_complimentary: false,
      subscription_status: 'active',
      monthly_ai_usage: 0,
      limits: getPlanLimits(pricing.plan),
    });

    return {
      alreadyProcessed: false,
      message: `Subscription upgraded to ${pricing.plan} successfully!`,
    };
  }

  async UpdateAutomationSettings(Id: string, settings: any, UserId: string) {
    const CompanyData = await company.findOne({ where: { id: Id } });
    if (!CompanyData) throw new Error('Company not found');

    if (settings.timezone !== undefined) CompanyData.timezone = settings.timezone;
    if (settings.working_hours_start !== undefined) CompanyData.working_hours_start = settings.working_hours_start;
    if (settings.working_hours_end !== undefined) CompanyData.working_hours_end = settings.working_hours_end;
    if (settings.ooo_message !== undefined) CompanyData.ooo_message = settings.ooo_message;
    if (settings.auto_follow_up_enabled !== undefined) CompanyData.auto_follow_up_enabled = settings.auto_follow_up_enabled;
    if (settings.auto_follow_up_delay_hours !== undefined) CompanyData.auto_follow_up_delay_hours = settings.auto_follow_up_delay_hours;
    if (settings.auto_follow_up_message !== undefined) CompanyData.auto_follow_up_message = settings.auto_follow_up_message;

    CompanyData.updated_by_id = UserId;
    CompanyData.updated_on = new Date();

    await company.update(Id, {
      timezone: CompanyData.timezone,
      working_hours_start: CompanyData.working_hours_start,
      working_hours_end: CompanyData.working_hours_end,
      ooo_message: CompanyData.ooo_message,
      auto_follow_up_enabled: CompanyData.auto_follow_up_enabled,
      auto_follow_up_delay_hours: CompanyData.auto_follow_up_delay_hours,
      auto_follow_up_message: CompanyData.auto_follow_up_message,
      updated_by_id: UserId,
      updated_on: CompanyData.updated_on
    });

    await this._CacheService.Remove(`${CacheEnum.Company}:*`, CompanyData);
    return CompanyData;
  }
}