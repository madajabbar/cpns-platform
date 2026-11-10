// Abstraksi penyedia iklan reward. Simulasi hanya di non-production;
// di production tinggal pasang SDK jaringan iklan asli (milik stakeholder)
// pada adProvider() di bawah.
export interface AdProvider {
  readonly id: string;
  /** True bila penonton menyelesaikan iklan & berhak atas hadiah. */
  showRewarded(): Promise<boolean>;
}

class SimulatedAdProvider implements AdProvider {
  readonly id = "simulasi";
  async showRewarded(): Promise<boolean> {
    // mode simulasi: jeda singkat lalu anggap selesai
    await new Promise((r) => setTimeout(r, 1800));
    return true;
  }
}

export function adProvider(): AdProvider | null {
  if (process.env.NODE_ENV !== "production") return new SimulatedAdProvider();
  // production: pasang SDK jaringan iklan nyata di sini.
  return null;
}
