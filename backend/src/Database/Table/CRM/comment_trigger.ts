import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseTable } from '../BaseTable';
import { company } from '../Admin/company';

@Entity()
@Index('idx_comment_trigger_company_created', ['company_id', 'created_on'])
@Index('idx_comment_trigger_company_active_created', ['company_id', 'is_active', 'created_on'])
export class comment_trigger extends BaseTable {
  @Column({ type: 'uuid' })
  @Index()
  company_id: string;

  @ManyToOne(() => company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: company;

  // Instagram media id the trigger is limited to; null = every post and reel.
  // Added by deployment/migrations/002_comment_trigger_media.sql.
  @Column({ type: 'varchar', length: 64, nullable: true })
  media_id: string | null;

  // Caption shown in the trigger list; display only, never used for matching.
  @Column({ type: 'text' })
  post_title: string;

  @Column({ type: 'text' })
  keyword: string;

  @Column({ type: 'text' })
  reply_message: string;

  // Optional public reply posted under the comment after the DM succeeds
  // (e.g. "Sent you a DM 📩"); null = DM only.
  // Added by deployment/migrations/005_comment_trigger_public_reply.sql.
  @Column({ type: 'text', nullable: true })
  public_reply_message: string | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;
}
