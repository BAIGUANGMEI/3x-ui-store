import { NextResponse, type NextRequest } from "next/server";
import { getUserByEmail } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

function redirectWithError(request: NextRequest, error: string): NextResponse {
  const url = new URL("/auth", request.url);
  url.searchParams.set("mode", "login");
  url.searchParams.set("error", error);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  const user = getUserByEmail(email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return redirectWithError(request, "邮箱或密码不正确。");
  }

  const response = NextResponse.redirect(new URL("/dashboard", request.url), { status: 303 });
  setSessionCookie(response, user.id);

  return response;
}
