import {
  BadGatewayException,
  ConflictException,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common";
import * as crypto from "crypto";
import { PaymentConfig, paymentConfig } from "../config";
import { DbService, EntitlementRow } from "../db";
import { DuitkuClient, InquiryRequest, InquiryResult } from "./duitku.client";

export const SEASON_JENIS = "premium_season";
export const SOURCE_DUITKU = "duitku";
export const SOURCE_REWARDED_AD = "rewarded_ad";

export interface EntitlementView {
  jenis: string;
  sumber: string;
  aktifDari: Date;
  aktifSampai: Date;
  referensi: string | null;
}

export interface EntitlementSummary {
  entitlements: EntitlementView[];
  premium: { active: boolean; until: Date | null };
  temporary: { active: boolean; until: Date | null };
}

// Signature Duitku = MD5(merchantCode . merchantOrderId . paymentAmount . apiKey)
// untuk request inquiry, dan MD5(merchantCode . amount . merchantOrderId . apiKey)
// untuk callback. Per docs.duitku.com — BUKAN HMAC.
function md5Hex(data: string): string {
  return crypto.createHash("md5").update(data, "utf8").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return crypto.timingSafeEqual(ab, bb);
}

function asStr(v: unknown): string | undefined {
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  return undefined;
}

@Injectable()
export class PaymentsService {
  private cfg: PaymentConfig;

  constructor(private db: DbService, private duitku: DuitkuClient) {
    this.cfg = paymentConfig();
  }

  async checkout(
    userId: string,
    email: string,
  ): Promise<{
    merchantOrderId: string;
    amount: number;
    paymentUrl: string;
    reference: string;
  }> {
    if (!this.cfg.enabled) {
      throw new ServiceUnavailableException("Pembayaran belum dibuka");
    }
    const amount = this.cfg.earlyBirdPrice;
    const merchantOrderId = `CPNS-${Date.now()}-${crypto
      .randomBytes(4)
      .toString("hex")}`;
    const stringToSign =
      `${this.cfg.merchantCode}${merchantOrderId}${amount}${this.cfg.apiKey}`;
    const signature = md5Hex(stringToSign);

    const inquiryBody: InquiryRequest = {
      merchantCode: this.cfg.merchantCode,
      paymentAmount: amount,
      merchantOrderId,
      productDetails:
        "Premi Musim: Try Out #2 + Drill Tanpa Batas + Pembahasan Lengkap",
      email,
      customerVaName: "Pejuang Vidya",
      callbackUrl: `${this.cfg.apiPublicUrl}/payments/callback`,
      returnUrl: `${this.cfg.apiPublicUrl}/payments/return`,
      expiryPeriod: 30,
      signature,
    };

    let result: InquiryResult;
    try {
      result = await this.duitku.inquiry(inquiryBody);
    } catch (e) {
      throw new BadGatewayException((e as Error).message);
    }

    await this.db.createPaymentOrder({
      userId,
      merchantOrderId,
      jumlah: amount,
    });

    return {
      merchantOrderId,
      amount,
      paymentUrl: result.paymentUrl,
      reference: result.reference,
    };
  }

  async handleCallback(
    body: Record<string, unknown>,
  ): Promise<{ ok: boolean; reason?: string }> {
    const merchantCode = asStr(body.merchantCode) ?? "";
    const amount = asStr(body.amount) ?? "";
    const merchantOrderId = asStr(body.merchantOrderId) ?? "";
    const signature = asStr(body.signature) ?? "";
    const resultCode = asStr(body.resultCode) ?? "";

    // Verifikasi signature — callback yang tidak cocok DITOLAK & dicatat.
    const stringToSign =
      `${merchantCode}${amount}${merchantOrderId}${this.cfg.apiKey}`;
    const expected = md5Hex(stringToSign);
    const verified = Boolean(signature) && safeEqual(expected, signature);

    const order = merchantOrderId
      ? await this.db.paymentOrderByMerchantOrderId(merchantOrderId)
      : undefined;

    await this.db.logPaymentCallback(
      (order?.merchant_order_id ?? merchantOrderId) || null,
      verified,
      body,
    );

    if (!verified) {
      return { ok: false, reason: "signature_tidak_cocok" };
    }
    if (!order) {
      return { ok: false, reason: "order_tidak_ditemukan" };
    }
    if (resultCode === "00") {
      await this.db.setPaymentOrderStatus(merchantOrderId, "paid");
      await this.activateSeason(order.user_id, merchantOrderId);
      return { ok: true };
    }
    if (resultCode === "01") {
      await this.db.setPaymentOrderStatus(merchantOrderId, "failed");
      return { ok: true };
    }
    return { ok: true, reason: "result_code_lain" };
  }

  async entitlementsForUser(userId: string): Promise<EntitlementSummary> {
    const rows = await this.db.activeEntitlements(userId, new Date());
    const views = rows.map(toView);
    const season = rows.find(
      (r) => r.jenis === SEASON_JENIS && r.sumber === SOURCE_DUITKU,
    );
    const temp = rows.find(
      (r) => r.jenis === SEASON_JENIS && r.sumber === SOURCE_REWARDED_AD,
    );
    return {
      entitlements: views,
      premium: {
        active: Boolean(season),
        until: season?.aktif_sampai ?? null,
      },
      temporary: {
        active: Boolean(temp),
        until: temp?.aktif_sampai ?? null,
      },
    };
  }

  async grantRewardedAd(userId: string): Promise<EntitlementView> {
    const now = new Date();
    const active = await this.db.activeEntitlements(userId, now);
    if (active.some((r) => r.sumber === SOURCE_REWARDED_AD)) {
      throw new ConflictException("Akses iklan masih aktif");
    }
    const sampai = new Date(
      now.getTime() + this.cfg.rewardedAdHours * 3_600_000,
    );
    const row = await this.db.insertEntitlement({
      userId,
      jenis: SEASON_JENIS,
      sumber: SOURCE_REWARDED_AD,
      aktifDari: now,
      aktifSampai: sampai,
      referensi: null,
    });
    return toView(row);
  }

  private async activateSeason(userId: string, referensi: string): Promise<void> {
    await this.db.insertEntitlement({
      userId,
      jenis: SEASON_JENIS,
      sumber: SOURCE_DUITKU,
      aktifDari: new Date(),
      aktifSampai: this.cfg.seasonEndDate,
      referensi,
    });
  }
}

function toView(r: EntitlementRow): EntitlementView {
  return {
    jenis: r.jenis,
    sumber: r.sumber,
    aktifDari: r.aktif_dari,
    aktifSampai: r.aktif_sampai,
    referensi: r.referensi,
  };
}
