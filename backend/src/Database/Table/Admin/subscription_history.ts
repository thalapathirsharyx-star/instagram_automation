import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseTable } from '../BaseTable';
import { company } from './company';

export type SubscriptionChangeSource =
  | 'admin_manual'
  | 'admin_complimentary'
  | 'razorpay'
  | 'client_downgrade'
  | 'cron_expired';

/**
 * Immutable audit record for every workspace subscription transition.
 * Mirrors billing/admin mutations reliably on PostgreSQL (where legacy
 * AuditLogService is disabled and targets MySQL/InfluxDB).
 */
@Entity()
@Index('idx_subscription_history_company_created', ['company_id', 'created_on'])
export class subscription_history extends BaseTable {
  @Column({ type: 'uuid' })
  @Index()
  company_id: string;

  @ManyToOne(() => company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: company;

  @Column({ type: 'varchar', nullable: true })
  changed_by_user_id: string | null;

  @Column({ type: 'varchar', nullable: true })
  changed_by_email: string | null;

  @Column({ type: 'varchar', default: 'admin_manual' })
  source: SubscriptionChangeSource;

  @Column({ type: 'varchar', nullable: true })
  previous_plan: string | null;

  @Column({ type: 'varchar' })
  new_plan: string;

  @Column({ type: 'varchar', nullable: true })
  previous_status: string | null;

  @Column({ type: 'varchar' })
  new_status: string;

  @Column({ type: 'boolean', default: false })
  is_complimentary: boolean;

  @Column({ type: 'timestamp', nullable: true })
  period_start: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  period_end: Date | null;

  @Column({ type: 'boolean', default: false })
  usage_reset: boolean;

  @Column({ type: 'text', nullable: true })
  reason: string | null;
}
