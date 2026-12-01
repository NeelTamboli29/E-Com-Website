import { NextResponse } from "next/server";

const STORE_BACKEND_URL =
  process.env.STORE_BACKEND_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3000";

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "whsec_test_signature_2026";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      payment_id?: string;
      captured_amount?: number;
    };

    if (!body.payment_id || typeof body.captured_amount !== "number") {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "payment_id and captured_amount are required." } },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${STORE_BACKEND_URL}/v1/payments/webhooks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-signature": WEBHOOK_SECRET,
      },
      body: JSON.stringify({
        payment_id: body.payment_id,
        event: "payment.captured",
        captured_amount: body.captured_amount,
      }),
    });

    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "BACKEND_UNREACHABLE",
          message: `Failed to connect to store-backend at ${STORE_BACKEND_URL}.`,
        },
      },
      { status: 502 }
    );
  }
}
