"use client";
import { useCallback, useEffect, useState } from "react";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function api(path, method = "GET", body) {
  const token = localStorage.getItem("token");
  const isFile = body instanceof FormData;
  const res = await fetch(path === "/health" ? `${API_URL}/` : `${API_URL}/api/v1${path}`, {
    method, cache: "no-store",
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && !isFile && { "Content-Type": "application/json" }) },
    body: isFile ? body : body && JSON.stringify(body),
  }).catch(() => { throw new Error(`Cannot reach ${API_URL}. Check that the backend is running and allows this site in CORS_ORIGIN.`); });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) throw new Error(json?.message || `Request failed (${res.status}). Is the backend running?`);
  return json.data ?? json;
}

export function useApi(path) {
  const [state, set] = useState({});
  const reload = useCallback(() => {
    if (path) api(path).then((data) => set({ path, data }), (e) => set({ path, error: e.message }));
  }, [path]);
  useEffect(reload, [reload]);
  return { ...(state.path === path ? state : {}), reload };
}

export const act = (fn) => fn().catch((e) => alert(e.message));
