export type Role = 'Admin' | 'Approver' | 'Employee' | 'Viewer';

type User = {
  password: string;
  role: Role;
  name: string;
};

// Dummy user credentials for prototype
// In production, this would be replaced with database lookups and hashed passwords
const USERS: Record<string, User> = {
  admin: {
    password: 'admin123',
    role: 'Admin',
    name: 'Admin User',
  },
  approver: {
    password: 'approver123',
    role: 'Approver',
    name: 'Approver User',
  },
  employee: {
    password: 'employee123',
    role: 'Employee',
    name: 'Employee User',
  },
};

export type AuthenticatedUser = {
  username: string;
  role: Role;
  name: string;
  userId: string;
};

/**
 * Verify user credentials (dummy authentication for prototype)
 * @param username - The username to verify
 * @param password - The password to verify
 * @returns Authenticated user object or null if invalid
 */
export function verifyCredentials(
  username: string,
  password: string
): AuthenticatedUser | null {
  const user = USERS[username];
  if (!user || user.password !== password) {
    return null;
  }

  return {
    username,
    role: user.role,
    name: user.name,
    userId: username, // For prototype, using username as userId
  };
}

/**
 * Get user info by username (for session validation)
 */
export function getUserByUsername(username: string): AuthenticatedUser | null {
  const user = USERS[username];
  if (!user) return null;

  return {
    username,
    role: user.role,
    name: user.name,
    userId: username,
  };
}

/**
 * Check if a user has any of the required roles
 */
export function hasRole(userRole: Role, allowedRoles: Role[]): boolean {
  return allowedRoles.includes(userRole);
}

/**
 * Migration Note: When moving to Azure AD
 * 
 * Replace this file with:
 * - NextAuth.js configuration with Azure AD provider
 * - Use JWT tokens or database sessions
 * - Map Azure AD roles/groups to application roles
 * - Keep the same AuthenticatedUser interface for minimal code changes
 * 
 * Example NextAuth setup:
 * 
 * import AzureADProvider from "next-auth/providers/azure-ad";
 * 
 * export const authOptions = {
 *   providers: [
 *     AzureADProvider({
 *       clientId: process.env.AZURE_AD_CLIENT_ID,
 *       clientSecret: process.env.AZURE_AD_CLIENT_SECRET,
 *       tenantId: process.env.AZURE_AD_TENANT_ID,
 *     }),
 *   ],
 *   callbacks: {
 *     async jwt({ token, account, profile }) {
 *       if (account && profile) {
 *         token.role = mapAzureRoleToAppRole(profile.roles);
 *       }
 *       return token;
 *     },
 *   },
 * };
 */
