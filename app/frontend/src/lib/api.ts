import { cookies } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export interface UserProfile {
  user_id: string;
  email: string | null;
  created_at: string;
  providers: string[];
  settings: {
    notify_telegram: boolean;
    notify_email: boolean;
  };
}

export interface UserSettingsUpdate {
  notify_telegram?: boolean;
  notify_email?: boolean;
}

export interface LinkTokenResponse {
  link_token: string;
}

export interface SubscriptionFilters {
  city?: string | null;
  format?: string | null;
  is_free?: boolean | null;
  date_from?: string | null;
  date_to?: string | null;
  categories?: string[];
}

export interface LinkResponse {
  url: string;
  filters: SubscriptionFilters | null;
}

export interface AddLinkRequest {
  link: string;
  filters: SubscriptionFilters | null;
}

async function getAuthHeaders(): Promise<HeadersInit> {
  const cookieStore = await cookies();
  const token = cookieStore.get("jwt")?.value;
  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function getProfile(): Promise<UserProfile> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/users/me`, { headers, cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch profile: ${res.status}`);
  }
  return res.json() as Promise<UserProfile>;
}

export async function updateSettings(update: UserSettingsUpdate): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/users/me/settings`, {
    method: "PATCH",
    headers,
    body: JSON.stringify(update),
  });
  if (!res.ok) {
    throw new Error(`Failed to update settings: ${res.status}`);
  }
}

export async function generateLinkToken(): Promise<string> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/auth/telegram/link-token`, {
    method: "POST",
    headers,
  });
  if (!res.ok) {
    throw new Error(`Failed to generate link token: ${res.status}`);
  }
  const data = (await res.json()) as LinkTokenResponse;
  return data.link_token;
}

export async function exchangeCodeForToken(code: string): Promise<string> {
  const res = await fetch(`${API_URL}/auth/yandex/callback?code=${encodeURIComponent(code)}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    throw new Error(`OAuth exchange failed: ${res.status}`);
  }
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

export async function getLinks(): Promise<LinkResponse[]> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/links`, { headers, cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch links: ${res.status}`);
  }
  const data = (await res.json()) as { links: LinkResponse[]; size: number };
  return data.links;
}

export async function deleteLink(link: string): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/links`, {
    method: "DELETE",
    headers,
    body: JSON.stringify({ link }),
  });
  if (!res.ok) {
    throw new Error(`Failed to delete link: ${res.status}`);
  }
}

export async function addLink(data: AddLinkRequest): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/links`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  if (res.status === 422) {
    throw new UnprocessableEntityError("Сайт недоступен или защищен от ботов");
  }
  if (res.status === 409) {
    throw new DuplicateLinkError("Этот ресурс уже отслеживается");
  }
  if (!res.ok) {
    throw new Error(`Failed to add link: ${res.status}`);
  }
}

export class UnprocessableEntityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnprocessableEntityError";
  }
}

export class DuplicateLinkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DuplicateLinkError";
  }
}
