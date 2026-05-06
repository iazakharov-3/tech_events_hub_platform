"use server";

import { revalidatePath } from "next/cache";
import {
  updateSettings as apiUpdateSettings,
  generateLinkToken as apiGenerateLinkToken,
  getLinks as apiGetLinks,
  deleteLink as apiDeleteLink,
  addLink as apiAddLink,
  UnprocessableEntityError,
  DuplicateLinkError,
  type UserSettingsUpdate,
  type LinkResponse,
  type AddLinkRequest,
} from "@/lib/api";

export async function updateSettings(update: UserSettingsUpdate): Promise<void> {
  return apiUpdateSettings(update);
}

export async function generateLinkToken(): Promise<string> {
  return apiGenerateLinkToken();
}

export async function getLinksAction(): Promise<LinkResponse[]> {
  return apiGetLinks();
}

export async function deleteLinkAction(link: string): Promise<{ success: boolean; error?: string }> {
  try {
    await apiDeleteLink(link);
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, error: "Не удалось удалить ресурс" };
  }
}

export async function addLinkAction(
  data: AddLinkRequest
): Promise<{ success: boolean; error?: string }> {
  try {
    await apiAddLink(data);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    if (err instanceof UnprocessableEntityError) {
      return { success: false, error: err.message };
    }
    if (err instanceof DuplicateLinkError) {
      return { success: false, error: err.message };
    }
    return { success: false, error: "Произошла ошибка при добавлении ресурса" };
  }
}
