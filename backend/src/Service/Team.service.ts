import { Injectable, BadRequestException } from '@nestjs/common';
import { user } from '@Database/Table/Admin/user';
import { user_role } from '@Database/Table/Admin/user_role';
import { HashingService } from './Hashing.service';
import { PLAN_LIMITS } from '@Config/PlanLimits';
import { company as CompanyTable } from '@Database/Table/Admin/company';
import {
  buildPaginationMeta,
  parsePaginationQuery,
  type PaginationQueryInput,
} from '@Helper/Pagination.helper';

export interface TeamListQuery extends PaginationQueryInput {
  role?: string;
}

@Injectable()
export class TeamService {
  constructor(private _HashingService: HashingService) {}

  async getTeamMembers(companyId: string, query?: TeamListQuery) {
    const parsed = parsePaginationQuery(query, {
      defaultLimit: 10,
      maxLimit: 100,
      allowedSortFields: ['created_on', 'first_name', 'email'] as const,
      defaultSortBy: 'created_on',
      defaultSortOrder: 'DESC',
    });

    const qb = user.createQueryBuilder('u')
      .leftJoinAndSelect('u.user_role', 'ur')
      .select([
        'u.id',
        'u.first_name',
        'u.last_name',
        'u.email',
        'u.status',
        'u.created_on',
        'ur.id',
        'ur.name',
        'ur.code',
      ])
      .where('u.company_id = :companyId', { companyId });

    if (query?.role && query.role !== 'all') {
      qb.andWhere('ur.code = :roleCode', { roleCode: query.role });
    }

    if (parsed.search) {
      qb.andWhere(
        "(u.email ILIKE :q OR COALESCE(u.first_name, '') ILIKE :q OR COALESCE(u.last_name, '') ILIKE :q)",
        { q: `%${parsed.search}%` },
      );
    }

    const sortCol =
      parsed.sortBy === 'email'
        ? 'u.email'
        : parsed.sortBy === 'first_name'
          ? 'u.first_name'
          : 'u.created_on';
    qb.orderBy(sortCol, parsed.sortOrder);

    const mapMember = (m: user) => ({
      id: m.id,
      first_name: m.first_name,
      last_name: m.last_name,
      email: m.email,
      status: m.status,
      created_on: m.created_on,
      role: m.user_role?.name,
    });

    if (!parsed.isPaginated && !parsed.search && (!query?.role || query.role === 'all')) {
      const members = await qb.getMany();
      return members.map(mapMember);
    }

    const [[members, total], totalMembers] = await Promise.all([
      qb.take(parsed.limit).skip(parsed.skip).getManyAndCount(),
      user.count({ where: { company_id: companyId } }),
    ]);

    return {
      items: members.map(mapMember),
      pagination: buildPaginationMeta(parsed.page, parsed.limit, total),
      summary: { totalMembers },
    };
  }

  async addTeamMember(companyId: string, data: any) {
    const company = await CompanyTable.findOne({ where: { id: companyId } });
    if (!company) {
      throw new BadRequestException("Company not found");
    }

    const currentPlan = company.plan || 'Free';
    const limits = PLAN_LIMITS[currentPlan] || PLAN_LIMITS.Free;

    const currentMembersCount = await user.count({ where: { company_id: companyId } });
    if (currentMembersCount >= limits.teamUsersLimit) {
      throw new BadRequestException(`Team member limit reached. Your '${currentPlan}' plan allows up to ${limits.teamUsersLimit} users. Please upgrade your plan.`);
    }

    let agentRole = await user_role.findOne({ where: { code: 'AGENT' } });
    if (!agentRole) {
      agentRole = new user_role();
      agentRole.name = 'Agent';
      agentRole.code = 'AGENT';
      agentRole.created_by_id = '0';
      agentRole.created_on = new Date();
      await agentRole.save();
    }

    const existingUser = await user.findOne({ where: { email: data.email } });
    if (existingUser) {
      throw new BadRequestException("User already exists with this email");
    }

    const newUser = new user();
    newUser.first_name = data.first_name;
    newUser.last_name = data.last_name || '';
    newUser.email = data.email;
    newUser.password = await this._HashingService.Hash(data.password);
    newUser.user_role_id = agentRole.id;
    newUser.company_id = companyId;
    newUser.created_by_id = '0';
    newUser.created_on = new Date();
    newUser.is_verified = true;
    await newUser.save();

    return { id: newUser.id, email: newUser.email };
  }

  async removeTeamMember(companyId: string, memberId: string, actorUserId?: string) {
    const member = await user.findOne({
      where: { id: memberId, company_id: companyId },
      relations: ['user_role']
    });
    if (!member) {
      throw new BadRequestException("Team member not found or access denied");
    }
    if (actorUserId && member.id === actorUserId) {
      throw new BadRequestException("You cannot remove your own account");
    }
    if (member.user_role?.code === 'CLIENT_ADMIN') {
      throw new BadRequestException("Workspace owners cannot be removed");
    }

    await user.remove(member);
    return { success: true };
  }
}
