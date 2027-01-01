import { Injectable, CanActivate, ExecutionContext, ForbiddenException, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export const SUPER_ADMIN_ROLES_KEY = 'super_admin_roles';
export const SuperAdminRoles = (...roles: ('Owner' | 'Support' | 'Security')[]) => SetMetadata(SUPER_ADMIN_ROLES_KEY, roles);

@Injectable()
export class AdminSubRoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Fail closed so non-admin tenants can never bypass endpoints guarded by AdminSubRoleGuard.
    if (user?.user_role_code !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Access denied. Super Admin privileges required.');
    }

    const requiredRoles = this.reflector.getAllAndOverride<('Owner' | 'Support' | 'Security')[]>(
      SUPER_ADMIN_ROLES_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const subRole = user.super_admin_sub_role || 'Owner';
    const hasRole = requiredRoles.includes(subRole as any);
    if (!hasRole) {
      throw new ForbiddenException(`Access denied. Requires one of the following Super Admin sub-roles: ${requiredRoles.join(', ')}`);
    }

    return true;
  }
}
