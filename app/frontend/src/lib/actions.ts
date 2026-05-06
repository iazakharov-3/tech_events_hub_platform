"use server";

import { generateLinkToken, updateSettings } from "@/lib/api";

export async function updateNotificationSettings(formData: FormData) {
  const notifyTelegram = formData.get("notify_telegram") === "true";
  const notifyEmail = formData.get("notify_email") === "true";
  await updateSettings({ notify_telegram: notifyTelegram, notify_email: notifyEmail });
}

export async function getTelegramLinkToken(): Promise<string> {
  return generateLinkToken();
}
