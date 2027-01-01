import { Body, Controller, Get, Patch, Put, Post, Query, Req, Param, ForbiddenException, UseGuards } from '@nestjs/common';
import { CompanyModel } from '@Model/Admin/Company.model';
import { CurrentUser } from '@Helper/Common.helper';
import { ApiTags } from '@nestjs/swagger';
import {
  CompanyService,
  AdminUpdateSubscriptionDto,
  AdminCompanyListQuery,
  AdminActivityQuery,
  AdminSubscriptionDetailQuery,
  CompanyInvoicesQuery,
} from '@Service/Admin/Company.service';
import { AuthService } from '@Service/Auth/Auth.service';
import { ResponseEnum } from '@Helper/Enum/ResponseEnum';
import { JWTAuthController } from '@Controller/JWTAuth.controller';
import { AdminSubRoleGuard, SuperAdminRoles } from '@Service/Auth/AdminSubRoleGuard.service';
import { TwoFactorEnforcedGuard } from '@Service/Auth/TwoFactorEnforcedGuard.service';
import { ClientAdminGuard } from '@Service/Auth/ClientAdminGuard.service';
import { JwtAuthGuard } from '@Service/Auth/JwtAuthGuard.service';
import { ImpersonationBlockGuard } from '@Service/Auth/ImpersonationBlockGuard.service';

@Controller({ path: "Company", version: '1' })
@ApiTags("Company")
export class CompanyController extends JWTAuthController {

  constructor(
    private _CompanyService: CompanyService,
    private _AuthService: AuthService
  ) {
    super()
  }

