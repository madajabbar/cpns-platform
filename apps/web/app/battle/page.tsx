import type { Mode, Subtes } from "../../lib/types";
import type { TryoutId } from "../../lib/questions";
import BattleStart from "../../components/BattleStart";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const mode = (
    Array.isArray(sp.mode) ? sp.mode[0] : sp.mode ?? "drill"
  ) as Mode;
  const subtes = (
    Array.isArray(sp.subtes) ? sp.subtes[0] : sp.subtes ?? "TWK"
  ) as Subtes;
  const topikKey = Array.isArray(sp.topik) ? sp.topik[0] : sp.topik;
  const tryout = (
    Array.isArray(sp.tryout) ? sp.tryout[0] : sp.tryout ?? "1"
  );
  const tryoutId: TryoutId = tryout === "2" ? 2 : 1;

  return (
    <BattleStart mode={mode} subtes={subtes} topikKey={topikKey} tryoutId={tryoutId} />
  );
}
