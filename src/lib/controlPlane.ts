export const MAX_ACTIVE_KEYS = 10;
export const MAX_KEY_LABEL_LENGTH = 80;
export const MIN_PASSWORD_LENGTH = 6;
export const MIN_WS_CONNECTIONS = 1;
export const MAX_WS_CONNECTIONS = 1000;

export const AVAILABLE_SCOPES = [
  {
    id: "market:read",
    label: "Market data",
    description: "Read latest prices, quotes, symbols, and historical OHLCV candles.",
  },
  {
    id: "realtime:ws",
    label: "Realtime streaming",
    description: "Mint single-use tickets and open WebSocket market streams.",
  },
  {
    id: "news:read",
    label: "News feeds",
    description: "Read processed market, forex, and equity news articles.",
  },
  {
    id: "macro:read",
    label: "Macro & calendar",
    description: "Access economic calendar releases, macro series, and signals.",
  },
  {
    id: "social:read",
    label: "Social monitoring",
    description: "Read tracked public social and commentary feeds.",
  },
] as const;

export type ApiKeyScope = (typeof AVAILABLE_SCOPES)[number]["id"];

export const DEFAULT_KEY_SCOPES: ApiKeyScope[] = [
  "market:read",
  "realtime:ws",
  "news:read",
];

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  plan: string;
  email_verified?: boolean;
  avatar_url?: string | null;
}

export interface PlanInfo {
  id: string;
  name: string;
  price_idr: number;
  requests_per_day: number;
  ws_connections: number;
  x_usernames_max?: number;
  tv_symbols_max?: number;
  news_history_days: number;
  rate_limit_per_min: number;
  can_scrape?: boolean;
  can_custom_rss?: boolean;
  is_active?: boolean;
  sort_order?: number;
}

export type PlanLimits = Partial<PlanInfo>;

export interface MeResponse {
  user: UserProfile;
  active_keys: number;
  plan_limits: PlanLimits | null;
}

export interface AuthResponse {
  user: UserProfile;
  token?: string;
  message?: string;
  error?: string;
}

export interface ApiKeyInfo {
  id: string;
  key_prefix: string;
  label: string;
  permissions?: string[];
  is_active: boolean;
  max_ws_connections?: number | null;
  last_used_at?: string | null;
  created_at: string;
}

export interface ListKeysResponse {
  keys: ApiKeyInfo[];
  total: number;
}

export interface CreateKeyResponse {
  api_key: string;
  key_info: ApiKeyInfo;
  message: string;
}

export interface UsageSummary {
  today: number;
  this_week: number;
  this_month: number;
  daily_limit: number;
  remaining_today: number;
}

export interface UsageHistoryPoint {
  day: string;
  count: number;
}

export interface UsageHistoryResponse {
  history: UsageHistoryPoint[];
  days: number;
}

export interface ListPlansResponse {
  plans: PlanInfo[];
}

export interface PendingPlanRequest {
  id: string;
  current_plan: string;
  requested_plan: string;
  status: string;
  created_at: string;
}

export interface PendingPlanRequestResponse {
  has_pending: boolean;
  request: PendingPlanRequest | null;
}

export interface UpgradePlanResponse {
  status?: string;
  requested_plan?: string;
  message?: string;
  error?: string;
  limits?: PlanInfo;
}

export interface OAuthUrlResponse {
  url?: string;
  error?: string;
}

export interface OAuthCallbackResponse {
  user?: UserProfile;
  token?: string;
  error?: string;
  message?: string;
}

/**
 * Reference tiers mirroring db/migrations/core/001_initial.sql.
 * Replaced automatically whenever GET /api/v1/plans succeeds.
 */
