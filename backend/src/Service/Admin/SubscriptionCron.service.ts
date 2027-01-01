import { Injectable, Logger, Optional } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { subscription } from '@Database/Table/Admin/subscription';
import { subscription_history } from '@Database/Table/Admin/subscription_history';
import { company } from '@Database/Table/Admin/company';
import { LessThan } from 'typeorm';
import { CacheService } from '@Service/Cache.service';
import { CacheEnum } from '@Helper/Enum/CacheEnum';
import { getPlanLimits } from '@Config/PlanLimits';
import { InstagramGateway } from '../../Gateway/Instagram.gateway';

@Injectable()
export class SubscriptionCronService {
  private readonly logger = new Logger(SubscriptionCronService.name);

  constructor(
    private readonly _CacheService: CacheService,
    @Optional() private readonly _InstagramGateway?: InstagramGateway,
  ) {}

  // Runs every day at midnight
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleExpiredSubscriptions() {
    this.logger.debug('Running subscription expiration check...');
    
    try {
      const now = new Date();

      // Find all active subscriptions where the period end is in the past
      const expiredSubscriptions = await subscription.find({
        where: {
          subscription_status: 'active',
          current_period_end: LessThan(now)
        }
      });

      if (expiredSubscriptions.length > 0) {
        this.logger.debug(`Found ${expiredSubscriptions.length} expired subscriptions. Processing downgrades...`);
        
        for (const sub of expiredSubscriptions) {
          const targetStatus = sub.cancel_at_period_end ? 'cancelled' : 'expired';
          await subscription.update(sub.id, {
            subscription_status: targetStatus,
            updated_on: now,
          });

          const comp = await company.findOne({ where: { id: sub.company_id } });
          if (comp) {
            const previousPlan = comp.plan || sub.plan_id || 'Free';
            await company.update(comp.id, {
              plan: 'Free',
              plan_expires_at: null,
              updated_on: now,
            });
            await subscription_history.insert({
              company_id: comp.id,
              changed_by_user_id: null,
              changed_by_email: 'system@cron',
              source: 'cron_expired',
              previous_plan: previousPlan,
              new_plan: 'Free',
              previous_status: 'active',
              new_status: targetStatus,
              is_complimentary: false,
              period_start: sub.current_period_start,
              period_end: sub.current_period_end,
              usage_reset: false,
              reason: 'Subscription billing period ended',
              created_by_id: '00000000-0000-0000-0000-000000000000',
              created_on: now,
            });
            await this._CacheService.Remove(`${CacheEnum.Company}:*`, { id: comp.id });
            this._InstagramGateway?.emitPlanUpdated(comp.id, {
              plan: 'Free',
              plan_expires_at: null,
              is_complimentary: false,
              subscription_status: targetStatus,
              monthly_ai_usage: comp.monthly_ai_usage || 0,
              limits: getPlanLimits('Free'),
            });
            this.logger.log(`Downgraded company ${comp.name} to Free plan due to subscription expiration.`);
          }
        }
      } else {
        this.logger.debug('No expired subscriptions found.');
      }
    } catch (error) {
      this.logger.error('Failed to process subscription expirations', error);
    }
  }
}
