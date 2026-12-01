import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const allowedTypes: EmailOtpType[] = ["signup", "email", "recovery", "invite", "magiclink", "email_change"];

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const typeValue = url.searchParams.get("type");
  const nextValue = url.searchParams.get("next") ?? "/dashboard";
  const safeNext = nextValue.startsWith("/") && !nextValue.startsWith("//") ? nextValue : "/dashboard";

  if (!tokenHash || !typeValue || !allowedTypes.includes(typeValue as EmailOtpType)) {
    return NextResponse.redirect(new URL("/login?error=confirm", request.url));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: typeValue as EmailOtpType,
  });

  if (error) {
    return NextResponse.redirect(new URL("/login?error=confirm", request.url));
  }

  return NextResponse.redirect(new URL(safeNext, request.url));
}
