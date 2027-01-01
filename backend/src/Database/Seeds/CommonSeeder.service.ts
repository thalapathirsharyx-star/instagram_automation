import { DataSource } from 'typeorm';
import { user_role } from '../Table/Admin/user_role';
import { user } from '../Table/Admin/user';
import { currency } from '../Table/Admin/currency';
import { country } from '../Table/Admin/country';
import { company } from '../Table/Admin/company';
import { email_config } from '../Table/Admin/email_config';
import { Injectable } from '@nestjs/common';
import { EncryptionService } from '@Service/Encryption.service';
import { HashingService } from '@Service/Hashing.service';

@Injectable()
export class CommonSeederService {
  constructor(
    private readonly _EncryptionService: EncryptionService,
    private readonly _HashingService: HashingService,
    private _DataSource: DataSource
  ) {
  }
  async Run() {
    try {
      await this.UserRoleSeed();
    }
    catch (e) {
      console.log(e);
    }

    try {
      await this.UserSeed();
    }
    catch (e) {
      console.log(e);
    }

    try {
      await this.CurrencySeed();
    }
    catch (e) {
      console.log(e);
    }

    try {
      await this.CountrySeed();
    }
    catch (e) {
      console.log(e);
    }

    try {
      await this.CompanySeed();
    }
    catch (e) {
      console.log(e);
    }

    try {
      await this.EmailConfigSeed();
    }
    catch (e) {
      console.log(e);
    }

  }


  UserRoleSeed = async () => {
    const existingRole = await user_role.findOne({ where: { name: "Super Admin" } });
    if (!existingRole) {
      await this._DataSource.manager.createQueryBuilder()
        .insert()
        .into(user_role)
        .values([
          { name: 'Super Admin', code: 'SUPER_ADMIN', created_by_id: "0", created_on: new Date() }
        ])
        .execute()
    }
  }

  UserSeed = async () => {
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@user.com';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;
    const existingUser = await user.findOne({ where: { email: adminEmail } });
    if (!existingUser) {
      if (!adminPassword) {
        console.warn('[SEED] Skipping default Super Admin seed: SEED_ADMIN_PASSWORD is not set.');
        return;
      }
      const UserRoleData = await user_role.findOne({ where: { name: "Super Admin" } });
      if (UserRoleData) {
        const hashedPassword = await this._HashingService.Hash(adminPassword);
        await this._DataSource.manager.createQueryBuilder()
          .insert()
          .into(user)
          .values([
            {
              user_role_id: UserRoleData.id,
              email: adminEmail,
              password: hashedPassword,
              super_admin_sub_role: 'Owner',
              created_by_id: "0",
              created_on: new Date()
            }
          ])
          .execute()
      }
    } else {
      if (!existingUser.super_admin_sub_role) {
        existingUser.super_admin_sub_role = 'Owner';
        await existingUser.save();
      }
    }
  }

  CurrencySeed = async () => {
    const existingCurrency = await currency.findOne({ where: { name: "Pound sterling" } });
    if (!existingCurrency) {
      await this._DataSource.manager.createQueryBuilder()
        .insert()
        .into(currency)
        .values([
          {
            name: 'Pound sterling',
            code: 'GBP',
            symbol: '£',
            created_by_id: "0",
            created_on: new Date()
          }
        ])
        .execute()
    }
  }

  CountrySeed = async () => {
    const existingCountry = await country.findOne({ where: { name: "United Kingdom" } });
    if (!existingCountry) {
      const CurrencyData = await currency.findOne({ where: { name: "Pound sterling" } });
      if (CurrencyData) {
        await this._DataSource.manager.createQueryBuilder()
          .insert()
          .into(country)
          .values([
            {
              name: 'United Kingdom',
              code: 'UK',
              currency_id: CurrencyData.id,
              created_by_id: "0",
              created_on: new Date()
            }
          ])
          .execute()
      }
    }
  }

  CompanySeed = async () => {
    const existingCompany = await company.findOne({ where: { name: "Jewel Stock" } });
    if (!existingCompany) {
      const CurrencyData = await currency.findOne({ where: { name: "Pound sterling" } });
      const CountryData = await country.findOne({ where: { name: "United Kingdom" } });
      if (CurrencyData && CountryData) {
        await this._DataSource.manager.createQueryBuilder()
          .insert()
          .into(company)
          .values([
            {
              name: "Jewel Stock",
              address: "Jewel Stock",
              postal_code: "Jewel Stock",
              country_id: CountryData.id,
              currency_id: CurrencyData.id,
              email: "Demo",
              website: "Demo",
              invoice_footer: "jewelstock",
              created_by_id: "0",
              created_on: new Date()
            }
          ])
          .execute()
      }
    }
  }

  async EmailConfigSeed() {
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    if (!smtpUser || !smtpPass) {
      return;
    }
    const existingConfig = await email_config.findOne({ where: {} });
    if (!existingConfig) {
      await this._DataSource.manager.createQueryBuilder()
        .insert()
        .into(email_config)
        .values([
          {
            email_id: smtpUser,
            password: this._EncryptionService.Encrypt(smtpPass),
            mailer_name: process.env.SMTP_NAME || 'Flazly',
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            created_by_id: "0",
            created_on: new Date()
          }
        ])
        .execute();
    }
  }
}