  @Get('Get')
  @UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)
  @SuperAdminRoles('Owner')
  async Get() {
    const EmailData = await this._CompanyService.Get();
    return EmailData;
  }

  @Patch('Update')
  @UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)
  @SuperAdminRoles('Owner')
  async Update(@Body() CompanyData: CompanyModel, @CurrentUser() UserId: string) {
    if (CompanyData.id > "0") {
      await this._CompanyService.Update(CompanyData.id, CompanyData, UserId);
    }
    else {
      await this._CompanyService.Insert(CompanyData, UserId);
    }
    return this.SendResponse(ResponseEnum.Success, ResponseEnum.Updated);
  }


  @Get('Admin/All')
  @UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)
  @SuperAdminRoles('Owner', 'Support')
  async GetAllForAdmin(@Req() req: any, @Query() query: AdminCompanyListQuery) {
    if (req.user.user_role_code !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only Super Admins can access this list');
    }
    return await this._CompanyService.GetAllForAdmin(query);
  }

  @Get('Admin/RevenueSummary')
  @UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)
  @SuperAdminRoles('Owner', 'Support')
  async GetAdminRevenueSummary() {
    const data = await this._CompanyService.getAdminRevenueSummary();
    return { Type: ResponseEnum.Success, Data: data };
  }

  @Get('Admin/Activity')
  @UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)
  @SuperAdminRoles('Owner', 'Support')
  async GetAdminActivityFeed(@Query() query: AdminActivityQuery) {
    const result = await this._CompanyService.getAdminActivityFeed(query);
    return { Type: ResponseEnum.Success, ...result };
  }

  @Patch('Admin/ToggleStatus/:id')
  @UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)
  @SuperAdminRoles('Owner')
  async ToggleStatus(@Param('id') id: string, @CurrentUser() UserId: string, @Req() req: any) {
    if (req.user.user_role_code !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only Super Admins can manage client status');
    }
    await this._CompanyService.ToggleStatus(id, UserId);
    return this.SendResponse(ResponseEnum.Success, 'Client status updated');
  }

  @Get('Admin/:companyId/Subscription')
  @UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)
  @SuperAdminRoles('Owner', 'Support')
  async GetAdminCompanySubscription(
    @Param('companyId') companyId: string,
    @Query() query: AdminSubscriptionDetailQuery,
  ) {
    const data = await this._CompanyService.getAdminCompanySubscription(companyId, query);
    return { Type: ResponseEnum.Success, Data: data };
  }

  @Patch('Admin/:companyId/Subscription')
  @UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)
  @SuperAdminRoles('Owner')
  async UpdateAdminCompanySubscription(
    @Param('companyId') companyId: string,
    @Body() body: AdminUpdateSubscriptionDto,
    @Req() req: any,
  ) {
    const data = await this._CompanyService.updateAdminCompanySubscription(
      companyId,
      { user_id: req.user?.user_id, email: req.user?.email },
      body,
    );
    return { Type: ResponseEnum.Success, Message: 'Subscription updated successfully', Data: data };
  }

  @Get('SubscriptionSummary')
  @UseGuards(JwtAuthGuard)
  async GetSubscriptionSummary(@Req() req: any) {
    const companyId = req.user?.company_id;
    if (!companyId) {
      return this.SendResponse(ResponseEnum.Error, 'No company associated with this account.');
    }
    const data = await this._CompanyService.getSubscriptionSummary(companyId);
    return { Type: ResponseEnum.Success, Data: data };
  }

  @Put('UpdatePlan')
  @UseGuards(JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard)
  async UpdatePlan(@Body() body: { plan: string }, @Req() req: any) {
    const user = req.user;
    if (!user?.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }
    if (body?.plan !== 'Free') {
      throw new ForbiddenException('Paid plan upgrades require verified checkout payment.');
    }
    await this._CompanyService.UpdatePlan(user.company_id, 'Free', user.user_id, user.email);
    return this.SendResponse(ResponseEnum.Success, 'Subscription updated to Free');
  }

  @Post('CreateRazorpayOrder')
  @UseGuards(JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard)
  async CreateRazorpayOrder(@Body() body: { plan: string }, @Req() req: any) {
    if (!req.user?.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }
    const order = await this._CompanyService.createRazorpayOrder(req.user.company_id, body?.plan);
    return { Type: ResponseEnum.Success, Data: order };
  }

  @Post('VerifyRazorpayPayment')
  @UseGuards(JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard)
  async VerifyRazorpayPayment(@Body() body: {
    razorpay_order_id: string,
    razorpay_payment_id: string,
    razorpay_signature: string,
    plan: string
  }, @Req() req: any) {
    const user = req.user;
    if (!user?.company_id) return this.SendResponse(ResponseEnum.Error, "No company associated.");

    const result = await this._CompanyService.verifyAndApplyRazorpayPayment(user.company_id, user.user_id, body);
    return this.SendResponse(ResponseEnum.Success, result.message);
  }

  @Put('AutomationSettings')
  @UseGuards(JwtAuthGuard, ImpersonationBlockGuard)
  async UpdateAutomationSettings(@Body() body: any, @Req() req: any) {
    const user = req.user;
    if (!user?.company_id) return this.SendResponse(ResponseEnum.Error, "No company associated.");
    
    await this._CompanyService.UpdateAutomationSettings(user.company_id, body, user.user_id);
    return this.SendResponse(ResponseEnum.Success, "Automation settings updated.");
  }

  @Post('Admin/Impersonate/:companyId')
  @UseGuards(JwtAuthGuard, TwoFactorEnforcedGuard, AdminSubRoleGuard)
  @SuperAdminRoles('Owner', 'Support')
  async Impersonate(@Param('companyId') companyId: string, @CurrentUser() UserId: string) {
    const result = await this._AuthService.Impersonate(UserId, companyId);
    return { Type: ResponseEnum.Success, Message: 'Impersonation session started', result };
  }

  @Get('Invoices')
  @UseGuards(JwtAuthGuard, ClientAdminGuard, ImpersonationBlockGuard)
  async GetInvoices(@Req() req: any, @Query() query: CompanyInvoicesQuery) {
    const user = req.user;
    if (!user?.company_id) return this.SendResponse(ResponseEnum.Error, "No company associated.");

    try {
      const result = await this._CompanyService.getCompanyInvoices(user.company_id, query);
      return {
        Type: ResponseEnum.Success,
        Data: result.items,
        ...(result.pagination ? { Pagination: result.pagination } : {}),
      };
    } catch (err) {
      console.error(err);
      return this.SendResponse(ResponseEnum.Error, "Failed to fetch invoices");
    }
  }
}