export const FALLBACK_PLANS: PlanInfo[] = [
  {
    id: "free",
    name: "Free",
    price_idr: 0,
    requests_per_day: 100,
    ws_connections: 1,
    news_history_days: 1,
    rate_limit_per_min: 10,
    sort_order: 0,
  },
  {
    id: "starter",
    name: "Starter",
    price_idr: 149000,
    requests_per_day: 5000,
    ws_connections: 3,
    news_history_days: 7,
    rate_limit_per_min: 60,
    sort_order: 1,
  },
  {
    id: "pro",
    name: "Pro",
    price_idr: 499000,
    requests_per_day: 50000,
    ws_connections: 10,
    news_history_days: 30,
    rate_limit_per_min: 300,
    sort_order: 2,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price_idr: 0,
    requests_per_day: 999999,
    ws_connections: 100,
    news_history_days: 365,
    rate_limit_per_min: 1000,
    sort_order: 3,
  },
];

export class ControlPlaneError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ControlPlaneError";
    this.status = status;
  }
}

export function getControlPlaneBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_CONTROL_PLANE_URL || "")
    .trim()
    .replace(/\/+$/, "");
}

function defaultStatusMessage(status: number): string {
  switch (status) {
    case 400:
      return "The request could not be accepted. Check your input values and try again.";
    case 401:
      return "Your session has expired. Please sign in again.";
    case 403:
      return "Your account does not currently have permission for this action.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "A conflicting record already exists.";
    case 429:
      return "Limit reached. Revoke an unused key or wait before trying again.";
    default:
      return status >= 500
        ? "The control plane returned a server error. Please try again shortly."
        : `Request failed (HTTP ${status}).`;
  }
}

export async function cpFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const baseUrl = getControlPlaneBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const headers = new Headers(init?.headers);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${normalizedPath}`, {
      ...init,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ControlPlaneError(
      "Unable to reach the PIA control plane right now.",
      0,
    );
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const obj =
      payload && typeof payload === "object"
        ? (payload as Record<string, unknown>)
        : null;
    const message =
      (typeof obj?.error === "string" && obj.error) ||
      (typeof obj?.message === "string" && obj.message) ||
      defaultStatusMessage(response.status);
    throw new ControlPlaneError(message, response.status);
  }

  return payload as T;
}

export async function getMe(): Promise<MeResponse> {
  return cpFetch<MeResponse>("/api/v1/auth/me", { cache: "no-store" });
}

export async function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  return cpFetch<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function register(
  email: string,
  name: string,
  password: string,
): Promise<AuthResponse> {
  return cpFetch<AuthResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, name, password }),
  });
}

export async function logout(): Promise<{ message?: string }> {
  return cpFetch<{ message?: string }>("/api/v1/auth/logout", {
    method: "POST",
  });
}

export async function verifyEmail(token: string): Promise<{
  message: string;
  user: { id: string; email: string; email_verified: boolean };
}> {
  return cpFetch("/api/v1/auth/verify", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export async function resendVerification(): Promise<{
  status: string;
  message: string;
}> {
  return cpFetch("/api/v1/auth/resend-verification", {
    method: "POST",
  });
}

export async function forgotPassword(email: string): Promise<{
  status: string;
  message: string;
}> {
  return cpFetch("/api/v1/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<{ status: string; message: string }> {
  return cpFetch("/api/v1/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, new_password: newPassword }),
  });
}

export async function updateProfile(
  name: string,
): Promise<{ status: string; user: UserProfile }> {
  return cpFetch<{ status: string; user: UserProfile }>("/api/v1/auth/profile", {
    method: "PUT",
    body: JSON.stringify({ name }),
  });
}

export async function changePassword(
  newPassword: string,
  currentPassword?: string,
): Promise<{ status: string; message: string }> {
  const body: { new_password: string; current_password?: string } = {
    new_password: newPassword,
  };
  if (currentPassword && currentPassword.length > 0) {
    body.current_password = currentPassword;
  }
  return cpFetch<{ status: string; message: string }>(
    "/api/v1/auth/change-password",
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
}

export async function getOAuthUrl(
  provider: "google" | "github",
): Promise<OAuthUrlResponse> {
  return cpFetch<OAuthUrlResponse>(`/api/v1/auth/oauth/${provider}/url`, {
    cache: "no-store",
  });
}

export async function completeOAuthCallback(
  provider: "google" | "github",
  code: string,
  state: string,
): Promise<OAuthCallbackResponse> {
  return cpFetch<OAuthCallbackResponse>(
    `/api/v1/auth/oauth/${provider}/callback`,
    {
      method: "POST",
      body: JSON.stringify({ code, state }),
    },
  );
}

export async function listKeys(): Promise<ListKeysResponse> {
  return cpFetch<ListKeysResponse>("/api/v1/keys", { cache: "no-store" });
}

export async function createKey(
  label: string,
  permissions: string[],
): Promise<CreateKeyResponse> {
  return cpFetch<CreateKeyResponse>("/api/v1/keys", {
    method: "POST",
    body: JSON.stringify({ label: label.trim(), permissions }),
  });
}

export async function updateKey(
  id: string,
  payload: { label: string; max_ws_connections?: number | null },
): Promise<{ message: string }> {
  return cpFetch<{ message: string }>(`/api/v1/keys/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({
      label: payload.label.trim(),
      max_ws_connections:
        payload.max_ws_connections === undefined
          ? null
          : payload.max_ws_connections,
    }),
  });
}

