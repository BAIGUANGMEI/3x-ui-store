import { NextResponse, type NextRequest } from "next/server";
import { createUser, getUserByEmail } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";

function redirectWithError(request: NextRequest, error: string): NextResponse {
  const url = new URL("/auth", request.url);
  url.searchParams.set("mode", "register");
  url.searchParams.set("error", error);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");

  if (!email.includes("@")) {
    return redirectWithError(request, "请输入有效邮箱。");
  }

  if (password.length < 8) {
    return redirectWithError(request, "密码至少需要 8 位。");
  }

  if (getUserByEmail(email)) {
    return redirectWithError(request, "这个邮箱已经注册，可以直接登录。");
  }

  const user = createUser(email, hashPassword(password));
  const response = NextResponse.redirect(new URL("/dashboard?welcome=1", request.url), {
    status: 303,
  });
  setSessionCookie(response, user.id);

  return response;
}
