import '../../polyfills';
import 'reflect-metadata';
import * as crypto from 'crypto';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { CompanyService } from './Company.service';
import { CompanyController } from '@Controller/Admin/Company.controller';
import { company } from '@Database/Table/Admin/company';
import { invoice } from '@Database/Table/Admin/invoice';
import { payment_transaction } from '@Database/Table/Admin/payment_transaction';
import { subscription } from '@Database/Table/Admin/subscription';
import { subscription_history } from '@Database/Table/Admin/subscription_history';
import { InstagramService } from '@Service/Instagram.service';
import { AdminSubRoleGuard, SUPER_ADMIN_ROLES_KEY } from '@Service/Auth/AdminSubRoleGuard.service';
import { TwoFactorEnforcedGuard } from '@Service/Auth/TwoFactorEnforcedGuard.service';
import { JwtAuthGuard } from '@Service/Auth/JwtAuthGuard.service';

describe('Billing & Plan Integrity', () => {
  const originalEnv = { ...process.env };
  const KEY_ID = 'rzp_test_unit_key';
  const KEY_SECRET = 'rzp_test_unit_secret';

  beforeEach(() => {
    process.env.RAZORPAY_KEY_ID = KEY_ID;
    process.env.RAZORPAY_KEY_SECRET = KEY_SECRET;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
  });

  function sign(orderId: string, paymentId: string) {
    return crypto.createHmac('sha256', KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');
  }

  function makeService(mockRzp?: any, managerOverrides?: any) {
    const audit = { AuditEmitEvent: jest.fn() } as any;
    const cache = { Remove: jest.fn().mockResolvedValue(undefined) } as any;
    const gateway = { emitPlanUpdated: jest.fn() } as any;
    const manager = {
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      insert: jest.fn().mockResolvedValue({ identifiers: [{ id: 'inv-1' }] }),
      findOne: jest.fn().mockResolvedValue(null),
      ...managerOverrides,
    };
    const dataSource = {
      transaction: jest.fn(async (cb: (m: any) => Promise<any>) => cb(manager)),
    } as any;

    const service = new CompanyService(audit, dataSource, cache, gateway);
    if (mockRzp) {
      jest.spyOn(service as any, 'createRazorpayClient').mockReturnValue(mockRzp);
    }
    return { service, manager, cache, audit, gateway };
  }

  describe('CompanyController.UpdatePlan', () => {
    it('blocks unpaid upgrades to non-Free plans', async () => {
      const { service } = makeService();
      const ctrl = new CompanyController(service, {} as any);
      const req = { user: { company_id: 'comp-1', user_id: 'u-1' } };

      await expect(ctrl.UpdatePlan({ plan: 'Pro' }, req)).rejects.toThrow(ForbiddenException);
      await expect(ctrl.UpdatePlan({ plan: 'Business' }, req)).rejects.toThrow(ForbiddenException);
    });

    it('permits downgrading to Free without resetting AI usage', async () => {
      const { service, cache, gateway } = makeService();
      const ctrl = new CompanyController(service, {} as any);
      const req = { user: { company_id: 'comp-1', user_id: 'u-1', email: 'owner@acme.com' } };

      jest.spyOn(company, 'findOne').mockResolvedValue({ id: 'comp-1', plan: 'Pro', monthly_ai_usage: 500 } as any);
      jest.spyOn(subscription, 'findOne').mockResolvedValue({ id: 'sub-1', subscription_status: 'active' } as any);
      const compUpdateSpy = jest.spyOn(company, 'update').mockResolvedValue({} as any);
      const subUpdateSpy = jest.spyOn(subscription, 'update').mockResolvedValue({} as any);
      const histInsertSpy = jest.spyOn(subscription_history, 'insert').mockResolvedValue({} as any);

      const res = await ctrl.UpdatePlan({ plan: 'Free' }, req);
      expect(res.Message).toBe('Subscription updated to Free');
      expect(compUpdateSpy).toHaveBeenCalledWith(
        'comp-1',
        expect.not.objectContaining({ monthly_ai_usage: 0 })
      );
      expect(compUpdateSpy).toHaveBeenCalledWith('comp-1', expect.objectContaining({ plan: 'Free', plan_expires_at: null }));
      expect(subUpdateSpy).toHaveBeenCalled();
      expect(histInsertSpy).toHaveBeenCalledWith(
        expect.objectContaining({ source: 'client_downgrade', previous_plan: 'Pro', new_plan: 'Free' })
      );
      expect(gateway.emitPlanUpdated).toHaveBeenCalledWith('comp-1', expect.objectContaining({ plan: 'Free' }));
      expect(cache.Remove).toHaveBeenCalled();
    });
  });

  describe('CompanyService.verifyAndApplyRazorpayPayment', () => {
    it('rejects invalid signatures and plan tampering against order notes/amount', async () => {
      const rzp = {
        orders: {
          fetch: jest.fn().mockResolvedValue({
            id: 'order_1',
            amount: 249900,
            currency: 'INR',
            notes: { company_id: 'comp-1', plan: 'Pro' },
          }),
        },
        payments: {
          fetch: jest.fn().mockResolvedValue({
            id: 'pay_1',
            order_id: 'order_1',
            amount: 249900,
            currency: 'INR',
            status: 'captured',
          }),
        },
      };
      const { service } = makeService(rzp);

      await expect(
        service.verifyAndApplyRazorpayPayment('comp-1', 'u-1', {
          razorpay_order_id: 'order_1',
          razorpay_payment_id: 'pay_1',
          razorpay_signature: 'bad-sig',
          plan: 'Pro',
        })
      ).rejects.toThrow(BadRequestException);

      jest.spyOn(payment_transaction, 'findOne').mockResolvedValue(null);
      jest.spyOn(subscription, 'findOne').mockResolvedValue(null);

      // Attacker paid Pro (249900) and requests upgrade to Business (599900)
      await expect(
        service.verifyAndApplyRazorpayPayment('comp-1', 'u-1', {
          razorpay_order_id: 'order_1',
          razorpay_payment_id: 'pay_1',
          razorpay_signature: sign('order_1', 'pay_1'),
          plan: 'Business',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects replayed payments across workspaces and short-circuits idempotently within the same workspace', async () => {
      const { service, manager } = makeService();
      jest.spyOn(payment_transaction, 'findOne').mockResolvedValueOnce({
        id: 'tx-1',
        company_id: 'other-comp',
      } as any);

      await expect(
        service.verifyAndApplyRazorpayPayment('comp-1', 'u-1', {
          razorpay_order_id: 'order_1',
          razorpay_payment_id: 'pay_1',
          razorpay_signature: sign('order_1', 'pay_1'),
          plan: 'Pro',
        })
      ).rejects.toThrow(ForbiddenException);

      jest.spyOn(payment_transaction, 'findOne').mockResolvedValueOnce({
        id: 'tx-1',
        company_id: 'comp-1',
      } as any);

      const res = await service.verifyAndApplyRazorpayPayment('comp-1', 'u-1', {
        razorpay_order_id: 'order_1',
        razorpay_payment_id: 'pay_1',
        razorpay_signature: sign('order_1', 'pay_1'),
        plan: 'Pro',
      });
      expect(res.alreadyProcessed).toBe(true);
      expect(manager.insert).not.toHaveBeenCalled();
    });

    it('atomically upgrades plan and writes invoice, payment_transaction, and subscription on valid payment', async () => {
      const rzp = {
        orders: {
          fetch: jest.fn().mockResolvedValue({
            id: 'order_pro_1',
            amount: 249900,
            currency: 'INR',
            notes: { company_id: 'comp-1', plan: 'Pro' },
          }),
        },
        payments: {
          fetch: jest.fn().mockResolvedValue({
            id: 'pay_pro_1',
            order_id: 'order_pro_1',
            amount: 249900,
            currency: 'INR',
            status: 'captured',
          }),
        },
      };
      const { service, manager, cache } = makeService(rzp);
      jest.spyOn(payment_transaction, 'findOne').mockResolvedValue(null);
      jest.spyOn(subscription, 'findOne').mockResolvedValue(null);

      const res = await service.verifyAndApplyRazorpayPayment('comp-1', 'u-1', {
        razorpay_order_id: 'order_pro_1',
        razorpay_payment_id: 'pay_pro_1',
        razorpay_signature: sign('order_pro_1', 'pay_pro_1'),
        plan: 'Pro',
      });

      expect(res.alreadyProcessed).toBe(false);
      expect(manager.update).toHaveBeenCalledWith(company, 'comp-1', expect.objectContaining({ plan: 'Pro', monthly_ai_usage: 0 }));
      expect(manager.insert).toHaveBeenCalledWith(invoice, expect.objectContaining({ company_id: 'comp-1', amount_paid: 2499, invoice_status: 'paid' }));
      expect(manager.insert).toHaveBeenCalledWith(payment_transaction, expect.objectContaining({ provider_transaction_id: 'pay_pro_1', payment_status: 'succeeded' }));
      expect(manager.insert).toHaveBeenCalledWith(subscription, expect.objectContaining({ plan_id: 'Pro', subscription_status: 'active' }));
      expect(cache.Remove).toHaveBeenCalled();
    });
  });

  describe('InstagramService.updatePrompt plan gate', () => {
    it('denies custom prompt updates on Free plan and allows on Pro', async () => {
      const igService = new InstagramService(
        { emitNewMessage: jest.fn() } as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any
      );

      jest.spyOn(company, 'findOne').mockResolvedValueOnce({ id: 'comp-1', plan: 'Free' } as any);
      await expect(igService.updatePrompt('comp-1', 'Be helpful')).rejects.toThrow(ForbiddenException);

      const save = jest.fn().mockResolvedValue(undefined);
      jest.spyOn(company, 'findOne').mockResolvedValueOnce({ id: 'comp-1', plan: 'Pro', save } as any);
      await expect(igService.updatePrompt('comp-1', 'Be helpful')).resolves.toEqual({ success: true });
      expect(save).toHaveBeenCalled();
    });
  });

  describe('Super Admin subscription management & client summary', () => {
    function mockHistoryQuery(rows: any[]) {
      const qb: any = {
        where: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(rows),
        getOne: jest.fn().mockResolvedValue(rows[0] || null),
      };
      jest.spyOn(subscription_history, 'createQueryBuilder').mockReturnValue(qb);
      return qb;
    }

    it('restricts Admin subscription mutation to Owner while allowing Owner & Support reads', () => {
      const getFn = CompanyController.prototype.GetAdminCompanySubscription;
      const patchFn = CompanyController.prototype.UpdateAdminCompanySubscription;
      const summaryFn = CompanyController.prototype.GetSubscriptionSummary;

      expect(Reflect.getMetadata(GUARDS_METADATA, getFn)).toEqual(
        expect.arrayContaining([JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard])
      );
      expect(Reflect.getMetadata(SUPER_ADMIN_ROLES_KEY, getFn)).toEqual(['Owner', 'Support']);

      expect(Reflect.getMetadata(GUARDS_METADATA, patchFn)).toEqual(
        expect.arrayContaining([JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard])
      );
      expect(Reflect.getMetadata(SUPER_ADMIN_ROLES_KEY, patchFn)).toEqual(['Owner']);

      expect(Reflect.getMetadata(GUARDS_METADATA, summaryFn)).toEqual(
        expect.arrayContaining([JwtAuthGuard])
      );
    });

    it('validates plan, reason, and period dates on admin update', async () => {
      const { service } = makeService();
      jest.spyOn(company, 'findOne').mockResolvedValue({ id: 'comp-1', plan: 'Free', monthly_ai_usage: 12 } as any);
      jest.spyOn(subscription, 'findOne').mockResolvedValue(null);

      await expect(
        service.updateAdminCompanySubscription('comp-1', { user_id: 'a-1' }, {
          plan: 'Enterprise',
          reason: 'Upgrade',
        })
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.updateAdminCompanySubscription('comp-1', { user_id: 'a-1' }, {
          plan: 'Pro',
          reason: '   ',
        })
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.updateAdminCompanySubscription('comp-1', { user_id: 'a-1' }, {
          plan: 'Pro',
          is_complimentary: false,
          period_start: '2027-02-01T00:00:00.000Z',
          period_end: '2027-01-15T00:00:00.000Z',
          reason: 'Invalid range',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('assigns complimentary indefinite plan, writes history, clears cache, and emits plan_updated', async () => {
      const { service, manager, cache, audit, gateway } = makeService();
      jest.spyOn(company, 'findOne')
        .mockResolvedValueOnce({
          id: 'comp-1',
          name: 'Acme',
          email: 'acme@test.com',
          plan: 'Free',
          monthly_ai_usage: 80,
          instagram_access_token: 'SECRET',
        } as any)
        .mockResolvedValueOnce({
          id: 'comp-1',
          name: 'Acme',
          email: 'acme@test.com',
          plan: 'Advanced',
          plan_expires_at: null,
          monthly_ai_usage: 0,
          instagram_access_token: 'SECRET',
        } as any);
      jest.spyOn(subscription, 'findOne').mockResolvedValue(null);
      mockHistoryQuery([{ id: 'h-1', is_complimentary: true, new_plan: 'Advanced', reason: 'VIP partner' }]);

      const res = await service.updateAdminCompanySubscription(
        'comp-1',
        { user_id: 'admin-1', email: 'admin@flazly.com' },
        {
          plan: 'Advanced',
          is_complimentary: true,
          period_start: '2027-01-01T00:00:00.000Z',
          period_end: null,
          reset_usage: true,
          reason: 'VIP partner',
        }
      );

      expect(manager.update).toHaveBeenCalledWith(
        company,
        'comp-1',
        expect.objectContaining({ plan: 'Advanced', plan_expires_at: null, monthly_ai_usage: 0 })
      );
      expect(manager.insert).toHaveBeenCalledWith(
        subscription,
        expect.objectContaining({
          company_id: 'comp-1',
          plan_id: 'Advanced',
          subscription_status: 'active',
          payment_provider_subscription_id: 'COMPLIMENTARY',
        })
      );
      expect(manager.insert).toHaveBeenCalledWith(
        subscription_history,
        expect.objectContaining({
          company_id: 'comp-1',
          changed_by_email: 'admin@flazly.com',
          source: 'admin_complimentary',
          previous_plan: 'Free',
          new_plan: 'Advanced',
          is_complimentary: true,
          usage_reset: true,
          reason: 'VIP partner',
        })
      );
      expect(audit.AuditEmitEvent).toHaveBeenCalled();
      expect(cache.Remove).toHaveBeenCalled();
      expect(gateway.emitPlanUpdated).toHaveBeenCalledWith(
        'comp-1',
        expect.objectContaining({ plan: 'Advanced', is_complimentary: true, monthly_ai_usage: 0 })
      );
      expect((res.company as any).instagram_access_token).toBeUndefined();
      expect(res.limits.aiMessagesLimit).toBe(250000);
    });

    it('returns live SubscriptionSummary with complimentary indicator and tier limits', async () => {
      const { service } = makeService();
      jest.spyOn(company, 'findOne').mockResolvedValue({
        id: 'comp-1',
        plan: 'Essential',
        monthly_ai_usage: 42,
        plan_expires_at: '2027-03-01T00:00:00.000Z',
      } as any);
      jest.spyOn(subscription, 'findOne').mockResolvedValue({
        subscription_status: 'active',
        current_period_start: '2027-02-01T00:00:00.000Z',
        current_period_end: '2027-03-01T00:00:00.000Z',
      } as any);
      mockHistoryQuery([{ is_complimentary: true }]);

      const summary = await service.getSubscriptionSummary('comp-1');
      expect(summary.plan).toBe('Essential');
      expect(summary.is_complimentary).toBe(true);
      expect(summary.limits.aiMessagesLimit).toBe(2500);
    });
  });
});
