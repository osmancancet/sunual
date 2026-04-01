import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerLimiter } from "@/lib/rate-limit";

// Şifre kuralları: en az 8 karakter, en az 1 harf ve 1 rakam
function validatePassword(pw: string): string | null {
  if (pw.length < 8) return "Sifre en az 8 karakter olmalidir.";
  if (!/[a-zA-Z]/.test(pw)) return "Sifre en az bir harf icermelidir.";
  if (!/[0-9]/.test(pw)) return "Sifre en az bir rakam icermelidir.";
  return null;
}

export async function POST(request: Request) {
  // Rate limiting
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const { allowed, retryAfterMs } = registerLimiter.check(ip);
  if (!allowed) {
    const retryMin = Math.ceil(retryAfterMs / 60000);
    return NextResponse.json(
      { error: `Cok fazla kayit denemesi. ${retryMin} dakika sonra tekrar deneyin.` },
      { status: 429 }
    );
  }

  let body: { name?: string; email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Gecersiz istek." }, { status: 400 });
  }

  const { name, email, password } = body;

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Tum alanlar zorunludur." },
      { status: 400 }
    );
  }

  // Ad min 2 karakter
  if (name.trim().length < 2) {
    return NextResponse.json(
      { error: "Ad en az 2 karakter olmalidir." },
      { status: 400 }
    );
  }

  // Email normalization
  const normalizedEmail = email.toLowerCase().trim();

  // Basic email format check
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return NextResponse.json(
      { error: "Gecerli bir e-posta adresi girin." },
      { status: 400 }
    );
  }

  // Şifre validasyonu
  const passwordError = validatePassword(password);
  if (passwordError) {
    return NextResponse.json({ error: passwordError }, { status: 400 });
  }

  // Duplicate check
  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Bu e-posta adresi zaten kayitli." },
      { status: 409 }
    );
  }

  // Hash & create
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    },
  });

  return NextResponse.json({ success: true }, { status: 201 });
}
