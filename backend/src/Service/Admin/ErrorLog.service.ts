import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { error_log } from '@Database/Table/Admin/error_log';
import { ErrorLogDeleteModel, ErrorLogLazyLoadModel } from '@Model/Admin/ErrorLog.model';
import { DataSource, LessThanOrEqual } from 'typeorm';

@Injectable()
export class ErrorLogService {
  constructor(
    private _DataSource: DataSource
  ) {

  }

  async LazyLoadList(ErrorLogLazyLoadData: ErrorLogLazyLoadModel) {
    const queryBuilder = this._DataSource.manager.createQueryBuilder(error_log, 'el');
    queryBuilder
      .select(['el.*', 'SUM(1) OVER() AS total_count'])
      .where('el.created_on BETWEEN :start_date AND :end_date', {
        start_date: ErrorLogLazyLoadData.start_date,
        end_date: ErrorLogLazyLoadData.end_date,
      });
    queryBuilder.andWhere('el.created_by_id = :user_id', {
      user_id: ErrorLogLazyLoadData.user_id,
    });
    queryBuilder.orderBy('el.created_on', 'DESC');
    queryBuilder
      .limit(ErrorLogLazyLoadData.take)
      .offset(ErrorLogLazyLoadData.skip);
    return await queryBuilder.getRawMany();
  }

  async DeleteByAsOfDate(ErrorLogDeleteData: ErrorLogDeleteModel) {
    const secret = process.env.ERROR_LOG_DELETE_SECRET;
    if (!secret) {
      throw new Error('Error log deletion secret is not configured');
    }
    const providedBuf = Buffer.from(String(ErrorLogDeleteData?.password ?? ''), 'utf8');
    const secretBuf = Buffer.from(secret, 'utf8');
    const matches =
      providedBuf.length === secretBuf.length &&
      crypto.timingSafeEqual(providedBuf, secretBuf);

    if (matches) {
      await error_log.delete({ created_on: LessThanOrEqual(ErrorLogDeleteData.as_of_date) });
    } else {
      throw new Error('Password incorrect');
    }
  }

}

