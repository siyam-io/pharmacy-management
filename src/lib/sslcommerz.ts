export interface SslcommerzInitPayload {
  total_amount: number;
  currency: string;
  tran_id: string;
  success_url: string;
  fail_url: string;
  cancel_url: string;
  ipn_url: string;
  cus_name: string;
  cus_email: string;
  cus_phone: string;
  cus_add1: string;
  cus_city: string;
  cus_country: string;
  shipping_method: string;
  product_name: string;
  product_category: string;
  product_profile: string;
}

export interface SslcommerzValidationResult {
  valid: boolean;
  status: string;
  amount: number;
  raw: Record<string, unknown>;
}

function getBaseUrl(): string {
  return process.env.SSLCZ_IS_LIVE === "true"
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";
}

function getCredentials() {
  return {
    store_id: process.env.SSLCZ_STORE_ID ?? "testbox",
    store_passwd: process.env.SSLCZ_STORE_PASSWD ?? "qwerty",
  };
}

export async function initSslcommerzSession(
  payload: SslcommerzInitPayload
): Promise<{ gatewayPageURL: string | null; raw: Record<string, unknown> }> {
  const creds = getCredentials();
  const body = new URLSearchParams({
    store_id: creds.store_id,
    store_passwd: creds.store_passwd,
    total_amount: payload.total_amount.toFixed(2),
    currency: payload.currency,
    tran_id: payload.tran_id,
    success_url: payload.success_url,
    fail_url: payload.fail_url,
    cancel_url: payload.cancel_url,
    ipn_url: payload.ipn_url,
    cus_name: payload.cus_name,
    cus_email: payload.cus_email,
    cus_phone: payload.cus_phone,
    cus_add1: payload.cus_add1,
    cus_city: payload.cus_city,
    cus_country: payload.cus_country,
    shipping_method: payload.shipping_method,
    product_name: payload.product_name,
    product_category: payload.product_category,
    product_profile: payload.product_profile,
  });

  try {
    const res = await fetch(`${getBaseUrl()}/gwprocess/v4/api.php`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    const raw = (await res.json()) as Record<string, unknown>;
    const gatewayPageURL =
      typeof raw.GatewayPageURL === "string" && raw.GatewayPageURL.length > 0
        ? raw.GatewayPageURL
        : null;

    return { gatewayPageURL, raw };
  } catch (err) {
    return {
      gatewayPageURL: null,
      raw: { error: err instanceof Error ? err.message : "SSLCommerz request failed" },
    };
  }
}

export async function validateSslcommerzPayment(
  valId: string
): Promise<SslcommerzValidationResult> {
  const creds = getCredentials();
  const params = new URLSearchParams({
    val_id: valId,
    store_id: creds.store_id,
    store_passwd: creds.store_passwd,
    format: "json",
  });

  const res = await fetch(
    `${getBaseUrl()}/validator/api/validationserverAPI.php?${params.toString()}`
  );
  const raw = (await res.json()) as Record<string, unknown>;
  const status = typeof raw.status === "string" ? raw.status : "INVALID";
  const amount = Number(raw.amount ?? 0);

  return {
    valid: status === "VALID" || status === "VALIDATED",
    status,
    amount,
    raw,
  };
}
