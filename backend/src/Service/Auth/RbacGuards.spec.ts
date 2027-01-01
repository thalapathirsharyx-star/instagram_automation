import '../../polyfills';
import 'reflect-metadata';
import { ForbiddenException, ExecutionContext } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { AdminSubRoleGuard, SUPER_ADMIN_ROLES_KEY } from './AdminSubRoleGuard.service';
import { ClientAdminGuard } from './ClientAdminGuard.service';
import { ImpersonationBlockGuard } from './ImpersonationBlockGuard.service';
import { JwtAuthGuard } from './JwtAuthGuard.service';
import { TeamService } from '../Team.service';
import { user } from '@Database/Table/Admin/user';
import { UserController } from '@Controller/Admin/User.controller';
import { CompanyController } from '@Controller/Admin/Company.controller';
import { CountryController } from '@Controller/Admin/Country.controller';
import { CurrencyController } from '@Controller/Admin/Currency.controller';
import { EmailConfigController } from '@Controller/Admin/EmailConfig.controller';
import { UserRoleController } from '@Controller/Admin/UserRole.controller';
import { AutoNumberController } from '@Controller/Admin/AutoNumber.controller';
import { TeamController } from '@Controller/Team.controller';
import { InstagramController } from '@Controller/Instagram.controller';
import { ProductCatalogController } from '@Controller/ProductCatalog.controller';

function mockContext(reqUser: any, handler = () => undefined, targetClass: any = class Dummy {}): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ user: reqUser }),
    }),
    getHandler: () => handler,
    getClass: () => targetClass,
  } as unknown as ExecutionContext;
}

