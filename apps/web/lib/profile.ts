import { apiFetch, ApiError } from "./api";
import { getToken, updateSessionNama } from "./auth";

/**
 * Tampilan profil akun dari GET /me/profile.
 * `method` = cara masuk: "email" | "google".
 */
export interface ProfileView {
  id: string;
  email: string;
  nama: string | null;
  jenjang: string | null;
  prodiId: string | null;
  createdAt: string;
  method: "google" | "email";
}

export async function fetchProfile(token: string = getToken() ?? ""): Promise<ProfileView> {
  return apiFetch<ProfileView>("/me/profile", { token });
}

/** Simpan nama tampilan (PATCH /me/profile) lalu perbarui sesi lokal. */
export async function saveProfileNama(
  nama: string,
  token: string = getToken() ?? "",
): Promise<ProfileView> {
  const profile = await apiFetch<ProfileView>("/me/profile", {
    method: "PATCH",
    token,
    body: { nama },
  });
  updateSessionNama(profile.nama);
  return profile;
}

export { ApiError };
