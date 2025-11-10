import { verifyCredentials, hasRole } from '@/lib/auth';

describe('Auth Utilities', () => {
  describe('verifyCredentials', () => {
    it('should return user for valid admin credentials', () => {
      const user = verifyCredentials('admin', 'admin123');
      expect(user).not.toBeNull();
      expect(user?.username).toBe('admin');
      expect(user?.role).toBe('Admin');
    });

    it('should return user for valid approver credentials', () => {
      const user = verifyCredentials('approver', 'approver123');
      expect(user).not.toBeNull();
      expect(user?.username).toBe('approver');
      expect(user?.role).toBe('Approver');
    });

    it('should return user for valid employee credentials', () => {
      const user = verifyCredentials('employee', 'employee123');
      expect(user).not.toBeNull();
      expect(user?.username).toBe('employee');
      expect(user?.role).toBe('Employee');
    });

    it('should return null for invalid username', () => {
      const user = verifyCredentials('invalid', 'password');
      expect(user).toBeNull();
    });

    it('should return null for invalid password', () => {
      const user = verifyCredentials('admin', 'wrongpassword');
      expect(user).toBeNull();
    });

    it('should return null for empty credentials', () => {
      const user = verifyCredentials('', '');
      expect(user).toBeNull();
    });
  });

  describe('hasRole', () => {
    it('should return true when user has required role', () => {
      expect(hasRole('Admin', ['Admin', 'Approver'])).toBe(true);
    });

    it('should return false when user does not have required role', () => {
      expect(hasRole('Employee', ['Admin', 'Approver'])).toBe(false);
    });

    it('should handle single role check', () => {
      expect(hasRole('Admin', ['Admin'])).toBe(true);
      expect(hasRole('Employee', ['Admin'])).toBe(false);
    });
  });
});
