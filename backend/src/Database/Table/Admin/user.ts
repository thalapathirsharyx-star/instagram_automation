/**
 * @author VarunAnand
 */
import { AuditLogIdentity, AuditLogTableRemoveColumns } from '@Helper/AuditLog.decorators';
import { Entity, Column, JoinColumn, ManyToOne, Index } from 'typeorm';
import { BaseTable } from '../BaseTable';
import { user_role } from './user_role';
import { company } from './company';

@Entity()
@Index('idx_user_company_created', ['company_id', 'created_on'])
export class user extends BaseTable {
  @Column({ type: 'uuid' })
  @Index()
  user_role_id: string;

  @ManyToOne(() => user_role, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_role_id' })
  user_role: user_role;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  company_id: string;

  @ManyToOne(() => company, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'company_id' })
  company: company;

  @Column({ type: "text", nullable: true })
  first_name: string;

  @Column({ type: "text", nullable: true })
  last_name: string;

  @AuditLogIdentity()
  @Column({ unique: true })
  email: string;

  @AuditLogTableRemoveColumns()
  @Column({ type: 'text' })
  password: string;

  @Column({ nullable: true })
  mobile: string;

  @Column({ type: "bigint", nullable: true })
  reset_otp: number;

  @Column({ type: 'text', nullable: true })
  super_admin_sub_role: 'Owner' | 'Support' | 'Security';

  @Column({ type: 'boolean', default: false })
  two_factor_enabled: boolean;

  @Column({ type: 'boolean', default: false })
  is_verified: boolean;

  @Column({ type: 'text', nullable: true })
  two_factor_secret: string;

  @Column({ type: 'json', nullable: true })
  two_factor_recovery_codes: string[];

  @Column({ type: 'timestamp', nullable: true })
  two_factor_enforced_at: Date;

  @Column({ type: 'text', nullable: true })
  last_login_ip: string;

  @Column({ type: 'integer', default: 0 })
  failed_login_count: number;

  @Column({ type: 'timestamp with time zone', nullable: true })
  terms_accepted_at: Date;

  @Column({ type: 'varchar', length: 32, nullable: true })
  terms_version: string;

  @Column({ type: 'timestamp with time zone', nullable: true })
  privacy_accepted_at: Date;

  @Column({ type: 'varchar', length: 32, nullable: true })
  privacy_version: string;

  @Column({ type: 'boolean', default: false })
  marketing_consent: boolean;

  @Column({ type: 'timestamp with time zone', nullable: true })
  marketing_consent_at: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  marketing_unsubscribed_at: Date;
}
