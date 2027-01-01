import { Controller, Post, Get, Body, Query, Res, UseGuards, Ip } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ResponseEnum } from '@Helper/Enum/ResponseEnum';
import { ForgotPasswordModel, ResetPasswordModel, RegisterModel } from '@Model/Admin/User.model';
import { UserLoginModel } from '@Model/Admin/UserLogin.model';
import { UserService } from '@Service/Admin/User.service';
import { AuthService } from '@Service/Auth/Auth.service';
import { AuthBaseController } from '@Controller/AuthBase.controller';
import { JwtAuthGuard } from '@Service/Auth/JwtAuthGuard.service';
import { RateLimitGuard, RateLimit } from '@Service/Auth/RateLimitGuard.service';
import { CurrentUser } from '@Helper/Common.helper';

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class VerifyEmailModel {
  token: string;
}

export class ResendVerificationModel {
  email: string;
}

export class Verify2FaModel {
  token: string;
}

export class Confirm2FaModel {
  temp_token: string;
  totp_code: string;
}

@Controller({ path: "Auth", version: '1' })
@ApiTags("Auth")
export class LoginController extends AuthBaseController {
  constructor(
    private _AuthService: AuthService,
    private _UserService: UserService
  ) {
    super();
  }

  @Post('Login')
  @UseGuards(RateLimitGuard)
  @RateLimit(10, 60, 'ip')
  async UserLogin(@Body() UserLogin: UserLoginModel) {
    const result = await this._AuthService.ValidateUser(UserLogin.email, UserLogin.password);
    return { Type: ResponseEnum.Success, Message: 'Login Successfully', result };
  }

  @Post('GoogleLogin')
  @UseGuards(RateLimitGuard)
  @RateLimit(15, 60, 'ip')
  async GoogleLogin(@Body() data: { email?: string; accessToken?: string }) {
    // The email is NOT trusted — it is derived from the verified Google token.
    const result = await this._AuthService.GoogleLogin(data.accessToken);
    return { Type: ResponseEnum.Success, Message: 'Logged in via Google Successfully', result };
  }

  @Post('FacebookLogin')
  @UseGuards(RateLimitGuard)
  @RateLimit(15, 60, 'ip')
  async FacebookLogin(@Body() data: { accessToken: string }) {
    const result = await this._AuthService.FacebookLogin(data.accessToken);
    return { Type: ResponseEnum.Success, Message: 'Logged in via Facebook Successfully', result };
  }

  @Post('Register')
  @UseGuards(RateLimitGuard)
  @RateLimit(5, 300, 'ip')
  async Register(@Body() RegisterData: RegisterModel) {
    const result = await this._AuthService.Register(RegisterData);
    return { Type: ResponseEnum.Success, Message: 'Registered Successfully', result };
  }

  @Post('VerifyEmail')
  @UseGuards(RateLimitGuard)
  @RateLimit(15, 60, 'ip')
  async VerifyEmail(@Body() data: VerifyEmailModel) {
    const result = await this._AuthService.VerifyEmailToken(data.token);
    return { Type: ResponseEnum.Success, Message: 'Email verified successfully', result };
  }

  @Post('ResendVerification')
  @UseGuards(RateLimitGuard)
  @RateLimit(5, 300, 'ip')
  async ResendVerification(@Body() data: ResendVerificationModel) {
    const result = await this._AuthService.ResendVerificationEmail(data.email);
    return { Type: ResponseEnum.Success, Message: 'Verification email sent successfully', result };
  }

