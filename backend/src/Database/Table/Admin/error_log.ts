/**
 * @author VarunAnand
 */
import { Column, Entity, Index } from "typeorm";
import { BaseTable } from "../BaseTable";

@Entity()
@Index('idx_error_log_user_created', ['created_by_id', 'created_on'])
@Index('idx_error_log_created_on', ['created_on'])
export class error_log extends BaseTable {
  @Column()
  url: string;

  @Column()
  ipaddress: string;

  @Column({ type: "text" })
  message: string;

  @Column({ nullable: true })
  created_by_name: string;

}
