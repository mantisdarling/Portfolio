import "server-only";

declare const brandSymbol: unique symbol;

type Brand<T, B extends string> = T & { readonly [brandSymbol]: B };

export type SanitizedString = Brand<string, "SanitizedString">;
export type ValidatedEmail = Brand<string, "ValidatedEmail">;
export type VerifiedClientFingerprint = Brand<
  string,
  "VerifiedClientFingerprint"
>;
export type VerifiedWebhookPayload = Brand<string, "VerifiedWebhookPayload">;
export type SafeOutboundUrl = Brand<URL, "SafeOutboundUrl">;

export function brandSanitizedString(value: string): SanitizedString {
  return value as SanitizedString;
}

export function brandValidatedEmail(value: string): ValidatedEmail {
  return value as ValidatedEmail;
}

export function brandClientFingerprint(
  value: string,
): VerifiedClientFingerprint {
  return value as VerifiedClientFingerprint;
}

export function brandWebhookPayload(value: string): VerifiedWebhookPayload {
  return value as VerifiedWebhookPayload;
}

export function brandSafeOutboundUrl(value: URL): SafeOutboundUrl {
  return value as SafeOutboundUrl;
}
