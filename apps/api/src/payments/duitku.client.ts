import { Inject, Injectable } from "@nestjs/common";
import { PaymentConfig } from "../config";

export interface InquiryRequest {
  merchantCode: string;
  paymentAmount: number;
  merchantOrderId: string;
  productDetails: string;
  email: string;
  phoneNumber?: string;
  customerVaName?: string;
  callbackUrl: string;
  returnUrl: string;
  expiryPeriod: number;
  signature: string;
}

export interface InquiryResult {
  merchantCode: string;
  reference: string;
  paymentUrl: string;
  vaNumber: string;
  amount: number;
  statusCode: string;
  statusMessage: string;
}

/**
 * HTTP klien ke Duitku (endpoint inquiry). Dipisah agar test bisa
 * mengganti dengan fake tanpa memanggil jaringan sungguhan.
 */
@Injectable()
export class DuitkuClient {
  constructor(@Inject("PAYMENT_CONFIG") private cfg: PaymentConfig) {}

  async inquiry(
    body: InquiryRequest,
    timeoutMs = 10000,
  ): Promise<InquiryResult> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(this.cfg.baseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        const msg = String(data.Message ?? data.message ?? res.statusText);
        throw new Error(`Duitku inquiry gagal (${res.status}): ${msg}`);
      }
      return data as unknown as InquiryResult;
    } finally {
      clearTimeout(timer);
    }
  }
}