export async function revokeKey(id: string): Promise<{ message: string }> {
  return cpFetch<{ message: string }>(`/api/v1/keys/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function getUsage(): Promise<UsageSummary> {
  return cpFetch<UsageSummary>("/api/v1/usage", { cache: "no-store" });
}

export async function getUsageHistory(
  days: 14 | 30 | 90,
): Promise<UsageHistoryResponse> {
  return cpFetch<UsageHistoryResponse>(`/api/v1/usage/history?days=${days}`, {
    cache: "no-store",
  });
}

export async function listPlans(): Promise<ListPlansResponse> {
  return cpFetch<ListPlansResponse>("/api/v1/plans", { cache: "no-store" });
}

export async function getPendingPlanRequest(): Promise<PendingPlanRequestResponse> {
  return cpFetch<PendingPlanRequestResponse>("/api/v1/plans/request", {
    cache: "no-store",
  });
}

export async function requestPlanChange(
  planId: string,
): Promise<UpgradePlanResponse> {
  return cpFetch<UpgradePlanResponse>("/api/v1/plans/upgrade", {
    method: "POST",
    body: JSON.stringify({ plan_id: planId }),
  });
}

export function formatIdrPrice(
  plan: Pick<PlanInfo, "id" | "price_idr">,
): string {
  if (plan.id.toLowerCase() === "enterprise" && plan.price_idr <= 0) {
    return "Custom";
  }
  if (plan.price_idr <= 0) {
    return "Free";
  }
  const grouped = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(plan.price_idr);
  return `Rp ${grouped} / mo`;
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(value)));
}

export function computeUsagePercent(used: number, limit: number): number {
  if (!Number.isFinite(limit) || limit <= 0) return 0;
  if (!Number.isFinite(used) || used <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((used / limit) * 100)));
}

export function validateKeyLabel(label: string): string | null {
  const trimmed = label.trim();
  if (!trimmed) {
    return "Enter a label for this API key.";
  }
  if (trimmed.length > MAX_KEY_LABEL_LENGTH) {
    return `Key label must be ${MAX_KEY_LABEL_LENGTH} characters or fewer.`;
  }
  return null;
}

export function validateWsOverride(raw: string): {
  value: number | null;
  error: string | null;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: null, error: null };
  }
  if (!/^\d+$/.test(trimmed)) {
    return {
      value: null,
      error: `Enter a whole number between ${MIN_WS_CONNECTIONS} and ${MAX_WS_CONNECTIONS}.`,
    };
  }
  const parsed = Number.parseInt(trimmed, 10);
  if (parsed < MIN_WS_CONNECTIONS || parsed > MAX_WS_CONNECTIONS) {
    return {
      value: null,
      error: `WebSocket limit must be between ${MIN_WS_CONNECTIONS} and ${MAX_WS_CONNECTIONS}.`,
    };
  }
  return { value: parsed, error: null };
}

export function validatePasswordChange(
  newPassword: string,
  confirmPassword: string,
): string | null {
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (newPassword !== confirmPassword) {
    return "Passwords do not match.";
  }
  return null;
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "Never";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