  @Get('Unsubscribe')
  @UseGuards(RateLimitGuard)
  @RateLimit(15, 60, 'ip')
  async UnsubscribeGet(@Query('email') email: string, @Res() res: any) {
    if (!email) {
      return res.status(400).send(`
        <!DOCTYPE html>
        <html>
        <head><title>Unsubscribe - Flazly</title><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #09090b; color: #f4f4f5;">
          <div style="max-width: 440px; padding: 32px; background: #18181b; border-radius: 12px; border: 1px solid #27272a; text-align: center;">
            <h1 style="font-size: 20px; font-weight: 600; margin-bottom: 12px;">Missing Email</h1>
            <p style="color: #a1a1aa; font-size: 14px; line-height: 1.5;">Invalid unsubscribe request. Please specify an email address or contact support.</p>
          </div>
        </body>
        </html>
      `);
    }
    const result = await this._AuthService.UnsubscribeMarketing(email);
    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
      <head><title>Unsubscribed - Flazly</title><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #09090b; color: #f4f4f5;">
        <div style="max-width: 460px; padding: 36px; background: #18181b; border-radius: 12px; border: 1px solid #27272a; text-align: center;">
          <div style="width: 48px; height: 48px; border-radius: 50%; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3); display: inline-flex; align-items: center; justify-content: center; margin-bottom: 16px;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
          </div>
          <h1 style="font-size: 22px; font-weight: 600; margin-bottom: 8px;">Unsubscribed</h1>
          <p style="color: #a1a1aa; font-size: 14px; line-height: 1.6; margin-bottom: 20px;">
            <strong>${escapeHtml(result.email)}</strong> has been removed from all marketing and promotional communications.
          </p>
          <p style="color: #71717a; font-size: 12px; line-height: 1.5;">
            Transactional emails regarding account security, password resets, and critical billing notifications will still be delivered.
          </p>
        </div>
      </body>
      </html>
    `);
  }

  @Post('Unsubscribe')
  @UseGuards(RateLimitGuard)
  @RateLimit(15, 60, 'ip')
  async UnsubscribePost(@Body() data: { email: string }) {
    const result = await this._AuthService.UnsubscribeMarketing(data.email);
    return { Type: ResponseEnum.Success, Message: result.message, result };
  }

  @Post('ForgotPassword')
  @UseGuards(RateLimitGuard)
  @RateLimit(5, 300, 'ip')
  async ForgotPassword(@Body() ForgotPasswordData: ForgotPasswordModel) {
    const Result = await this._UserService.ForgotPassword(ForgotPasswordData.email);
    if (Result.status) {
      return this.SendResponse(ResponseEnum.Success, "Forgot password request accepted, please check mail");
    }
    else {
      return this.SendResponse(ResponseEnum.Error, Result.message);
    }
  }

  @Post('ResetPassword')
  @UseGuards(RateLimitGuard)
  @RateLimit(10, 300, 'ip')
  async ResetPassword(@Body() ResetPasswordData: ResetPasswordModel) {
    await this._UserService.ResetPassword(ResetPasswordData);
    return this.SendResponse(ResponseEnum.Success, "Password reseted successfully");
  }

  @Post('2fa/setup')
  @UseGuards(JwtAuthGuard)
  async Setup2FA(@CurrentUser() UserId: string) {
    const result = await this._AuthService.Setup2FA(UserId);
    return { Type: ResponseEnum.Success, Message: '2FA setup initialized', result };
  }

  @Post('2fa/verify')
  @UseGuards(JwtAuthGuard)
  async Verify2FA(@CurrentUser() UserId: string, @Body() data: Verify2FaModel) {
    const result = await this._AuthService.Verify2FA(UserId, data.token);
    return { Type: ResponseEnum.Success, Message: '2FA verified and enabled successfully', result };
  }

  @Post('2fa/confirm')
  @UseGuards(RateLimitGuard)
  @RateLimit(10, 300, 'ip')
  async Confirm2FA(@Body() data: Confirm2FaModel, @Ip() ip: string) {
    const result = await this._AuthService.Confirm2FA(data.temp_token, data.totp_code, ip);
    return { Type: ResponseEnum.Success, Message: '2FA confirmed successfully', result };
  }

  @Post('2fa/disable')
  @UseGuards(JwtAuthGuard)
  async Disable2FA(@CurrentUser() UserId: string, @Body() body: { password?: string; totp_code?: string }) {
    const result = await this._AuthService.Disable2FA(UserId, body);
    return { Type: ResponseEnum.Success, Message: '2FA disabled successfully', result };
  }
}