describe('RBAC Guards & Endpoint Authorization', () => {
  afterEach(() => jest.restoreAllMocks());

  describe('AdminSubRoleGuard', () => {
    it('rejects non-SUPER_ADMIN users even when sub-role metadata is present', () => {
      const reflector = new Reflector();
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['Owner']);
      const guard = new AdminSubRoleGuard(reflector);

      expect(() => guard.canActivate(mockContext({ user_role_code: 'CLIENT_ADMIN' }))).toThrow(ForbiddenException);
      expect(() => guard.canActivate(mockContext({ user_role_code: 'AGENT' }))).toThrow(ForbiddenException);
      expect(() => guard.canActivate(mockContext(undefined))).toThrow(ForbiddenException);
    });

    it('rejects non-SUPER_ADMIN users even when no @SuperAdminRoles metadata is declared', () => {
      const reflector = new Reflector();
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
      const guard = new AdminSubRoleGuard(reflector);

      expect(() => guard.canActivate(mockContext({ user_role_code: 'CLIENT_ADMIN' }))).toThrow(ForbiddenException);
    });

    it('enforces sub-role matching for SUPER_ADMIN users', () => {
      const reflector = new Reflector();
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['Owner', 'Security']);
      const guard = new AdminSubRoleGuard(reflector);

      expect(guard.canActivate(mockContext({ user_role_code: 'SUPER_ADMIN', super_admin_sub_role: 'Security' }))).toBe(true);
      expect(guard.canActivate(mockContext({ user_role_code: 'SUPER_ADMIN' }))).toBe(true);
      expect(() =>
        guard.canActivate(mockContext({ user_role_code: 'SUPER_ADMIN', super_admin_sub_role: 'Support' }))
      ).toThrow(ForbiddenException);
    });
  });

  describe('ClientAdminGuard', () => {
    const guard = new ClientAdminGuard();

    it('allows CLIENT_ADMIN with a company_id', () => {
      expect(guard.canActivate(mockContext({ user_role_code: 'CLIENT_ADMIN', company_id: 'c1' }))).toBe(true);
    });

    it('rejects AGENT, SUPER_ADMIN, and users missing company_id', () => {
      expect(() => guard.canActivate(mockContext({ user_role_code: 'AGENT', company_id: 'c1' }))).toThrow(ForbiddenException);
      expect(() => guard.canActivate(mockContext({ user_role_code: 'SUPER_ADMIN', company_id: 'c1' }))).toThrow(ForbiddenException);
      expect(() => guard.canActivate(mockContext({ user_role_code: 'CLIENT_ADMIN' }))).toThrow(ForbiddenException);
    });
  });

  describe('TeamService.removeTeamMember', () => {
    const teamService = new TeamService({} as any);

    it('prevents removing self or a CLIENT_ADMIN workspace owner', async () => {
      jest.spyOn(user, 'findOne').mockResolvedValueOnce({
        id: 'u-self',
        company_id: 'c1',
        user_role: { code: 'AGENT' },
      } as any);
      await expect(teamService.removeTeamMember('c1', 'u-self', 'u-self')).rejects.toThrow(/own account/);

      jest.spyOn(user, 'findOne').mockResolvedValueOnce({
        id: 'u-owner',
        company_id: 'c1',
        user_role: { code: 'CLIENT_ADMIN' },
      } as any);
      await expect(teamService.removeTeamMember('c1', 'u-owner', 'u-other')).rejects.toThrow(/Workspace owners/);
    });

    it('allows removing an AGENT in the same company', async () => {
      const target = { id: 'u-agent', company_id: 'c1', user_role: { code: 'AGENT' } };
      jest.spyOn(user, 'findOne').mockResolvedValueOnce(target as any);
      const removeSpy = jest.spyOn(user, 'remove').mockResolvedValueOnce(target as any);

      const res = await teamService.removeTeamMember('c1', 'u-agent', 'u-owner');
      expect(res).toEqual({ success: true });
      expect(removeSpy).toHaveBeenCalledWith(target);
    });
  });

  describe('Controller guard metadata', () => {
    it('protects legacy admin controllers with JwtAuthGuard and AdminSubRoleGuard', () => {
      for (const ctrl of [CountryController, CurrencyController, EmailConfigController, UserRoleController, AutoNumberController]) {
        const guards = Reflect.getMetadata(GUARDS_METADATA, ctrl);
        expect(guards).toEqual(expect.arrayContaining([JwtAuthGuard, AdminSubRoleGuard]));
        expect(Reflect.getMetadata(SUPER_ADMIN_ROLES_KEY, ctrl)).toBeDefined();
      }
    });

    it('protects UserController admin & legacy endpoints and blocks impersonation on profile/password', () => {
      for (const method of ['List', 'ById', 'Insert', 'Update', 'SuspendOrActivate', 'ResetPassword', 'Get2faPolicy']) {
        const fn = (UserController.prototype as any)[method];
        expect(Reflect.getMetadata(GUARDS_METADATA, fn)).toEqual(expect.arrayContaining([JwtAuthGuard, AdminSubRoleGuard]));
      }
      expect(Reflect.getMetadata(GUARDS_METADATA, UserController.prototype.ChangePassword)).toEqual(
        expect.arrayContaining([JwtAuthGuard, ImpersonationBlockGuard])
      );
      expect(Reflect.getMetadata(GUARDS_METADATA, UserController.prototype.UpdateProfile)).toEqual(
        expect.arrayContaining([JwtAuthGuard, ImpersonationBlockGuard])
      );
    });

    it('protects CompanyController admin, billing, and automation endpoints', () => {
      for (const method of ['Get', 'Update']) {
        const fn = (CompanyController.prototype as any)[method];
        expect(Reflect.getMetadata(GUARDS_METADATA, fn)).toEqual(expect.arrayContaining([JwtAuthGuard, AdminSubRoleGuard]));
      }
      for (const method of ['UpdatePlan', 'CreateRazorpayOrder', 'VerifyRazorpayPayment', 'GetInvoices']) {
        const fn = (CompanyController.prototype as any)[method];
        expect(Reflect.getMetadata(GUARDS_METADATA, fn)).toEqual(
          expect.arrayContaining([JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard])
        );
      }
      expect(Reflect.getMetadata(GUARDS_METADATA, CompanyController.prototype.UpdateAutomationSettings)).toEqual(
        expect.arrayContaining([JwtAuthGuard, ImpersonationBlockGuard])
      );
    });

    it('protects TeamController, InstagramController, and ProductCatalogController appropriately', () => {
      expect(Reflect.getMetadata(GUARDS_METADATA, TeamController)).toEqual(expect.arrayContaining([JwtAuthGuard, ClientAdminGuard]));
      expect(Reflect.getMetadata(GUARDS_METADATA, TeamController.prototype.AddTeamMember)).toEqual(
        expect.arrayContaining([JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard])
      );
      expect(Reflect.getMetadata(GUARDS_METADATA, InstagramController.prototype.PurgeData)).toEqual(
        expect.arrayContaining([JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard])
      );
      expect(Reflect.getMetadata(GUARDS_METADATA, InstagramController.prototype.updatePrompt)).toEqual(
        expect.arrayContaining([JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard])
      );
      expect(Reflect.getMetadata(GUARDS_METADATA, ProductCatalogController.prototype.AddProduct)).toEqual(
        expect.arrayContaining([JwtAuthGuard, ImpersonationBlockGuard])
      );
    });
  });
});
