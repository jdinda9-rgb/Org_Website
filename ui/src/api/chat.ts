import { json, jsonBody } from "./client";

export async function sendMessage(message: string): Promise<string> {
  const data = await json<{ reply: string }>("/api/chat", jsonBody({ message }));
  return data.reply;
}
