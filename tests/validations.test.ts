import {
  loginSchema,
  createPORSchema,
  companySchema,
  uomEnum,
} from '@/lib/validations';

describe('Validation Schemas', () => {
  describe('loginSchema', () => {
    it('should validate correct login data', () => {
      const data = { username: 'admin', password: 'admin123' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject empty username', () => {
      const data = { username: '', password: 'admin123' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject empty password', () => {
      const data = { username: 'admin', password: '' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject missing fields', () => {
      const data = { username: 'admin' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('createPORSchema', () => {
    const validPORData = {
      companyId: 'company-123',
      clientId: 'client-456',
      productId: 'product-789',
      rawMaterialId: 'rm-012',
      quantity: 100,
      uom: 'kg' as const,
      notes: 'Test notes',
    };

    it('should validate correct POR data', () => {
      const result = createPORSchema.safeParse(validPORData);
      expect(result.success).toBe(true);
    });

    it('should validate POR data without notes', () => {
      const { notes, ...dataWithoutNotes } = validPORData;
      const result = createPORSchema.safeParse(dataWithoutNotes);
      expect(result.success).toBe(true);
    });

    it('should reject zero quantity', () => {
      const data = { ...validPORData, quantity: 0 };
      const result = createPORSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject negative quantity', () => {
      const data = { ...validPORData, quantity: -10 };
      const result = createPORSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject invalid UOM', () => {
      const data = { ...validPORData, uom: 'invalid' };
      const result = createPORSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject missing required fields', () => {
      const data = { quantity: 100, uom: 'kg' };
      const result = createPORSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe('companySchema', () => {
    it('should validate correct company data', () => {
      const data = { name: 'Test Company', code: 'TC001', isActive: true };
      const result = companySchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should reject lowercase code', () => {
      const data = { name: 'Test Company', code: 'tc001' };
      const result = companySchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should reject code with special characters', () => {
      const data = { name: 'Test Company', code: 'TC-001!' };
      const result = companySchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should default isActive to true', () => {
      const data = { name: 'Test Company', code: 'TC001' };
      const result = companySchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isActive).toBe(true);
      }
    });
  });

  describe('uomEnum', () => {
    it('should validate valid UOM values', () => {
      const validUOMs = ['kg', 'lbs', 'tons', 'mt', 'pieces', 'units', 'boxes'];
      validUOMs.forEach((uom) => {
        const result = uomEnum.safeParse(uom);
        expect(result.success).toBe(true);
      });
    });

    it('should reject invalid UOM values', () => {
      const invalidUOMs = ['kilos', 'pounds', 'invalid'];
      invalidUOMs.forEach((uom) => {
        const result = uomEnum.safeParse(uom);
        expect(result.success).toBe(false);
      });
    });
  });
});
