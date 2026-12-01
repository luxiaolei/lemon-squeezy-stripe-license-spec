/**
 * Open-source MIT wire contract matching Lemon Squeezy Legacy /v1/licenses/* API.
 * Useful when building shims or drop-in Cloudflare Worker gateways after migrating to Stripe.
 */

export type LegacyLicenseStatus = "inactive" | "active" | "expired" | "disabled";

export interface LegacyLicenseInstance {
  id: string;
  name: string;
  created_at: string;
}

export interface LegacyLicenseKeyObject {
  id: number;
  status: LegacyLicenseStatus;
  key: string;
  activation_limit: number;
  activation_usage: number;
  created_at: string;
  expires_at: string | null;
}

export interface LegacyLicenseMeta {
  store_id: number;
  order_id: number;
  order_item_id: number;
  product_id: number;
  product_name: string;
  variant_id: number;
  variant_name: string;
  customer_id: number;
  customer_name: string;
  customer_email: string;
}

export interface LegacyActivateResponse {
  activated: boolean;
  error: string | null;
  license_key: LegacyLicenseKeyObject | null;
  instance: LegacyLicenseInstance | null;
  meta: LegacyLicenseMeta | null;
}

export interface LegacyValidateResponse {
  valid: boolean;
  error: string | null;
  license_key: LegacyLicenseKeyObject | null;
  instance: LegacyLicenseInstance | null;
  meta: LegacyLicenseMeta | null;
}

export interface LegacyDeactivateResponse {
  deactivated: boolean;
  error: string | null;
  license_key: LegacyLicenseKeyObject | null;
  meta: LegacyLicenseMeta | null;
}
