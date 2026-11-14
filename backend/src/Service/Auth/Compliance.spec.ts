import { AuthService } from './Auth.service';
import { user } from '@Database/Table/Admin/user';

describe('Compliance and Legal Consent Enforcement', () => {
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      { sign: jest.fn().mockReturnValue('jwt') } as any,
      {} as any,
      { Hash: jest.fn().mockResolvedValue('hashed_pw'), Compare: jest.fn() } as any,
      { get: jest.fn(), set: jest.fn() } as any,
      { SendAlert: jest.fn() } as any,
      { SendVerificationEmail: jest.fn().mockResolvedValue(true) } as any
    );
  });

  it('rejects registration when terms or privacy acceptance is false', async () => {
    await expect(
      service.Register({
        first_name: 'Test',
        company_name: 'Acme',
        email: 'test@example.com',
        password: 'password123',
        terms_accepted: false,
        privacy_accepted: true,
      } as any)
    ).rejects.toThrow('You must accept the Terms of Service and Privacy Policy to create an account.');

    await expect(
      service.Register({
        first_name: 'Test',
        company_name: 'Acme',
        email: 'test@example.com',
        password: 'password123',
        terms_accepted: true,
        privacy_accepted: false,
      } as any)
    ).rejects.toThrow('You must accept the Terms of Service and Privacy Policy to create an account.');
  });

  it('unsubscribes a user from marketing communications', async () => {
    const mockSave = jest.fn().mockResolvedValue(true);
    const mockUser = {
      email: 'user@example.com',
      marketing_consent: true,
      marketing_unsubscribed_at: null,
      save: mockSave,
    };

    jest.spyOn(user, 'findOne').mockResolvedValue(mockUser as any);

    const result = await service.UnsubscribeMarketing('user@example.com');
    expect(result.success).toBe(true);
    expect(result.email).toBe('user@example.com');
    expect(mockUser.marketing_consent).toBe(false);
    expect(mockUser.marketing_unsubscribed_at).toBeInstanceOf(Date);
    expect(mockSave).toHaveBeenCalled();
  });
});
