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

export interface StudentRecord {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  studentCode: string;
  schoolName: string;
  grade: string;
  parentName: string;
  parentPhone: string;
  status: "pending" | "active" | "non_active" | "closed";
  verificationStatus: "pending" | "verified" | "rejected";
  verifiedAt: string | null;
  verifiedByUserId: number | null;
  createdByUserId: number;
  createdAt: string;
  updatedAt: string;
  profile: {
    profilePhoto: string | null;
    gender: string | null;
    dateOfBirth: string | null;
    address: string | null;
    bio: string | null;
  };
  manager: {
    id: number;
    fullName: string;
    email: string;
  };
}

export interface DashboardAnalytics {
  totalStudents: number;
  studentGrowth: {
    month: string;
    total: number;
    sd: number;
    smp: number;
    sma: number;
    other: number;
  }[];
  visitorGrowth: {
    month: string;
    visitors: number;
  }[];
}

export interface StudentFilters {
  q?: string;
  grade?: string;
  verificationStatus?: StudentRecord["verificationStatus"] | "";
  status?: StudentRecord["status"] | "";
}

export interface CreateStudentInput {
  fullName: string;
  email: string;
  phone: string;
  profilePhoto: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  address: string | null;
  bio: string | null;
  studentCode: string;
  schoolName: string;
  grade: string;
  parentName: string;
  parentPhone: string;
}

export type UpdateStudentInput = CreateStudentInput & {
  status: StudentRecord["status"];
};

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

export async function recordWebsiteVisit(visitorId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/analytics/visits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitorId }),
    credentials: "omit",
  });
  const body: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    throw new ApiError(
      messageFromBody(body) ?? "Kunjungan website tidak dapat dicatat.",
      response.status,
    );
  }
}

export function getDashboardAnalytics(
  signal?: AbortSignal,
): Promise<DashboardAnalytics> {
  return adminApiRequest<DashboardAnalytics>("/analytics/dashboard", { signal });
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

export function getStudents(
  filters: StudentFilters = {},
  signal?: AbortSignal,
): Promise<StudentRecord[]> {
  const search = new URLSearchParams();
  if (filters.q) search.set("q", filters.q);
  if (filters.grade) search.set("grade", filters.grade);
  if (filters.verificationStatus) {
    search.set("verificationStatus", filters.verificationStatus);
  }
  if (filters.status) {
    search.set("status", filters.status);
  }
  const query = search.toString();
  return adminApiRequest<unknown>(
    `/students${query ? `?${query}` : ""}`,
    { signal },
  ).then((result) => {
    if (!Array.isArray(result)) {
      throw new ApiError(
        "Format respons endpoint /students tidak valid. Backend harus mengirim daftar siswa dalam bentuk array.",
        502,
      );
    }

    return result as StudentRecord[];
  });
}

export function getStudent(id: number): Promise<StudentRecord> {
  return adminApiRequest<StudentRecord>(`/students/${id}`);
}

export function createStudent(
  input: CreateStudentInput,
): Promise<StudentRecord> {
  return adminApiRequest<StudentRecord>("/students", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateStudent(
  id: number,
  input: UpdateStudentInput,
): Promise<StudentRecord> {
  return adminApiRequest<StudentRecord>(`/students/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function setStudentVerification(
  id: number,
  status: "verified" | "rejected",
): Promise<StudentRecord> {
  return adminApiRequest<StudentRecord>(`/students/${id}/verification`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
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
