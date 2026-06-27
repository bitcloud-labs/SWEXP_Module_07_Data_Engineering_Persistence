/**
 * Lab 06 — Polyglot Persistence. See README.md.
 * Decide relational vs document by access pattern; model documents with embed-vs-reference choices.
 */

export type Store = 'relational' | 'document';

export interface DataSet {
  structured: boolean;
  transactional: boolean;
  shapeVaries: boolean;
  readWhole: boolean;
}

/** Classify a data set by access pattern (see README for the rule). */
export function chooseStore(d: DataSet): Store {
  // TODO:
  //   if (d.transactional || (d.structured && !d.shapeVaries)) return 'relational';
  //   if (d.shapeVaries || d.readWhole) return 'document';
  //   return 'relational';
  return 'relational';
}

/**
 * A customer profile document. Addresses are EMBEDDED (owned, read with the profile, bounded).
 * TODO: add the embedded `addresses: Array<{ label: string; city: string }>` field.
 */
export interface CustomerProfile {
  _id: string; // = customer id (reference back to the relational core)
  displayName: string;
  preferences: { theme: 'light' | 'dark'; newsletter: boolean };
  customFields: Record<string, string>;
  // TODO: addresses: Array<{ label: string; city: string }>;
}

/**
 * An activity event document. It REFERENCES the customer (unbounded stream — not embedded).
 * TODO: add the `customerId: string` reference field.
 */
export interface ActivityEvent {
  _id: string;
  type: string;
  at: string;
  data: Record<string, unknown>;
  // TODO: customerId: string;
}

/** True when the event references this profile (event.customerId === profile._id). */
export function eventBelongsToProfile(event: ActivityEvent, profile: CustomerProfile): boolean {
  // TODO: compare event.customerId to profile._id.
  return false;
}
