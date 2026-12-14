"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clearSession, getCurrentUser, isAdminUser } from "@/lib/auth";
import { isValidAuthOrigin } from "@/lib/auth-security";
import { prisma } from "@/lib/prisma";

export async function logoutAction() {
  if (!(await isValidAuthOrigin())) {
    redirect("/");
  }

  await clearSession();
  redirect("/");
}

export async function toggleContactHandledAction(formData: FormData) {
  if (!(await isValidAuthOrigin())) {
    redirect("/");
  }

  const user = await getCurrentUser();
  if (!user || !isAdminUser(user)) {
    redirect("/login");
  }

  const id = formData.get("id");
  if (typeof id !== "string" || id.length === 0) {
    return;
  }

  const request = await prisma.contactRequest.findUnique({ where: { id }, select: { handled: true } });
  if (!request) {
    return;
  }

  await prisma.contactRequest.update({ where: { id }, data: { handled: !request.handled } });
  revalidatePath("/admin");
}
