"use strict";

const rumoiHistory = "https://www.e-rumoi.jp/syougaigakusyu/page29_00273.html";
const corridorOpenings = {
  "留萌線|深川 — 石狩沼田":[1910,rumoiHistory],
  "留萌線|石狩沼田 — 留萌":[1910,rumoiHistory],
  "留萌線|留萌 — 増毛":[1921,rumoiHistory],
  "根室線|富良野 — 新得":[1907,"https://www.jrhokkaido.co.jp/corporate/region/pdf/8senku/8_06_actionplan.pdf#page=22"],
  "鹿島鉄道線|石岡 — 鉾田":[1929,"https://www.ibaraki-rail.jp/ayashii/haisisen/haisen.htm"],
  "加悦鉄道|丹後山田 — 加悦":[1926,"https://www.museum.kyoto-u.ac.jp/collection/museumF/members/shiroshita/engHistory1.html"],
  "三江線|三次 — 江津":[1975,"https://www.akitakata.jp/akitakata-media/filer_public/84/b3/84b352e5-2c82-4481-993a-6c9a5f335a03/kouhou-akitakata-3gatsugou-zentai.pdf#page=2"],
  "日立電鉄線|常北太田 — 鮎川":[1947,"https://www.ibaraki-rail.jp/ayashii/haisisen/hitachi/hist.htm"],
};

const finalRumoi = {
  source:"https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20260209_HP_AS_rumoiline.pdf#page=1",
  names:new Set(["深川","北一已","秩父別","北秩父別","石狩沼田"]),
};
const correctedOpening = {
  "根室線|新得":[1907,"https://www.jrhokkaido.co.jp/corporate/region/pdf/8senku/8_06_actionplan.pdf#page=22"],
  "根室線|落合":[1901,"https://www.jrhokkaido.co.jp/corporate/region/pdf/8senku/8_06_actionplan.pdf#page=22"],
};
const lastRailwayObservation = {"気仙沼線":2010,"大船渡線":2010,"日田彦山線":2016};
const archivesByRail = new Map();
for (const [routeId,entry] of Object.entries(stationArchive)) {
  for (const railId of entry[0]) {
    if (!archivesByRail.has(railId)) archivesByRail.set(railId,[]);
    archivesByRail.get(railId).push(routeId);
  }
}

function projectOnTrack(point, paths, from) {
  let best = {distance:Infinity,order:0,part:null};
  let baseOrder = 0;
  for (const path of paths) {
    const forward = railwayDistance(path[0],from) <= railwayDistance(path.at(-1),from);
    let pathLength = 0;
    const positions = [0];
    for (let i=1;i<path.length;i++) {
      pathLength += railwayDistance(path[i-1],path[i]);
      positions.push(pathLength);
    }
    for (let i=1;i<path.length;i++) {
      const [x,y] = path[i-1];
      const dx = path[i][0]-x, dy = path[i][1]-y;
      const squared = dx*dx+dy*dy;
      const fraction = squared ? Math.max(0,Math.min(1,((point[0]-x)*dx+(point[1]-y)*dy)/squared)) : 0;
      const distance = Math.hypot(point[0]-x-dx*fraction,point[1]-y-dy*fraction);
      if (distance < best.distance) {
        const position = positions[i-1]+(positions[i]-positions[i-1])*fraction;
        best = {distance,order:baseOrder+(forward ? position : pathLength-position),part:path};
      }
    }
    baseOrder += pathLength;
  }
  return best;
}

function archiveRecordAt(records, year) {
  return records.filter((record) => record[5] && record[6] && record[5] <= year && year <= record[6])
    .sort((a,b) => b[5]-a[5] || b[6]-a[6])[0];
}

const railById = new Map(nationalNetwork.map((row) => [row[0],row]));
const stationHistoryCache = new Map();

