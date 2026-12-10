const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ??
  "http://localhost:3001";

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: "admin";
  roleName: string;
}

export interface MyProfile {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  roleName: string;
  profile: {
    id: number | null;
    profilePhoto: string | null;
    gender: string | null;
    dateOfBirth: string | null;
    address: string | null;
    bio: string | null;
  };
}

export interface UpdateMyProfileInput {
  fullName: string;
  phone: string;
  profilePhoto: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  address: string | null;
  bio: string | null;
}

export interface RegisterAdminInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  roleId: number;
  bootstrapKey?: string;
}

export interface RegistrationRole {
  id: number;
  roleName: string;
  requiresBootstrapKey: boolean;
}

export interface RegisteredAccount {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  roleId: number;
  roleName: string;
  accountStatus: "pending" | "active";
}

export interface PendingRegistration {
  id: number;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  accountStatus: string | null;
  role: { id: number; roleName: string };
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function messageFromBody(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null || !("message" in body)) {
    return undefined;
  }

  const message = body.message;
  if (typeof message === "string") {
    return message;
  }
  if (Array.isArray(message) && message.every((item) => typeof item === "string")) {
    return message.join(", ");
  }

  return undefined;
}

export async function adminApiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers,
  });
  const body: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    throw new ApiError(
      messageFromBody(body) ?? "Permintaan tidak dapat diproses.",
      response.status,
    );
  }

  return body as T;
}

export function registerAdmin(
  input: RegisterAdminInput,
): Promise<RegisteredAccount> {
  return adminApiRequest<RegisteredAccount>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getRegistrationRoles(
  signal?: AbortSignal,
): Promise<RegistrationRole[]> {
  return adminApiRequest<RegistrationRole[]>("/auth/registration-roles", {
    signal,
  });
}

export function getPendingRegistrations(): Promise<PendingRegistration[]> {
  return adminApiRequest<PendingRegistration[]>("/users/pending");
}

export function approvePendingRegistration(
  userId: number,
): Promise<PendingRegistration> {
  return adminApiRequest<PendingRegistration>(`/users/${userId}/approve`, {
    method: "PATCH",
  });
}

export function getMyProfile(): Promise<MyProfile> {
  return adminApiRequest<MyProfile>("/user-profiles/me");
}

export function updateMyProfile(
  input: UpdateMyProfileInput,
): Promise<MyProfile> {
  return adminApiRequest<MyProfile>("/user-profiles/me", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}
