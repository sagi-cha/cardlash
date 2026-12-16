import type { LegalConfig } from '../shared/legal';

/** Deployment-specific legal details, supplied at runtime via environment variables. */
export function getLegalConfig(): LegalConfig {
  return {
    entity: (process.env.LEGAL_ENTITY ?? '').trim(),
    contactEmail: (process.env.LEGAL_CONTACT_EMAIL ?? '').trim(),
    address: (process.env.LEGAL_ADDRESS ?? '').trim(),
    jurisdiction: (process.env.LEGAL_JURISDICTION ?? '').trim(),
    lastUpdated: (process.env.LEGAL_LAST_UPDATED ?? '').trim(),
  };
}