function compileStationHistory(line) {
  if (stationHistoryCache.has(line.id)) return stationHistoryCache.get(line.id);
  const currentArchive = stationArchive[line.baseId];
  const family = new Set(currentArchive ? currentArchive[0].flatMap((id) => archivesByRail.get(id) ?? []) : []);
  if (currentArchive) family.add(line.baseId);
  const groups = new Map();
  const paths = line.segments.map((segment) => segment.points);
  const terminal = line.terminals[0];
  for (const routeId of family) {
    for (const record of stationArchive[routeId][1]) {
      if (!groups.has(record[0])) groups.set(record[0],[]);
      groups.get(record[0]).push(record);
    }
  }
  // Include older alignments that also connect these same two terminals.
  const [from,to] = line.terminals;
  for (const routeId of line.useHistoricAlignments === false ? [] : family) {
    for (const [start,end,path] of railById.get(routeId)?.[3] ?? []) {
      if (start > line.year || !end) continue;
      const a = nearestPoint(path,from), b = nearestPoint(path,to);
      if (a !== b && railwayDistance(path[a],from)+railwayDistance(path[b],to) < .017) {
        paths.push(path.slice(Math.min(a,b),Math.max(a,b)+1));
      }
    }
  }
  const finalYear = Math.min(2024,lastRailwayObservation[line.japaneseName] ??
    (line.japaneseName === "高千穂線" ? 2004 : (line.stoppedYear ?? line.year)-1));
  const lastTrain = line.japaneseName === "留萌線" && line.year === 2026 ? finalRumoi : null;
  const rows = [];
  for (const [id,records] of groups) {
    const terminalIndex = line.terminals.findIndex((point) =>
      records.some((record) => record[1] === point[2] && railwayDistance(record.slice(2,4),point) < .025));
    const near = records.map((record) => ({
      record, projection:projectOnTrack(record.slice(2,4),paths,terminal),
    })).filter((entry) => entry.projection.distance < .0035)
      .sort((a,b) => a.projection.distance-b.projection.distance);
    if (!near.length && terminalIndex < 0) continue;
    const archive = [...records].sort((a,b) => (a[5] || Infinity)-(b[5] || Infinity));
    const documentedYears = archive.map((record) => record[4]).filter((year) => year && year <= line.year);
    const opened = documentedYears.length ? Math.min(...documentedYears) : null;
    if (!opened && !archive.some((record) => record[5] && record[5] <= finalYear)) continue;
    const first = archive[0];
    const opening = opened ? archiveRecordAt(records,opened) : null;
    const last = archiveRecordAt(records,finalYear);
    const comparable = archive.filter((record) => record[6] && record[6] !== 9999 && record[6] <= finalYear)
      .sort((a,b) => b[6]-a[6])[0];
    const undatedStart = archive.find((record) => !record[5] && record[6] >= finalYear && record[4] && record[4] < finalYear);
    const named = last ?? archive.filter((record) => record[5] <= line.year).at(-1) ?? first;
    // A station must project onto the affected section in the relevant period or
    // match a historical alignment of that station explicitly linked by N05.
    const correction = correctedOpening[line.japaneseName+"|"+named[1]];
    rows.push({
      id,name:named[1],opened:correction?.[0] ?? opened,openingSource:correction?.[1],openingRecord:opening ?? first,
      openingObserved:Boolean(opening && !correction),
      last,lastKnown:comparable,undatedStart,verifiedFinal:Boolean(lastTrain?.names.has(named[1])),
      position:terminalIndex === 0 ? -1 : terminalIndex === 1 ? Infinity : near[0].projection.order,
      terminal:terminalIndex >= 0,
    });
  }
  for (const [index,point] of line.terminals.entries()) {
    if (rows.some((row) => row.terminal && (row.name === point[2] || row.last?.[1] === point[2]))) continue;
    const expected = index === 0 ? -1 : Infinity;
    if (rows.some((row) => row.terminal && row.position === expected)) continue;
    rows.push({id:"terminal-"+index,name:point[2],position:expected,terminal:true});
  }
  rows.sort((a,b) => a.position-b.position || a.name.localeCompare(b.name,"ja"));
  const result = {
    rows, finalYear, lastTrain,
    sectionOpening:corridorOpenings[line.japaneseName+"|"+line.corridor],
  };
  stationHistoryCache.set(line.id,result);
  return result;
}
