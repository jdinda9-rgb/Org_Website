import { json, jsonBody } from "./client";

export type ChatTurn = { role: "user" | "assistant"; content: string };

export function sendProfileChat(message: string, history: ChatTurn[]): Promise<{ reply: string }> {
  return json<{ reply: string }>("/api/profile-chat", jsonBody({ message, history }), { redirectOn401: false });
}
