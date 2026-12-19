/**
 * Kompatibilitas impor lama: implementasi pindah ke ephemeral-store.ts
 * (irisan 3). ValkeyTokenStore tetap diekspor untuk jalur fallback.
 */
export {
  TOKEN_STORE,
  type TokenStore,
  ValkeyEphemeralStore,
} from "./ephemeral-store";
import { ValkeyEphemeralStore } from "./ephemeral-store";

/** Alias nama lama (backend Valkey TCP untuk API fallback). */
export class ValkeyTokenStore extends ValkeyEphemeralStore {}
