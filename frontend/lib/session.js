"use client";
import { useSyncExternalStore } from "react";
const subscribe = (callback) => { window.addEventListener("storage", callback); window.addEventListener("admin-session", callback); return () => { window.removeEventListener("storage", callback); window.removeEventListener("admin-session", callback); }; };
const snapshot = () => !!localStorage.getItem("token");
const serverSnapshot = () => false;
export function useAdminSession() { return useSyncExternalStore(subscribe, snapshot, serverSnapshot); }
export function saveAdminToken(token) { localStorage.setItem("token", token); window.dispatchEvent(new Event("admin-session")); }
export function clearAdminToken() { localStorage.removeItem("token"); window.dispatchEvent(new Event("admin-session")); }
