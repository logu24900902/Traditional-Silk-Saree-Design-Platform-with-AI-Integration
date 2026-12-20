import { PRIMARY_FOUNDER_EMAIL } from '../data/catalog';

export interface AuthIdentity {
  email?: string | null;
  emailVerified?: boolean | null;
  uid?: string | null;
}

export function isPrimaryFounderIdentity(identity: AuthIdentity | null | undefined): boolean {
  if (!identity || !identity.email) return false;
  return identity.emailVerified === true && identity.email.toLowerCase() === PRIMARY_FOUNDER_EMAIL;
}

export function isAuthorizedFounder(
  identity: AuthIdentity | null | undefined,
  hasAdminDoc: boolean
): boolean {
  if (!identity || identity.emailVerified !== true) return false;
  return isPrimaryFounderIdentity(identity) || hasAdminDoc;
}

export function validateCommissionInput(input: {
  customerName: string;
  city: string;
  designName: string;
  weaverId: string;
}): string | null {
  if (input.designName.trim().length < 2) return 'Please enter a design name (at least 2 characters).';
  if (input.customerName.trim().length < 2) return 'Please enter your full name.';
  if (input.city.trim().length < 2) return 'Please enter your delivery city.';
  if (!input.weaverId.trim()) return 'Please select a verified master weaver.';
  return null;
}

export function validateFounderAdminInvite(input: {
  uid: string;
  email: string;
  name: string;
}): string | null {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(input.uid.trim())) {
    return 'Enter a valid Firebase User UID (letters, numbers, underscore, or hyphen).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return 'Enter a valid verified email address.';
  }
  if (input.name.trim().length < 2 || input.name.trim().length > 80) {
    return 'Enter a full name between 2 and 80 characters.';
  }
  return null;
}
