import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
// import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserController } from '@Controller/Admin/User.controller';
import { UserRoleController } from '@Controller/Admin/UserRole.controller';
import { LoginController } from '@Controller/Auth/Login.controller';
import { ExceptionHelper } from '@Helper/Exception.helper';
import { UserService } from '@Service/Admin/User.service';
import { UserRoleService } from '@Service/Admin/UserRole.service';
import { AuthService } from '@Service/Auth/Auth.service';
import { JwtStrategy } from '@Service/Auth/JwtStrategy.service';
import { AdminSubRoleGuard } from '@Service/Auth/AdminSubRoleGuard.service';
import { ClientAdminGuard } from '@Service/Auth/ClientAdminGuard.service';
import { TwoFactorEnforcedGuard } from '@Service/Auth/TwoFactorEnforcedGuard.service';
import { ImpersonationBlockGuard } from '@Service/Auth/ImpersonationBlockGuard.service';
import { RateLimitGuard } from '@Service/Auth/RateLimitGuard.service';
import { SecurityAlertService } from '@Service/Auth/SecurityAlert.service';
import { EmailService } from '@Service/Email.service';
import { EmailConfigController } from '@Controller/Admin/EmailConfig.controller';
import { EmailConfigService } from '@Service/Admin/EmailConfig.service';
import { CountryController } from '@Controller/Admin/Country.controller';
import { CurrencyController } from '@Controller/Admin/Currency.controller';
import { CountryService } from '@Service/Admin/Country.service';
import { CurrencyService } from '@Service/Admin/Currency.service';
import { CompanyController } from '@Controller/Admin/Company.controller';
import { CompanyService } from '@Service/Admin/Company.service';
import { CommonService } from '@Service/Common.service';
import Configuration from './Config/Configuration';
import { EncryptionService } from '@Service/Encryption.service';
import { CommonSeederService } from '@Database/Seeds/CommonSeeder.service';
import { MailerService } from '@Service/Mailer.service';
import { ErrorLogService } from '@Service/Admin/ErrorLog.service';
import { ErrorLogController } from '@Controller/Admin/ErrorLog.controller';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuditLogService } from '@Service/Admin/AuditLog.service';
import { AuditLogController } from '@Controller/Admin/AuditLog.controller';
import { AdminStatsController } from '@Controller/Admin/AdminStats.controller';
import { MulterModule } from '@nestjs/platform-express';
import { LLMKeyController } from '@Controller/Admin/LLMKey.controller';
import { AutoNumberController } from '@Controller/Admin/AutoNumber.controller';
import { Redis } from 'ioredis';
import { CacheService } from '@Service/Cache.service';
import { InstagramController } from '@Controller/Instagram.controller';
import { InstagramService } from '@Service/Instagram.service';
import { InstagramGateway } from './Gateway/Instagram.gateway';
import { LegalController } from '@Controller/Legal.controller';
import { HashingService } from '@Service/Hashing.service';
import { TeamController } from '@Controller/Team.controller';
import { TeamService } from '@Service/Team.service';
import { BroadcastController } from '@Controller/Broadcast.controller';
import { BroadcastService } from '@Service/Broadcast.service';
import { AIService } from '@Service/AI.service';
import { KnowledgeBaseService } from '@Service/KnowledgeBase.service';
import { TokenMonitorService } from '@Service/TokenMonitor.service';
import { OCRService } from '@Service/OCR.service';
import { ProductCatalogController } from '@Controller/ProductCatalog.controller';
import { ProductCatalogService } from '@Service/ProductCatalog.service';
import { ScheduleModule } from '@nestjs/schedule';
import { SubscriptionCronService } from '@Service/Admin/SubscriptionCron.service';
@Module({
  imports: [
    /*
    ServeStaticModule.forRoot({
      rootPath: __dirname + '/client',
      exclude: ['/api/*', 'swagger'],
    }),
    */
    EventEmitterModule.forRoot({ maxListeners: 0 }),
    ConfigModule.forRoot({ isGlobal: true, load: [Configuration], envFilePath: '.env' }),
    ScheduleModule.forRoot(),
    MulterModule.register(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (_ConfigService: ConfigService) => ({
        type: 'postgres',
        url: process.env.EXTERNAL_DATABASE_URL || process.env.DATABASE_URL,
        ssl: (process.env.EXTERNAL_DATABASE_URL || process.env.DATABASE_URL) ? { rejectUnauthorized: false } : false,
        host: _ConfigService.get("Database.Host"),
        port: _ConfigService.get("Database.Port"),
        username: _ConfigService.get("Database.User"),
        password: _ConfigService.get("Database.Password"),
        database: _ConfigService.get("Database.Name"),
        synchronize: _ConfigService.get("Database.Sync"),
        keepConnectionAlive: true,
        entities: [__dirname + '/Database/**/*.{ts,js}'],
        logger: "advanced-console",
        logging: _ConfigService.get("Database.LOG"),
        bigNumberStrings: false,
        supportBigNumbers: true,
        dateStrings: true,
        timezone: "local"
      }),
      inject: [ConfigService]
    }),
    PassportModule.register({
      defaultStrategy: 'jwt',
      session: true,
      property: 'user',
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (_ConfigService: ConfigService) => {
        const rawExpiresIn = _ConfigService.get("JWT.ExpiresIn");
        const isValid = typeof rawExpiresIn === 'string' && /^\d+[smhdw]$/.test(rawExpiresIn.trim());
        return {
          secret: _ConfigService.get("JWT.SecertToken"),
          signOptions: { expiresIn: isValid ? rawExpiresIn.trim() : '1d' },
        };
      },
      inject: [ConfigService]
    }),
  ],
  controllers: [
    LoginController,
    UserController,
    UserRoleController,
    EmailConfigController,
    CountryController,
    CurrencyController,
    CompanyController,
    ErrorLogController,
    AuditLogController,
    AutoNumberController,
    AdminStatsController,
    LLMKeyController,
    InstagramController,
    LegalController,
    TeamController,
    BroadcastController,
    ProductCatalogController,
  ],
  providers: [
    AuthService,
    UserService,
    UserRoleService,
    EmailService,
    EmailConfigService,
    CountryService,
    CurrencyService,
    CompanyService,
    CommonService,
    JwtStrategy,
    AdminSubRoleGuard,
    ClientAdminGuard,
    TwoFactorEnforcedGuard,
    ImpersonationBlockGuard,
    RateLimitGuard,
    SecurityAlertService,
    ErrorLogService,
    {
      provide: APP_FILTER,
      useClass: ExceptionHelper,
    },
    MailerService,
    EncryptionService,
    HashingService,
    CommonSeederService,
    AuditLogService,
    CacheService,
    CacheService,
    InstagramService,
    InstagramGateway,
    TeamService,
    BroadcastService,
    AIService,
    KnowledgeBaseService,
    TokenMonitorService,
    OCRService,
    ProductCatalogService,
    SubscriptionCronService,
    {
      provide: "REDIS_CLIENT",
      useFactory: () => {
        // Fail commands fast when Redis is unreachable so try/catch fallbacks
        // (admin lockout, webhook dedupe, cache) run instead of hanging requests.
        const redisOptions = {
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false,
          connectTimeout: 2000,
          commandTimeout: 2000,
          enableReadyCheck: false,
          retryStrategy: (times: number) => Math.min(times * 1000, 15000),
        };
        let redisUrl = process.env.REDIS_URL;
        let client: Redis;
        if (redisUrl) {
          // Upstash requires SSL/TLS. If the URL starts with redis://, upgrade it to rediss://
          if (redisUrl.includes('upstash.io') && redisUrl.startsWith('redis://')) {
            redisUrl = redisUrl.replace(/^redis:\/\//, 'rediss://');
          }
          client = new Redis(redisUrl, redisOptions);
        } else {
          const isUpstash = (process.env.REDIS_HOST || '').includes('upstash.io');
          client = new Redis({
            host: process.env.REDIS_HOST,
            port: Number(process.env.REDIS_PORT || 6379),
            password: process.env.REDIS_PASSWORD,
            tls: isUpstash ? { rejectUnauthorized: false } : undefined,
            ...redisOptions,
          });
        }
        let loggedUnavailable = false;
        client.on('error', (err) => {
          if (!loggedUnavailable) {
            loggedUnavailable = true;
            console.warn('[REDIS] Connection error (using resilient fallbacks):', err.message);
          }
        });
        client.on('ready', () => {
          loggedUnavailable = false;
        });
        return client;
      },
    },
    CacheService
  ],
  exports: [AuthService, EncryptionService, HashingService],
})
export class AppModule {
}
