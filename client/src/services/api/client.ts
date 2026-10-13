import { isOnline } from "../network/network";
import { enqueueAction, type OfflineAction } from "../offline/actionQueue";

interface ApiClientParams {
  url: string;
  method: string;
  body: unknown;
  actionType: string;
}

export async function apiClient({
  url,
  method,
  body,
  actionType,
}: ApiClientParams) {
  // OFFLINE → capture intent
  if (!isOnline()) {
    const action: OfflineAction = {
      id: crypto.randomUUID(),
      type: actionType,
      payload: body,
      createdAt: Date.now(),
      status: "pending",
    };

    await enqueueAction(action);

    return {
      offline: true,
    };
  }

  // ONLINE → normal API call
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
  const fullUrl = url.startsWith("http") ? url : `${baseUrl}${url}`;
  const token = localStorage.getItem("token");

  return fetch(fullUrl, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
}
