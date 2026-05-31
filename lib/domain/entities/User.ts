/**
 * DOMAIN ENTITY — User
 *
 * Core user identity. Auth details live in Clerk; this entity
 * holds only the data that belongs to the domain.
 */

export interface UserEmail {
  id: string;
  email: string;
  userId: string;
}

export interface UserEntity {
  userId: string;
  name: string | null;
  profileUrl: string | null;
  emails: UserEmail[];
}

/** Business rule: derive whether this user is an admin by name/email convention. */
export function isAdmin(user: UserEntity): boolean {
  const nameLower = user.name?.toLowerCase() ?? "";
  const emailLower = user.emails?.[0]?.email?.toLowerCase() ?? "";
  return nameLower.includes("admin") || emailLower.includes("admin");
}

/** Business rule: get primary contact email. */
export function getPrimaryEmail(user: UserEntity): string | null {
  return user.emails?.[0]?.email ?? null;
}
