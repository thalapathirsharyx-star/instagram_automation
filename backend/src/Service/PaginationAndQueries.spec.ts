import '../polyfills';
import 'reflect-metadata';
import {
  buildPaginationMeta,
  parsePaginationQuery,
  shouldPaginateQuery,
} from '@Helper/Pagination.helper';
import { CompanyService } from '@Service/Admin/Company.service';
import { CompanyController } from '@Controller/Admin/Company.controller';
import { BroadcastService } from '@Service/Broadcast.service';
import { TeamService } from '@Service/Team.service';
import { KnowledgeBaseService } from '@Service/KnowledgeBase.service';
import { InstagramService } from '@Service/Instagram.service';
import { company } from '@Database/Table/Admin/company';
import { invoice } from '@Database/Table/Admin/invoice';
import { subscription } from '@Database/Table/Admin/subscription';
import { subscription_history } from '@Database/Table/Admin/subscription_history';
import { instagram_lead } from '@Database/Table/CRM/instagram_lead';
import { user } from '@Database/Table/Admin/user';
import { comment_trigger } from '@Database/Table/CRM/comment_trigger';
import { instagram_message } from '@Database/Table/CRM/instagram_message';

describe('Pagination, Query Optimization & Aggregation', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('PaginationHelper', () => {
    it('detects paginated vs legacy unpaginated requests cleanly', () => {
      expect(shouldPaginateQuery(undefined)).toBe(false);
      expect(shouldPaginateQuery({})).toBe(false);
      expect(shouldPaginateQuery({ search: 'acme' })).toBe(false);
      expect(shouldPaginateQuery({ page: '2' })).toBe(true);
      expect(shouldPaginateQuery({ limit: '10' })).toBe(true);
      expect(shouldPaginateQuery({ paginated: 'true' })).toBe(true);
    });

    it('clamps bounds and enforces sort field allowlist', () => {
      const parsed = parsePaginationQuery(
        {
          page: '-3',
          limit: '9999',
          search: '  hello world  ',
          sortBy: 'id; DROP TABLE user;--',
          sortOrder: 'asc',
        },
        {
          defaultLimit: 10,
          maxLimit: 100,
          allowedSortFields: ['created_on', 'name'] as const,
          defaultSortBy: 'created_on',
          defaultSortOrder: 'DESC',
        },
      );

      expect(parsed.page).toBe(1);
      expect(parsed.limit).toBe(100);
      expect(parsed.skip).toBe(0);
      expect(parsed.search).toBe('hello world');
      expect(parsed.sortBy).toBe('created_on');
      expect(parsed.sortOrder).toBe('ASC');
    });

    it('builds accurate pagination metadata', () => {
      expect(buildPaginationMeta(2, 10, 35)).toEqual({
        page: 2,
        limit: 10,
        total: 35,
        totalPages: 4,
        hasNextPage: true,
        hasPrevPage: true,
      });
      expect(buildPaginationMeta(1, 10, 0)).toEqual({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      });
    });
  });

  describe('CompanyService Admin & Invoice Optimization', () => {
    function makeCompanyService(dataSourceQueryImpl?: jest.Mock) {
      const audit = { AuditEmitEvent: jest.fn() } as any;
      const cache = { Remove: jest.fn(), Get: jest.fn(), Store: jest.fn() } as any;
      const gateway = { emitPlanUpdated: jest.fn() } as any;
      const dataSource = {
        transaction: jest.fn(),
        query: dataSourceQueryImpl || jest.fn().mockResolvedValue([]),
      } as any;
      return { service: new CompanyService(audit, dataSource, cache, gateway), dataSource };
    }

    it('eliminates N+1 per-company count queries in GetAllForAdmin using batch GROUP BY', async () => {
      const { service } = makeCompanyService();

      const mockCompanies = [
        { id: 'c1', name: 'Acme', email: 'acme@ex.com', status: true, plan: 'Pro', monthly_ai_usage: 120 },
        { id: 'c2', name: 'Beta', email: 'beta@ex.com', status: false, plan: 'Free', monthly_ai_usage: 5 },
      ];

      const companyQb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockCompanies),
        getManyAndCount: jest.fn().mockResolvedValue([mockCompanies, 12]),
      };
      jest.spyOn(company, 'createQueryBuilder').mockReturnValue(companyQb);
      jest.spyOn(subscription, 'find').mockResolvedValue([
        { company_id: 'c1', subscription_status: 'active', current_period_start: null, current_period_end: null } as any,
      ]);
      const histQb: any = {
        distinctOn: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { company_id: 'c1', is_complimentary: true } as any,
        ]),
      };
      jest.spyOn(subscription_history, 'createQueryBuilder').mockReturnValue(histQb);

      const userCountQb: any = {
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([{ company_id: 'c1', cnt: 3 }]),
      };
      jest.spyOn(user, 'createQueryBuilder').mockReturnValue(userCountQb);

      const leadCountQb: any = {
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([{ company_id: 'c1', cnt: 42 }, { company_id: 'c2', cnt: 1 }]),
      };
      jest.spyOn(instagram_lead, 'createQueryBuilder').mockReturnValue(leadCountQb);

      // Assert zero per-company .count() calls!
      const userCountSpy = jest.spyOn(user, 'count');
      const leadCountSpy = jest.spyOn(instagram_lead, 'count');

      // Legacy unpaginated returns array
      const legacy = await service.GetAllForAdmin();
      expect(Array.isArray(legacy)).toBe(true);
      expect(legacy).toHaveLength(2);
      expect(legacy[0]).toMatchObject({ id: 'c1', userCount: 3, leadCount: 42, is_complimentary: true });
      expect(legacy[1]).toMatchObject({ id: 'c2', userCount: 0, leadCount: 1, is_complimentary: false });
      expect(userCountSpy).not.toHaveBeenCalled();
      expect(leadCountSpy).not.toHaveBeenCalled();

      // Paginated mode returns { Data, Pagination }
      const paginated: any = await service.GetAllForAdmin({ page: '1', limit: '2', plan: 'Pro', status: 'active', search: 'Ac' });
      expect(paginated.Data).toHaveLength(2);
      expect(paginated.Pagination).toEqual({
        page: 1,
        limit: 2,
        total: 12,
        totalPages: 6,
        hasNextPage: true,
        hasPrevPage: false,
      });
    });

    it('computes Admin RevenueSummary excluding complimentary tenants from MRR', async () => {
      const { service } = makeCompanyService();
      const compQb: any = {
        select: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { id: 'c1', plan: 'Pro' },
          { id: 'c2', plan: 'Pro' },
          { id: 'c3', plan: 'Business' },
          { id: 'c4', plan: 'Free' },
        ]),
      };
      jest.spyOn(company, 'createQueryBuilder').mockReturnValue(compQb);
      jest.spyOn(subscription, 'find').mockResolvedValue([
        { company_id: 'c1', subscription_status: 'active' } as any,
        { company_id: 'c2', subscription_status: 'active' } as any,
        { company_id: 'c3', subscription_status: 'active' } as any,
      ]);
      const histQb: any = {
        distinctOn: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { company_id: 'c1', is_complimentary: true },
          { company_id: 'c2', is_complimentary: false },
          { company_id: 'c3', is_complimentary: false },
        ]),
      };
      jest.spyOn(subscription_history, 'createQueryBuilder').mockReturnValue(histQb);

      const summary = await service.getAdminRevenueSummary();
      expect(summary.totalAccounts).toBe(4);
      expect(summary.paidClients).toBe(3);
      expect(summary.complimentaryClients).toBe(1);
      // 1 billed Pro (2499) + 1 billed Business (5999) = 8498
      expect(summary.mrr).toBe(8498);
      expect(summary.arr).toBe(8498 * 12);
    });

    it('returns paginated company invoices with status filter', async () => {
      const { service } = makeCompanyService();
      const ctrl = new CompanyController(service, {} as any);
      const invQb: any = {
        where: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[{ id: 'inv-1', invoice_number: 'INV-1' }], 15]),
      };
      jest.spyOn(invoice, 'createQueryBuilder').mockReturnValue(invQb);

      const res: any = await ctrl.GetInvoices(
        { user: { company_id: 'comp-1' } },
        { page: '2', limit: '5', status: 'paid' },
      );
      expect(res.Type).toBe('S');
      expect(res.Data).toHaveLength(1);
      expect(res.Pagination).toEqual({
        page: 2,
        limit: 5,
        total: 15,
        totalPages: 3,
        hasNextPage: true,
        hasPrevPage: true,
      });
    });
  });

  describe('Client Services Pagination & Aggregates', () => {
    it('uses SQL count in BroadcastService.getAudienceCount when no tags filter', async () => {
      const svc = new BroadcastService();
      const countSpy = jest.spyOn(instagram_lead, 'count').mockResolvedValue(87);
      const findSpy = jest.spyOn(instagram_lead, 'find');

      const count = await svc.getAudienceCount('comp-1', { is_qualified: true });
      expect(count).toBe(87);
      expect(countSpy).toHaveBeenCalledTimes(1);
      expect(findSpy).not.toHaveBeenCalled();
    });

    it('selects non-sensitive columns & paginates TeamService.getTeamMembers', async () => {
      const svc = new TeamService({} as any);
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([
          [{ id: 'u1', first_name: 'Ada', last_name: 'L', email: 'ada@ex.com', status: true, created_on: new Date(), user_role: { name: 'Client Admin' } }],
          4,
        ]),
      };
      jest.spyOn(user, 'createQueryBuilder').mockReturnValue(qb);
      jest.spyOn(user, 'count').mockResolvedValue(4);

      const res: any = await svc.getTeamMembers('comp-1', { page: '1', limit: '2', search: 'Ada' });
      expect(qb.select).toHaveBeenCalledWith(expect.not.arrayContaining(['u.password']));
      expect(res.items).toHaveLength(1);
      expect(res.pagination.total).toBe(4);
      expect(res.summary.totalMembers).toBe(4);
    });

    it('fails closed in InstagramService.getAllLeads when companyId is empty', async () => {
      const svc = new InstagramService(
        { emitNewMessage: jest.fn() } as any,
        {} as any,
        new KnowledgeBaseService(),
        {} as any,
        {} as any,
        {} as any,
        {} as any,
      );

      expect(await svc.getAllLeads('')).toEqual([]);
      const paginatedEmpty: any = await svc.getAllLeads('', { page: '1', limit: '10' });
      expect(paginatedEmpty.items).toEqual([]);
      expect(paginatedEmpty.pagination.total).toBe(0);
    });

    it('reverses newest-first message page back to chronological order', async () => {
      const svc = new InstagramService(
        { emitNewMessage: jest.fn() } as any,
        {} as any,
        new KnowledgeBaseService(),
        {} as any,
        {} as any,
        {} as any,
        {} as any,
      );
      const qb: any = {
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([
          [{ id: 'm3' }, { id: 'm2' }],
          5,
        ]),
      };
      jest.spyOn(instagram_message, 'createQueryBuilder').mockReturnValue(qb);

      const res: any = await svc.getMessagesByLead('lead-1', 'comp-1', { page: '1', limit: '2' });
      expect(res.items.map((m: any) => m.id)).toEqual(['m2', 'm3']);
      expect(res.pagination).toEqual({
        page: 1,
        limit: 2,
        total: 5,
        totalPages: 3,
        hasNextPage: true,
        hasPrevPage: false,
      });
    });

    it('paginates comment triggers with SQL status summary', async () => {
      const svc = new InstagramService(
        { emitNewMessage: jest.fn() } as any,
        {} as any,
        new KnowledgeBaseService(),
        {} as any,
        {} as any,
        {} as any,
        {} as any,
      );
      const qb: any = {
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[{ id: 't1', keyword: 'LINK' }], 12]),
        select: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ all_count: 15, active_count: 12, paused_count: 3 }),
      };
      jest.spyOn(comment_trigger, 'createQueryBuilder').mockReturnValue(qb);

      const res: any = await svc.getCommentTriggers('comp-1', { page: '1', limit: '10', status: 'active' });
      expect(res.items).toHaveLength(1);
      expect(res.pagination.total).toBe(12);
      expect(res.summary).toEqual({ all: 15, active: 12, paused: 3 });
    });
  });
});
