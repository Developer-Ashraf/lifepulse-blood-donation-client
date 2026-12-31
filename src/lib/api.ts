import { authClient } from "@/lib/auth-client";

export function getApiUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (
    envUrl &&
    envUrl.startsWith("http") &&
    !envUrl.includes("YOUR_SERVER_URL_HERE")
  ) {
    return envUrl;
  }
  if (
    typeof window !== "undefined" &&
    window.location.hostname === "localhost"
  ) {
    return "http://localhost:5000";
  }
  return "https://lifepulse-blood-donation-server.vercel.app";
}

const JWT_STORAGE_KEY = "lifepulse_jwt_token";

export function getStoredJwt(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(JWT_STORAGE_KEY);
}

export function clearStoredJwt() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(JWT_STORAGE_KEY);
  }
}

/**
 * Retrieves or exchanges a signed JWT token from the Express server
 * using the active Better-Auth session token.
 */
export async function getAuthToken(forceRefresh = false): Promise<string | null> {
  if (typeof window === "undefined") return null;

  if (!forceRefresh) {
    const cached = getStoredJwt();
    if (cached) return cached;
  }

  try {
    const sessionRes: any = await authClient.getSession();
    const sessionToken = sessionRes?.data?.session?.token;
    const email = sessionRes?.data?.user?.email;

    if (!sessionToken && !email) {
      clearStoredJwt();
      return null;
    }

    const res = await fetch(`${getApiUrl()}/api/auth/jwt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionToken, email }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.token) {
        sessionStorage.setItem(JWT_STORAGE_KEY, data.token);
        return data.token;
      }
    }

    // Fallback to Better-Auth session token (server middleware also verifies it)
    return sessionToken || null;
  } catch {
    return null;
  }
}

/**
 * Authenticated fetch wrapper that automatically attaches Bearer JWT token.
 */
export async function apiFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = await getAuthToken();
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${getApiUrl()}${endpoint}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res = await fetch(url, {
    ...options,
    headers,
  });

  // If 401 due to stale JWT, refresh JWT once and retry
  if (res.status === 401 && token) {
    const freshToken = await getAuthToken(true);
    if (freshToken && freshToken !== token) {
      headers.Authorization = `Bearer ${freshToken}`;
      res = await fetch(url, {
        ...options,
        headers,
      });
    }
  }

  return res;
}

/**
 * Upload image file to ImgBB.
 */
export async function uploadToImgBB(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ImgBB API key is not configured yet. Please provide NEXT_PUBLIC_IMGBB_API_KEY."
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || !data?.data?.display_url) {
    throw new Error(data?.error?.message || "Image upload to ImgBB failed");
  }

  return data.data.display_url;
}
