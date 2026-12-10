import { NextResponse } from "next/server";
import { compare, hash } from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { getCurrentUser, isGuest } from "@/lib/auth/session";
import { validatePassword } from "@/lib/auth/validation";

const BCRYPT_ROUNDS = 10;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Belum masuk." }, { status: 401 });
  if (isGuest(user)) {
    return NextResponse.json({ error: "Akun tamu tidak memiliki password." }, { status: 403 });
  }

  let body: { currentPassword?: string; newPassword?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

  const check = validatePassword(newPassword);
  if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });
  if (newPassword === currentPassword) {
    return NextResponse.json({ error: "Password baru harus berbeda dari password saat ini." }, { status: 400 });
  }

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!record || !(await compare(currentPassword, record.passwordHash))) {
    return NextResponse.json({ error: "Password saat ini salah." }, { status: 403 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hash(newPassword, BCRYPT_ROUNDS) },
  });
  return NextResponse.json({ ok: true });
}
