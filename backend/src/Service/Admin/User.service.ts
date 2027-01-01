import { Injectable, Inject, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { Redis } from 'ioredis';
import { user } from '@Database/Table/Admin/user';
import { user_role } from '@Database/Table/Admin/user_role';
import { company } from '@Database/Table/Admin/company';
import { knowledge_base } from '@Database/Table/CRM/knowledge_base';
import { instagram_lead } from '@Database/Table/CRM/instagram_lead';
import { ChangePasswordModel, ResetPasswordModel, UserModel } from '@Model/Admin/User.model';
import { Not } from 'typeorm';
import {
  buildPaginationMeta,
  parsePaginationQuery,
  type PaginationQueryInput,
} from '@Helper/Pagination.helper';
import { EmailService } from '../Email.service';
import { EncryptionService } from '../Encryption.service';
import { HashingService } from '../Hashing.service';
import { AuditLogService } from './AuditLog.service';
import { LogActionEnum } from '@Helper/Enum/AuditLogEnum';
import { SecurityAlertService } from '../Auth/SecurityAlert.service';

@Injectable()
export class UserService {
  constructor(
    private _EmailService: EmailService,
    private _EncryptionService: EncryptionService,
    private _HashingService: HashingService,
    private _AuditLogService: AuditLogService,
    private _SecurityAlertService: SecurityAlertService,
    @Optional() @Inject('REDIS_CLIENT') private _RedisClient?: Redis
  ) {
  }

  private sanitizeUserRecord(u: user | null) {
    if (!u) return u;
    const {
      password: _pw,
      two_factor_secret: _tfs,
      two_factor_recovery_codes: _tfrc,
      reset_otp: _otp,
      ...safe
    } = u as any;
    return safe;
  }

  async GetAllExpectSuperAdmin(query?: PaginationQueryInput) {
    const parsed = parsePaginationQuery(query, {
      defaultLimit: 10,
      maxLimit: 100,
      allowedSortFields: ['created_on', 'email', 'first_name'] as const,
      defaultSortBy: 'created_on',
      defaultSortOrder: 'DESC',
    });

    const qb = user.createQueryBuilder('u')
      .leftJoinAndSelect('u.user_role', 'ur')
      .addSelect('u.created_on')
      .where('ur.code IS DISTINCT FROM :adminCode', { adminCode: 'SUPER_ADMIN' });

    if (parsed.search) {
      qb.andWhere(
        '(u.email ILIKE :q OR COALESCE(u.first_name, \'\') ILIKE :q OR COALESCE(u.last_name, \'\') ILIKE :q)',
        { q: `%${parsed.search}%` },
      );
    }

    const sortCol = parsed.sortBy === 'email' ? 'u.email' : parsed.sortBy === 'first_name' ? 'u.first_name' : 'u.created_on';
    qb.orderBy(sortCol, parsed.sortOrder);

    if (parsed.isPaginated) {
      qb.take(parsed.limit).skip(parsed.skip);
      const [users, total] = await qb.getManyAndCount();
      return {
        Data: users.map((u) => this.sanitizeUserRecord(u)),
        Pagination: buildPaginationMeta(parsed.page, parsed.limit, total),
      };
    }

    const users = await qb.getMany();
    return users.map((u) => this.sanitizeUserRecord(u));
  }

  async GetById(UserId: string) {
    const found = await user.findOne({ where: { id: UserId } });
    return this.sanitizeUserRecord(found);
  }

  async Insert(UserData: UserModel, UserId: string) {
    const _UserData = new user();
    _UserData.user_role_id = UserData.user_role_id;
    _UserData.first_name = UserData.first_name;
    _UserData.last_name = UserData.last_name;
    _UserData.email = UserData.email;
    _UserData.password = UserData.password;
    _UserData.mobile = UserData.mobile;
    _UserData.created_by_id = UserId;
    _UserData.created_on = new Date();
    _UserData.password = await this._HashingService.Hash(UserData.password);
    await user.insert(_UserData);
    this._AuditLogService.AuditEmitEvent({ PerformedType: user.name, ActionType: LogActionEnum.Insert, PrimaryId: [_UserData.id] });
    return _UserData;
  }

  async Update(Id: string, UserData: UserModel, UserId: string) {
    const UserUpdateData = await user.findOne({ where: { id: Id } });
    if (!UserUpdateData) {
      throw new Error('Record not found')
    }
    UserUpdateData.user_role_id = UserData.user_role_id;
    UserUpdateData.first_name = UserData.first_name;
    UserUpdateData.last_name = UserData.last_name;
    UserUpdateData.email = UserData.email;
    UserUpdateData.password = UserData.password;
    UserUpdateData.mobile = UserData.mobile;
    UserUpdateData.updated_by_id = UserId;
    UserUpdateData.updated_on = new Date();
    delete UserUpdateData.password;
    delete UserUpdateData.email;
    await user.update(Id, UserUpdateData);
    this._AuditLogService.AuditEmitEvent({ PerformedType: user.name, ActionType: LogActionEnum.Update, PrimaryId: [UserUpdateData.id] });
  }

  async UpdateProfile(Id: string, email: string) {
    const UserUpdateData = await user.findOne({ where: { id: Id } });
    if (!UserUpdateData) {
      throw new Error('User not found');
    }
    
    const existing = await user.findOne({ where: { email, id: Not(Id) } });
    if (existing) {
      throw new Error('Email is already taken by another user');
    }

    UserUpdateData.email = email;
    UserUpdateData.updated_by_id = Id;
    UserUpdateData.updated_on = new Date();
    await UserUpdateData.save();
    
    this._AuditLogService.AuditEmitEvent({ 
      PerformedType: user.name, 
      ActionType: LogActionEnum.Update, 
      PrimaryId: [UserUpdateData.id] 
    });
    
    return UserUpdateData;
  }

  async SuspendOrActivate(Id: string, UserId: string) {
    const UserData = await user.findOne({ where: { id: Id } });
    if (!UserData) {
      throw new Error('User not found');
    }
    UserData.updated_by_id = UserId;
    UserData.updated_on = new Date();
    UserData.status = !UserData.status;
    await UserData.save();
    if (UserData.status == true) {
      this._AuditLogService.AuditEmitEvent({ PerformedType: user.name, ActionType: LogActionEnum.Active, PrimaryId: [UserData.id] });
    }
    else {
      this._AuditLogService.AuditEmitEvent({ PerformedType: user.name, ActionType: LogActionEnum.Suspend, PrimaryId: [UserData.id] });
    }
    return UserData;
  }

  async ForgotPassword(EmailId: string) {
    const UserData = await user.findOne({ where: { email: EmailId } });
    if (!UserData) {
      throw new Error("User not found");
    }
    const otp = crypto.randomInt(100000, 1000000);
    UserData.reset_otp = otp;
    await UserData.save();

    if (this._RedisClient) {
      try {
        await this._RedisClient.set(`pwd_reset_otp:${UserData.id}`, String(otp), 'EX', 15 * 60);
        await this._RedisClient.del(`pwd_reset_attempts:${UserData.id}`);
      } catch (err: any) {
        console.warn('[PWD RESET] Redis unavailable while saving OTP expiry:', err.message);
      }
    }

    const EncryptedUserId = this._EncryptionService.Encrypt(String(UserData.id));
    return await this._EmailService.ForgotPassword(EmailId, UserData.reset_otp, EncryptedUserId);
  }

  async ResetPassword(ResetPasswordData: ResetPasswordModel) {
    const decryptedId = this._EncryptionService.Decrypt(ResetPasswordData.user_id);
    const UserData = await user.findOne({ where: { id: decryptedId } });
    if (!UserData) {
      throw new Error("User not found");
    }

    const providedOtp = String(ResetPasswordData.reset_otp ?? '').trim();
    if (!providedOtp || UserData.reset_otp == null) {
      throw new Error("Invalid Reset OTP");
    }

    let expectedOtp = String(UserData.reset_otp);
    if (this._RedisClient) {
      try {
        const attempts = Number(await this._RedisClient.get(`pwd_reset_attempts:${UserData.id}`)) || 0;
        if (attempts >= 5) {
          UserData.reset_otp = null;
          await UserData.save();
          await this._RedisClient.del(`pwd_reset_otp:${UserData.id}`);
          throw new Error("Too many invalid reset attempts. Please request a new OTP.");
        }

        const redisOtp = await this._RedisClient.get(`pwd_reset_otp:${UserData.id}`);
        if (!redisOtp) {
          UserData.reset_otp = null;
          await UserData.save();
          throw new Error("Reset OTP has expired. Please request a new OTP.");
        }
        expectedOtp = redisOtp;
      } catch (err: any) {
        if (err.message?.includes('Too many') || err.message?.includes('expired')) {
          throw err;
        }
        console.warn('[PWD RESET] Redis unavailable, falling back to DB OTP:', err.message);
      }
    }

    const a = Buffer.from(providedOtp, 'utf8');
    const b = Buffer.from(expectedOtp, 'utf8');
    const matches = a.length === b.length && crypto.timingSafeEqual(a, b);
    if (!matches) {
      if (this._RedisClient) {
        try {
          const next = await this._RedisClient.incr(`pwd_reset_attempts:${UserData.id}`);
          if (next === 1) {
            await this._RedisClient.expire(`pwd_reset_attempts:${UserData.id}`, 15 * 60);
          }
        } catch {
          // Ignore Redis errors on counter increment.
        }
      }
      throw new Error("Invalid Reset OTP");
    }

    if (this._RedisClient) {
      try {
        await this._RedisClient.del(`pwd_reset_otp:${UserData.id}`);
        await this._RedisClient.del(`pwd_reset_attempts:${UserData.id}`);
      } catch {
        // Ignore Redis cleanup failure.
      }
    }

    UserData.password = await this._HashingService.Hash(ResetPasswordData.password);
    UserData.reset_otp = null;
    UserData.updated_by_id = UserData.id;
    UserData.updated_on = new Date()
    await UserData.save();
    return true;
  }

  async ChangePassword(UserId: string, ChangePasswordData: ChangePasswordModel) {
    const UserData = await user.findOne({ where: { id: UserId } });
    if (!UserData) {
      throw new Error("User not found");
    }
    const isOldPasswordMatch = await this._HashingService.Compare(ChangePasswordData.old_password, UserData.password);
    if (!isOldPasswordMatch) {
      throw new Error("Old password not matched");
    }
    UserData.password = await this._HashingService.Hash(ChangePasswordData.password);
    UserData.updated_by_id = UserId;
    UserData.updated_on = new Date();
    await UserData.save();
    return true;
  }

  async UserResetPassword(Id: string, UserData: UserModel, UserId: string) {
    UserData.updated_by_id = UserId;
    UserData.updated_on = new Date();
    UserData.password = await this._HashingService.Hash(UserData.password);
    await user.update(Id, UserData as any);
    this._AuditLogService.AuditEmitEvent({ PerformedType: user.name, ActionType: LogActionEnum.ResetPassword, PrimaryId: [UserData.id] });
    return UserData as user;
  }

  async InsertAdmin(adminData: any, UserId: string) {
    const existing = await user.findOne({ where: { email: adminData.email } });
    if (existing) {
      throw new Error('User already exists with this email');
    }

    let superAdminRole = await user_role.findOne({ where: { code: 'SUPER_ADMIN' } });
    if (!superAdminRole) {
      superAdminRole = new user_role();
      superAdminRole.name = 'Super Admin';
      superAdminRole.code = 'SUPER_ADMIN';
      superAdminRole.created_by_id = '0';
      superAdminRole.created_on = new Date();
      await superAdminRole.save();
    }

    const _UserData = new user();
    _UserData.user_role_id = superAdminRole.id;
    _UserData.first_name = adminData.first_name;
    _UserData.last_name = adminData.last_name;
    _UserData.email = adminData.email;
    _UserData.mobile = adminData.mobile;
    _UserData.super_admin_sub_role = adminData.super_admin_sub_role || 'Support';
    _UserData.created_by_id = UserId;
    _UserData.created_on = new Date();
    _UserData.password = await this._HashingService.Hash(adminData.password);
    await user.save(_UserData);
    this._AuditLogService.AuditEmitEvent({ PerformedType: user.name, ActionType: LogActionEnum.Insert, PrimaryId: [_UserData.id] });

    await this._SecurityAlertService.SendAlert(
      'New Admin Account Created',
      `A new platform Super Admin account has been created:\n- Email: ${_UserData.email}\n- Sub-role: ${_UserData.super_admin_sub_role}\n- Created by: user ID ${UserId}`
    );

    return _UserData;
  }

  async ExportUserData(userId: string, companyId?: string): Promise<any> {
    const userData = await user.findOne({
      where: { id: userId },
      relations: ['user_role', 'company']
    });

    if (!userData) {
      throw new Error('User not found');
    }

    const exportPayload: any = {
      export_generated_at: new Date().toISOString(),
      user_profile: {
        id: userData.id,
        first_name: userData.first_name,
        last_name: userData.last_name,
        email: userData.email,
        mobile: userData.mobile,
        role: userData.user_role?.name || userData.user_role?.code,
        two_factor_enabled: userData.two_factor_enabled,
        is_verified: userData.is_verified,
        created_at: userData.created_on,
        compliance_records: {
          terms_accepted_at: userData.terms_accepted_at,
          terms_version: userData.terms_version,
          privacy_accepted_at: userData.privacy_accepted_at,
          privacy_version: userData.privacy_version,
          marketing_consent: userData.marketing_consent,
          marketing_consent_at: userData.marketing_consent_at,
          marketing_unsubscribed_at: userData.marketing_unsubscribed_at
        }
      }
    };

    if (companyId) {
      const companyData = await company.findOne({ where: { id: companyId } });
      if (companyData) {
        exportPayload.workspace = {
          name: companyData.name,
          email: companyData.email,
          plan: companyData.plan,
          created_at: companyData.created_on,
          timezone: companyData.timezone,
          instagram_connected: !!companyData.instagram_business_id,
          instagram_page_id: companyData.instagram_page_id,
        };
      }

      // created_on is a select:false audit column, so it has to be requested explicitly.
      const kbItems = await knowledge_base.find({
        where: { company_id: companyId },
        select: { id: true, title: true, content: true, category: true, created_on: true }
      });
      exportPayload.knowledge_base = kbItems.map(kb => ({
        id: kb.id,
        title: kb.title,
        content: kb.content,
        category: kb.category,
        created_at: kb.created_on
      }));

      const leadItems = await instagram_lead.find({
        where: { company_id: companyId },
        select: {
          id: true, instagram_username: true, customer_name: true, lead_status: true,
          lead_score: true, last_intent: true, tags: true, notes: true, created_on: true
        }
      });
      exportPayload.leads_summary = leadItems.map(l => ({
        id: l.id,
        username: l.instagram_username,
        customer_name: l.customer_name,
        lead_status: l.lead_status,
        score: l.lead_score,
        intent: l.last_intent,
        tags: l.tags,
        notes: l.notes,
        created_at: l.created_on
      }));
    }

    return exportPayload;
  }
}
