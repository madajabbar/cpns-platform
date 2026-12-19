import type { Subtes } from "../../lib/types";
import type { TryoutId } from "../../lib/questions";
import BattleStart from "../../components/BattleStart";
import { normalizeBattleMode } from "../../lib/battle";
import { DEFAULT_TRACK } from "../../lib/tracks";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const rawMode = Array.isArray(sp.mode) ? sp.mode[0] : sp.mode ?? "drill";
  const mode = normalizeBattleMode(rawMode);
  const subtes = (
    Array.isArray(sp.subtes) ? sp.subtes[0] : sp.subtes ?? "TWK"
  ) as Subtes;
  const topikKey = Array.isArray(sp.topik) ? sp.topik[0] : sp.topik;
  const tryout = (
    Array.isArray(sp.tryout) ? sp.tryout[0] : sp.tryout ?? "1"
  );
  const track =
    (Array.isArray(sp.track) ? sp.track[0] : sp.track) ?? DEFAULT_TRACK;
  // Bos Try Out #3 hanya terdaftar untuk track utbk; #4 untuk cpns.
  const tryoutId: TryoutId =
    tryout === "3" && track === "utbk"
      ? 3
      : tryout === "2"
        ? 2
        : tryout === "4"
          ? 4
          : 1;

  return (
    <BattleStart
      mode={mode}
      subtes={subtes}
      topikKey={topikKey}
      tryoutId={tryoutId}
      track={track}
    />
  );
}
