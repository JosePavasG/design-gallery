import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { signToken } from "@/lib/auth";

/** Failed attempts allowed per window, counted for all visitors together. */
const MAX_FAILURES = 10;
const WINDOW_MS = 60_000;
/** Pause before answering a wrong password, to slow down guessing. */
const FAILURE_DELAY_MS = 1_000;

let failures: number[] = [];

function digest(text: string): Buffer {
  return createHash("sha256").update(text).digest();
}

export async function POST(request: Request) {
  const now = Date.now();
  failures = failures.filter((time) => now - time < WINDOW_MS);
  if (failures.length >= MAX_FAILURES) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a minute." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const body = (await request.json().catch(() => ({}))) as { password?: unknown };

  if (typeof body.password !== "string" || !body.password) {
    return NextResponse.json({ error: "Password is required" }, { status: 400 });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return NextResponse.json({ error: "Server is not configured" }, { status: 500 });
  }

  // Comparing digests keeps the comparison time independent of the password.
  if (!timingSafeEqual(digest(body.password), digest(adminPassword))) {
    failures.push(now);
    await new Promise((resolve) => setTimeout(resolve, FAILURE_DELAY_MS));
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  const token = await signToken({ role: "admin" });
  return NextResponse.json({ token });
}
