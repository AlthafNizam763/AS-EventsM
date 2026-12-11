import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createAdminSessionToken,
  getAdminCookieConfig,
  getAdminPassword,
  getClearAdminCookieConfig,
  isAdminAuthenticated,
  isRequestHttps,
} from "@/lib/auth";

const loginSchema = z.object({
  password: z.string().min(1, "Password is required"),
});

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Password is required" },
        { status: 400 }
      );
    }

    const expected = getAdminPassword();
    const providedBuf = Buffer.from(parsed.data.password.trim());
    const expectedBuf = Buffer.from(expected);

    const isMatch =
      providedBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(providedBuf, expectedBuf);

    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid administrator password" },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(getAdminCookieConfig(token, isRequestHttps(request)));
    return response;
  } catch {
    return NextResponse.json(
      { error: "Authentication request failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(getClearAdminCookieConfig(isRequestHttps(request)));
  return response;
}
