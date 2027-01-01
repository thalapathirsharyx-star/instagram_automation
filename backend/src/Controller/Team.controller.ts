import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TeamService, type TeamListQuery } from '@Service/Team.service';
import { JWTAuthController } from '@Controller/JWTAuth.controller';
import { ResponseEnum } from '@Helper/Enum/ResponseEnum';
import { JwtAuthGuard } from '@Service/Auth/JwtAuthGuard.service';
import { ClientAdminGuard } from '@Service/Auth/ClientAdminGuard.service';
import { ImpersonationBlockGuard } from '@Service/Auth/ImpersonationBlockGuard.service';

@Controller({ path: "Team", version: '1' })
@ApiTags("Team")
@UseGuards(JwtAuthGuard, ClientAdminGuard)
export class TeamController extends JWTAuthController {
  constructor(private _TeamService: TeamService) {
    super();
  }

  @Get('List')
  async GetTeamMembers(@Req() req: any, @Query() query: TeamListQuery) {
    const user = req.user;
    if (!user || !user.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }
    const result: any = await this._TeamService.getTeamMembers(user.company_id, query);
    if (Array.isArray(result)) {
      return { Type: ResponseEnum.Success, Success: true, Data: result };
    }
    return {
      Type: ResponseEnum.Success,
      Success: true,
      Data: result.items,
      Pagination: result.pagination,
      Summary: result.summary,
    };
  }

  @Post('Add')
  @UseGuards(JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard)
  async AddTeamMember(@Body() body: any, @Req() req: any) {
    const user = req.user;
    if (!user || !user.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }
    
    try {
      const data = await this._TeamService.addTeamMember(user.company_id, body);
      return { Type: ResponseEnum.Success, Message: 'Team member added successfully', data };
    } catch (e: any) {
      return this.SendResponse(ResponseEnum.Error, e.message);
    }
  }

  @Delete('Remove/:id')
  @UseGuards(JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard)
  async RemoveTeamMember(@Param('id') id: string, @Req() req: any) {
    const user = req.user;
    if (!user || !user.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }

    try {
      await this._TeamService.removeTeamMember(user.company_id, id, user.user_id);
      return this.SendResponse(ResponseEnum.Success, "Team member removed successfully");
    } catch (e: any) {
      return this.SendResponse(ResponseEnum.Error, e.message);
    }
  }
}
