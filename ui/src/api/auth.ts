import { json, jsonBody, request } from "./client";

export interface User {
  username: string;
}

const noRedirect = { redirectOn401: false };

export const me = () => json<User>("/api/auth/me", {}, noRedirect);
export const login = (username: string, password: string) =>
  json<User>("/api/auth/login", jsonBody({ username, password }), noRedirect);
export const signup = (username: string, password: string) =>
  json<User>("/api/auth/signup", jsonBody({ username, password }), noRedirect);
export const logout = () => request("/api/auth/logout", { method: "POST" }, noRedirect);
