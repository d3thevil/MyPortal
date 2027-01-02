import axios from "axios";

export const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { "X-MyPortal-Request": "1" },
});

export async function login(email: string, password: string) {
  const { data } = await api.post<{
    data: { authenticated: boolean; user?: PortalUser };
  }>("/auth/login", { email, password });
  if (!data.data.authenticated) throw new Error("Sign-in failed");
  // Older API deployments only return the authenticated flag.
  return data.data.user ?? getCurrentUser();
}

export async function logout() {
  await api.post("/auth/logout", {});
}

export async function getCurrentUser(signal?: AbortSignal) {
  try {
    const response = await api.get<RegistrationResponse>("/auth/me", {
      signal,
    });
    return response.data.data.user;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401)
      return null;
    throw error;
  }
}

interface RegistrationRequest {
  code: string;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  role?: "user" | "admin";
}

interface RegistrationResponse {
  success: true;
  data: {
    user: PortalUser;
  };
}

export async function requestSignupCode(email: string) {
  const { data } = await api.post<{ success: boolean }>("/auth/register/code", {
    email,
  });
  if (!data?.success) throw new Error("Unable to send code");
}

export async function registerAccount(input: RegistrationRequest) {
  const response = await api.post<RegistrationResponse>(
    "/auth/register",
    input,
  );
  if (response.status !== 201 || response.data?.success !== true) {
    throw new Error("Unexpected registration response");
  }
  return response.data.data.user;
}

export function authError(error: unknown) {
  if (axios.isAxiosError<{ error?: { message?: string } }>(error)) {
    const status = error.response?.status;
    const message = error.response?.data?.error?.message;
    if (
      status &&
      [400, 401, 403, 404, 409, 413, 415, 429, 502, 503].includes(status) &&
      typeof message === "string"
    )
      return message;
  }
  return "Could not complete the request. Check that the API is running and try again.";
}

export async function updateProfile(name: string) {
  await api.patch("/users/me", { name });
}

export async function changePassword(
  currentPassword: string,
  password: string,
  confirmPassword: string,
) {
  await api.patch("/users/me/password", {
    currentPassword,
    password,
    confirmPassword,
  });
}
