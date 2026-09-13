import { NextRequest, NextResponse } from "next/server";

function getOrigin(request: NextRequest): string {
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto =
    request.headers.get("x-forwarded-proto") ||
    (process.env.NODE_ENV === "production" ? "https" : "http");
  if (host && !host.includes("0.0.0.0")) {
    return `${proto}://${host}`;
  }


  return request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  const origin = getOrigin(request);

  const code = request.nextUrl.searchParams.get("code");
  const returnTo = request.nextUrl.searchParams.get("return_to") || "/";

  if (!code) {
    return NextResponse.redirect(
      new URL("/auth/signin?error=MissingCode", origin)
    );
  }

  try {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "https://borrow-api-dev.bbxst-hub.dev";
    const res = await fetch(`${apiUrl}/auth/exchange`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error("Failed to exchange code:", errorData);
      return NextResponse.redirect(
        new URL("/auth/signin?error=ExchangeFailed", origin)
      );
    }

    const { accessToken, refreshToken } = await res.json();

    const isProd = process.env.NODE_ENV === "production";
    const isValidReturnTo =
      typeof returnTo === "string" &&
      returnTo.startsWith("/") &&
      !returnTo.startsWith("//") &&
      !returnTo.startsWith("/\\");
    const redirectTarget = isValidReturnTo ? returnTo : "/";
    const response = NextResponse.redirect(
      new URL(redirectTarget, origin)
    );

    if (accessToken) {
      response.cookies.set("accessToken", accessToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 30, // 30 minutes
      });
    }

    if (refreshToken) {
      response.cookies.set("refreshToken", refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    return response;
  } catch (error) {
    console.error("Error exchanging code:", error);
    return NextResponse.redirect(
      new URL("/auth/signin?error=ServerError", origin)
    );
  }
}
