import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { "X-MyPortal-Request": "1" },
});

export async function login(email: string, password: string) {
  await api.post("/auth/login", { email, password });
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
}

interface RegistrationResponse {
  success: true;
  data: {
    user: PortalUser;
  };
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
      [400, 401, 403, 409, 429].includes(status) &&
      typeof message === "string"
    )
      return message;
  }
  return "Could not complete the request. Check that the API is running and try again.";
}
