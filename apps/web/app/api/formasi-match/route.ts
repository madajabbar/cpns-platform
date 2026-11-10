import { NextRequest, NextResponse } from "next/server";
import {
  findProdi,
  matchFormasi,
  type JenjangFilter,
} from "../../../lib/matcher";
import {
  getFormasiRows,
  getTaxonomy,
  getTaxonomyIndex,
  getMeta,
} from "../../../lib/formasi-server";

const FILTERS: readonly JenjangFilter[] = ["Semua", "SMA", "D3", "S1", "S2"];

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const rawFilter = sp.get("jenjang") ?? "Semua";
  const filter: JenjangFilter = (FILTERS as readonly string[]).includes(rawFilter)
    ? (rawFilter as JenjangFilter)
    : "Semua";
  const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") ?? "50", 10) || 50));
  const offset = Math.max(0, parseInt(sp.get("offset") ?? "0", 10) || 0);

  const meta = getMeta();
  const q = sp.get("q") ?? "";
  const prodi = findProdi(getTaxonomy(), q);

  if (!prodi) {
    return NextResponse.json({ meta, prodi: null, notFound: true, groups: null });
  }

  const result = matchFormasi(getFormasiRows(), getTaxonomyIndex(), prodi, filter, {
    limit,
    offset,
  });
  return NextResponse.json({ meta, ...result });
}
