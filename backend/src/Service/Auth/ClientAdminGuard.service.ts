import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

/**
 * Restricts workspace-owner endpoints (billing, team, AI persona, data purge) to CLIENT_ADMIN users.
 */
@Injectable()
export class ClientAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.company_id || user?.user_role_code !== 'CLIENT_ADMIN') {
      throw new ForbiddenException('Access denied. Workspace owner privileges required.');
    }

    return true;
  }
}
