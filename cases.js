"use strict";

const historicBusSources = {
  env54:"https://www.env.go.jp/earth/ondanka/datsutanso_innovation/hyouka_report_2020_2.pdf#page=54",
  env94:"https://www.env.go.jp/earth/ondanka/datsutanso_innovation/hyouka_report_2020_2.pdf#page=94",
  env95:"https://www.env.go.jp/earth/ondanka/datsutanso_innovation/hyouka_report_2020_2.pdf#page=95",
  env96:"https://www.env.go.jp/earth/ondanka/datsutanso_innovation/hyouka_report_2020_2.pdf#page=96",
  first:"https://wwwtb.mlit.go.jp/kyushu/content/000014498.pdf#page=7",
};

const formerJNR = "日本国有鉄道";
const jrEast = "東日本旅客鉄道（旧国鉄）";
const jrWest = "西日本旅客鉄道（旧国鉄）";
const jrHokkaido = "北海道旅客鉄道（旧国鉄）";
const meitetsu = "名古屋鉄道";
const nationalClosuresSource = "https://www.mlit.go.jp/common/001344605.pdf#page=1";

const otherClosedCases = [
  ["広島短距離交通瀬野線","スカイレールサービス",2024,"みどり口","みどり中央","https://wwwtb.mlit.go.jp/chugoku/00001_01867.html",
    "Hiroshima Skyrail.","Geiyo Bus replacement service"],
  ["上野懸垂線","東京都",2023,"上野動物園東園","上野動物園西園","https://www.kotsu.metro.tokyo.jp/other/monorail/","Suspended in 2019 and formally closed in 2023.",null,2019],
  ["上町線","阪堺電気軌道",2016,"住吉","住吉公園",nationalClosuresSource],
  ["神岡線","神岡鉄道",2006,"猪谷","奥飛騨温泉口","https://www.city.hida.gifu.jp/uploaded/attachment/32613.pdf#page=13",
    "A replacement bus was routed via the former station areas.","Hida city bus toward Kamioka and Inotani"],
  ["和歌山港線","南海電気鉄道",2002,"和歌山港","水軒",nationalClosuresSource],
  ["南部縦貫鉄道","南部縦貫鉄道",2002,"野辺地","七戸",nationalClosuresSource,"Suspended in 1997 and formally closed in 2002.",null,1997],
  ["ドリームランド線","ドリーム開発",2002,"大船","ドリームランド","https://www.jttri.or.jp/heisei/r5-05.pdf#page=48","Suspended in 1967 and formally closed in 2002.",null,1967],
  ["向ヶ丘遊園モノレール線","小田急電鉄",2001,"向ヶ丘遊園","向ヶ丘遊園正門",nationalClosuresSource],
  ["京津線","京阪電気鉄道",1997,"京津三条","御陵","https://rtpl.ce.osaka-sandai.ac.jp/JPLRT/KHN_JPG/KHN.html","The former street-level section closed when the Kyoto Municipal Subway Tozai Line took over the corridor."],
  ["東山線","京都市",1978,"高野","東福寺","https://www.city.kyoto.lg.jp/bunshi/page/0000125384.html"],
  ["北丹線","北丹鉄道",1974,"福知山","河守","https://www.pref.kyoto.jp/kotsu/documents/shiryouichi.pdf#page=6","Suspended in 1971 and formally closed in 1974.",null,1971],
  ["江若鉄道","江若鉄道",1969,"浜大津","近江今津","https://masaniwa.web.fc2.com/RW-20.pdf#page=8"],
];

const serviceSuspensions = [
  ["北上線",jrEast,2026,"ほっとゆだ","横手","https://traininfo.jreast.co.jp/train_info/line.aspx?gid=4&lineid=kitakamiline",
    "Suspended after heavy rain in August 2026. JR East expects service to resume around summer 2027.","JR East replacement bus"],
  ["久留里線",jrEast,2026,"久留里","上総亀山","https://traininfo.jreast.co.jp/train_info/line.aspx?gid=1&lineid=kururiline",
    "Suspended after a typhoon in September 2026. The section is scheduled to close at the end of March 2027.","JR East replacement buses and taxis"],
  ["小湊鐵道線","小湊鐵道",2026,"高滝","上総中野","https://maruchiba.jp/corporate/material/detail_11301.html",
    "Suspended after a typhoon in September 2026. Replacement transport runs from Takataki to Yoro-Keikoku.","Replacement bus or taxi",["高滝","養老渓谷"]],
  ["阿佐東線","阿佐海岸鉄道",2026,"阿波海南","甲浦","https://asatetu.com/archives/3157/",
    "All dual-mode vehicle (DMV) services have been suspended since October 16, 2026. The map shows the rail section.",null],
  ["陸羽東線",jrEast,2024,"鳴子温泉","新庄","https://traininfo.jreast.co.jp/train_info/tohoku.aspx",
    "Suspended after heavy rain in July 2024. Repairs are expected to finish in fiscal year 2028.","JR East replacement bus"],
  ["米坂線",jrEast,2022,"今泉","坂町","https://traininfo.jreast.co.jp/train_info/line.aspx?gid=4&lineid=yonesakaline",
    "Suspended after heavy rain in August 2022. The operator and local governments are still discussing restoration.","JR East replacement bus"],
  ["肥薩線","九州旅客鉄道（旧国鉄）",2020,"八代","人吉","https://www.jrkyushu.co.jp/railway/notice/index.html",
    "Suspended after heavy rain in July 2020. See the JR notice for local buses in the Sakamoto area of Yatsushiro.",null],
  ["肥薩線","九州旅客鉄道（旧国鉄）",2020,"人吉","吉松","https://www.jrkyushu.co.jp/railway/notice/index.html",
    "Suspended after heavy rain in July 2020. A reopening date has yet to be set.",null],
];

// Each record identifies the retired section separately from its operator’s remaining rails.
const extraCases = [
  ["根室線",jrHokkaido,2024,"富良野","新得","Extended Nishitappu route, North Liner and other connecting services","https://www.city.furano.hokkaido.jp/life/docs/542998.html","Current service source"],
  ["津軽線",jrEast,2022,"蟹田","三厩","JR replacement bus and reservation-only Wan-Taku shared taxis","https://traininfo.jreast.co.jp/train_info/line.aspx?gid=4&lineid=tsugaruline","Current service source","suspended"],
  ["いすみ線","いすみ鉄道",2024,"大原","上総中野","Isumi Railway replacement bus","https://isumirail.co.jp/blog/archives/11192","Current service source","suspended"],
  ["大井川本線","大井川鐵道",2022,"川根温泉笹間渡","千頭","Kawanehon Town bus (transfer at Ieyama or Kawane Onsen)","https://daitetsu.jp/ft_main","Current service source","suspended"],
  ["岩泉線",jrEast,2014,"茂市","岩泉","Higashi Nihon Kotsu replacement bus","env54"],
  ["石川線","北陸鉄道",2009,"鶴来","加賀一の宮","Kaga Hakusan Bus","env94"],
  ["高千穂線","高千穂鉄道",2008,"延岡","高千穂","Miyazaki Kotsu Nobeoka–Takachiho route (rail sections closed in 2007 and 2008)","https://www.miyakoh.co.jp/rosen/ticket/takachiho.html","Current service source",null,[2007,2008]],
  ["モンキーパークモノレール線",meitetsu,2008,"犬山遊園","動物園","Gifu Bus community service","env94"],
  ["三木線","三木鉄道",2008,"厄神","三木","Shinki Bus","env94"],
  ["島原鉄道線","島原鉄道",2008,"島原外港","加津佐","Shimatetsu Bus toward Shimabara and Kazusa","https://www.shimatetsu.co.jp/upload/user/BUS/20231001_bus_daiya_kaisetu.pdf","Current service source"],
  ["宮地岳線","西日本鉄道",2007,"西鉄新宮","津屋崎","Nishitetsu Bus Munakata","env94"],
  ["くりはら田園鉄道線","くりはら田園鉄道",2007,"石越","細倉マインパーク前","Kurihara City Bus","env94"],
  ["桃花台線","桃花台新交通",2006,"小牧","桃花台東","Aoi Kotsu Peach Bus","env95"],
  ["日立電鉄線","日立電鉄",2005,"常北太田","鮎川","Hitachi Dentetsu replacement bus","env95"],
  ["田神線",meitetsu,2005,"田神","競輪場前","Gifu Bus","env95"],
  ["美濃町線",meitetsu,2005,"徹明町","美濃","Gifu Bus","env95",null,null,[1999,2005]],
  ["岐阜市内線",meitetsu,2005,"岐阜駅前","忠節","Gifu Bus","env95"],
  ["揖斐線",meitetsu,2005,"忠節","黒野","Gifu Bus","env95"],
  ["三河線",meitetsu,2004,"猿投","西中金","Toyota City Sanage–Asuke Bus","env95"],
  ["三河線",meitetsu,2004,"碧南","吉良吉田","Friend Bus","https://www.city.hekinan.lg.jp/soshiki/keizai_kankyo/shoko/1_6/11943.html","Current service source"],
  ["可部線",jrWest,2003,"安芸亀山","三段峡","Hiroshima Electric Railway and Hiroshima Kotsu buses to Sandankyo","env95",null,null,[2003]],
  ["有田鉄道","有田鉄道",2003,"藤並","金屋口","Arida Railway Bus","env96",null,null,[2002]],
  ["永平寺線","京福電気鉄道",2002,"東古市","永平寺","Keifuku Bus","env96"],
  ["河東線","長野電鉄",2002,"信州中野","木島","Nagaden Bus and Shinshu Bus","env96",null,null,[2003]],
  ["竹鼻線",meitetsu,2001,"江吉良","大須","Hashima City community bus","env96"],
  ["八百津線",meitetsu,2001,"明智","八百津","Tono Railway YAO Bus","env96"],
  ["谷汲線",meitetsu,2001,"黒野","谷汲","Meihan Kintetsu Bus","env96"],
  ["揖斐線",meitetsu,2001,"黒野","本揖斐","Meihan Kintetsu Bus","env96"],
  ["大畑線","下北交通",2001,"下北","大畑","Shimokita Kotsu Bus","env96"],
  ["七尾線","のと鉄道",2001,"穴水","輪島","Noto Chuo Bus","env96"],
  ["北九州線","西日本鉄道",2000,"黒崎駅前","折尾","Nishitetsu Bus","env96"],
  ["黒石線","弘南鉄道",1998,"川部","黒石","Konan Bus","first"],
  ["名寄本線",jrHokkaido,1989,"名寄","遠軽","Okoppe, Yumo and Yubetsu routes (transfers required)","https://www.h-kitamibus.co.jp/news/1062/","Current service source"],
  ["標津線",jrHokkaido,1989,"標茶","根室標津","Shibetsu Line replacement buses (routes have changed over time)","https://www.nakashibetsu.jp/shisetsu_koutsu/bus_tiikikoukyou/jrshibetsusendaitaibasurosen_saihen/","Current service source"],
  ["小松島線","四国旅客鉄道（旧国鉄）",1985,"中田","小松島","Komatsushima municipal bus","first"],
  ["相生線",formerJNR,1985,"美幌","北見相生","Kitami Bus and Tsubetsu municipal bus","first"],
  ["渚滑線",formerJNR,1985,"渚滑","北見滝ノ上","Hokumon Bus","first"],
  ["万字線",formerJNR,1985,"志文","万字炭山","Hokkaido Chuo Bus","first",null,null,[1986]],
  ["倉吉線",formerJNR,1985,"倉吉","山守","Nihon Kotsu, Hinomaru Jidosha and the former Chutetsu Bus","first"],
  ["香月線",formerJNR,1985,"中間","香月","Nishitetsu Bus","first"],
  ["勝田線",formerJNR,1985,"吉塚","筑前勝田","Nishitetsu Bus","first"],
  ["添田線","九州旅客鉄道（旧国鉄）",1985,"香春","添田","Nishitetsu Bus","first"],
  ["室木線",formerJNR,1985,"遠賀川","室木","Nishitetsu Bus","first"],
  ["矢部線",formerJNR,1985,"羽犬塚","黒木","Horikawa Bus","first"],
  ["岩内線",formerJNR,1985,"小沢","岩内","Niseko Bus","first"],
  ["興浜北線",formerJNR,1985,"浜頓別","北見枝幸","Soya Bus","first"],
  ["興浜南線",formerJNR,1985,"興部","雄武","Hokumon Bus","first"],
  ["美幸線",formerJNR,1985,"美深","仁宇布","Meishi Bus","first"],
  ["日中線",formerJNR,1984,"喜多方","熱塩","Aizu Bus","first"],
  ["赤谷線",formerJNR,1984,"新発田","東赤谷","Niigata Kotsu Bus","first"],
  ["魚沼線",formerJNR,1984,"来迎寺","西小千谷","Echigo Kotsu Bus","first"],
  ["清水港線",formerJNR,1984,"清水","三保","Shizuoka Railway Bus","first"],
  ["高砂線",formerJNR,1984,"加古川","高砂","Shinki Bus","first"],
  ["宮原線",formerJNR,1984,"恵良","肥後小国","Oita Kotsu Bus","first"],
  ["妻線",formerJNR,1984,"佐土原","杉安","Miyazaki Kotsu Bus","first"],
  ["白糠線",formerJNR,1983,"白糠","北進","Shiranuka municipal bus","first"],
];

const originalCases = [
  ["留萌線",jrHokkaido,2026,"深川","石狩沼田"],
  ["留萌線",jrHokkaido,2023,"石狩沼田","留萌"],
  ["留萌線",jrHokkaido,2016,"留萌","増毛"],
  ["日高線",jrHokkaido,2021,"鵡川","様似"],
  ["気仙沼線",jrEast,2012,"柳津","気仙沼",[2020]],
  ["大船渡線",jrEast,2013,"気仙沼","盛",[2020]],
  ["日田彦山線","九州旅客鉄道（旧国鉄）",2023,"添田","夜明",[]],
  ["鹿島鉄道線","鹿島鉄道",2007,"石岡","鉾田"],
  ["屋代線","長野電鉄",2012,"屋代","須坂"],
  ["三江線",jrWest,2018,"三次","江津"],
  ["江差線",jrHokkaido,2014,"木古内","江差"],
  ["深名線",jrHokkaido,1995,"深川","名寄"],
  ["石勝線",jrHokkaido,2019,"新夕張","夕張"],
  ["美祢線",jrWest,2023,"厚狭","長門市",[],"suspended"],
  ["札沼線",jrHokkaido,2020,"北海道医療大学","新十津川"],
  ["ふるさと銀河線","北海道ちほく高原鉄道",2006,"池田","北見"],
  ["十和田観光電鉄線","十和田観光電鉄",2012,"三沢","十和田市"],
  ["能登線","のと鉄道",2005,"穴水","蛸島"],
  ["加悦鉄道","加悦鉄道",1985,"丹後山田","加悦"],
  ["信越線",jrEast,1997,"横川","軽井沢"],
];

function railwayDistance(point, target) {
  return Math.hypot(point[0] - target[0], point[1] - target[1]);
}

function nearestPoint(points, target) {
  return points.reduce((best, point, index) =>
    railwayDistance(point,target) < railwayDistance(points[best],target) ? index : best, 0);
}

function matchingStation(stations, name, year) {
  const named = stations.filter((point) => point[2] === name);
  return named.find((point) => point[3] <= year && (!point[4] || point[4] >= year)) ?? named.at(-1);
}

function caseGeometry(row, year, from, to, endYears, suspended, joinAdjacent) {
  const dated = row[3].filter((part) => endYears.includes(part[1]));
  const candidates = dated.length ? dated : row[3].filter((part) => part[0] <= year && (!part[1] || part[1] >= year));
  const fromStation = matchingStation(row[4],from,year);
  const toStation = matchingStation(row[4],to,year);
  const sections = candidates.length ? candidates : row[3];
  let chosen = sections;
  if (fromStation && toStation) {
    const ranked = sections.map((part) => {
      const points = part[2];
      const a = nearestPoint(points,fromStation), b = nearestPoint(points,toStation);
      return {part,a,b,score:railwayDistance(points[a],fromStation)+railwayDistance(points[b],toStation)};
    }).sort((a,b) => a.score-b.score);
    const best = ranked[0];
    if (best.a !== best.b && best.score < .035) {
      chosen = [[best.part[0],best.part[1],best.part[2].slice(Math.min(best.a,best.b),Math.max(best.a,best.b)+1)]];
    } else if (joinAdjacent) {
      const closest = (station) => [...ranked].sort((left,right) => {
        const distance = ({part}) => railwayDistance(part[2][nearestPoint(part[2],station)],station);
        return distance(left)-distance(right);
      })[0];
      const first = closest(fromStation), last = closest(toStation);
      const head = first.part[2], tail = last.part[2];
      if (first !== last && railwayDistance(head.at(-1),tail[0]) < .012) {
        chosen = [[first.part[0],first.part[1],head.slice(first.a)],
          [last.part[0],last.part[1],tail.slice(0,last.b+1)]];
      }
    }
  }
  const segments = chosen.map(([start,end,points]) => ({
    start,end:suspended ? 0 : endYears.includes(end) && end === year ? end : year,
    suspended:suspended ? year : null,points,
  }));
  const track = segments.flatMap((part) => part.points);
  const terminals = [fromStation ? fromStation.slice(0,3) : [...track[0],from],
    toStation ? toStation.slice(0,3) : [...track.at(-1),to]];
  const stations = row[4].filter((station) => track.some((point) => railwayDistance(point,station) < .012));
  return {segments,terminals,stations};
}

function loadReplacementCases(network) {
  const rows = new Map(network.map((row) => [row[1] + "|" + row[2],row]));
  const cases = [];
  function addCase(japaneseName, operator, year, from, to, endYears, state, options, metadata = {}) {
    const row = rows.get(japaneseName + "|" + operator);
    if (!row) return;
    const info = linkedTransport[japaneseName];
    const geometry = caseGeometry(row, year, from, to, endYears ?? [year], state === "suspended", metadata.joinAdjacent);
    const primary = cases.some((entry) => entry.baseId === row[0]);
    cases.push({
      id:"jp-" + row[0] + (primary ? "-" + year + "-" + from : ""),
      baseId:row[0], japaneseName, name:info?.name ?? japaneseName, operator,
      corridor:from + " — " + to, aliases:info?.aliases ?? "", year, status:state ?? "closed",
      ...geometry,
      timing:{"気仙沼線":"BRT began in 2012. The rail section was formally closed in 2020.",
        "大船渡線":"BRT began in 2013. The rail section was formally closed in 2020.",
        "高千穂線":"The rail line closed in stages in 2007 and 2008."}[japaneseName],
      options:options(geometry.terminals,row[4]),
      color:state === "suspended" ? "#92c9dd" : "#f0bd6e", source:"national",
      ...metadata,
    });
  }
  for (const [name,operator,year,from,to,ends,state] of originalCases) {
    addCase(name,operator,year,from,to,ends,state,(terminals) => {
      const options = linkedTransport[name].options;
      if (name === "留萌線") {
        if (year === 2026) return options.filter((option) => option.start === 2026);
        if (year === 2023) return options.filter((option) => option.start === 2023);
        return [{kind:"bus",name:"Engan Bus and other services from Rumoi to Mashike",start:2016,stops:"Rumoi ↔ Mashike",
          source:"https://www.env.go.jp/earth/ondanka/datsutanso_innovation/hyouka_report_2020_2.pdf#page=53",
          verification:"Replacement service when rail service ended",schematic:"endpoints",path:terminals}];
      }
      if (name === "鹿島鉄道線") return [{kind:"bus",name:"Former replacement bus via National Route 355",start:2007,end:2010,
        stops:"Ishioka and Omitama area",source:"https://www.env.go.jp/earth/ondanka/datsutanso_innovation/hyouka_report_2020_2.pdf#page=55",
        verification:"Replacement service when rail service ended",schematic:"endpoints",path:[options[0].path[0],options[0].path.at(-1)]},...options];
      return options;
    });
  }
  for (const [name,operator,year,from,to,bus,source,verification,state,ends] of extraCases) {
    addCase(name,operator,year,from,to,ends,state,(terminals) => [{
      kind:"bus",name:bus,start:year,stops:from + " ↔ " + to,
      source:historicBusSources[source] ?? source,
      verification:verification ?? "Replacement service when rail service ended",
      schematic:"endpoints",path:terminals,
    }]);
  }
  for (const [name,operator,year,from,to,statusSource,timing,bus,stoppedYear] of otherClosedCases) {
    addCase(name,operator,year,from,to,[year],"closed",(path) => bus ? [{
      kind:"bus",name:bus,start:year,stops:from + " ↔ " + to,source:statusSource,
      verification:"Official replacement transport source",schematic:"endpoints",path,
    }] : [],{statusSource,timing,stoppedYear,
      useHistoricAlignments:name !== "上町線"});
  }
  for (const [name,operator,year,from,to,statusSource,timing,bus,busTerminals] of serviceSuspensions) {
    addCase(name,operator,year,from,to,[],"suspended",(terminals,stations) => {
      if (!bus) return [];
      const path = busTerminals ? busTerminals.map((station) => matchingStation(stations,station,year)?.slice(0,3)) : terminals;
      return [{kind:"bus",name:bus,start:year,stops:path.map((point) => point[2]).join(" ↔ "),
        source:statusSource,verification:"Official service information",schematic:"endpoints",path}];
    },{statusSource,timing,joinAdjacent:name === "肥薩線" && from === "人吉"});
  }
  const hitachi = cases.find((entry) => entry.japaneseName === "日立電鉄線");
  hitachi.options[0].end = 2013;
  const hitachiSource = "https://www.city.hitachi.lg.jp/machizukuri_kankyo/shigaichiseibi/1002785/1002786.html";
  hitachi.options.push(
    {kind:"brt",name:"Hitachi BRT",start:2013,end:2018,stops:"Hitachi Fish Center ↔ Omika",
      source:"https://www.city.hitachi.lg.jp/machizukuri_kankyo/shigaichiseibi/1002785/1002787.html",verification:"Historical service",schematic:"schematic",
      path:[[140.619,36.469,"Hitachi Fish Center"],[140.619,36.503,"Omika area"]]},
    {kind:"brt",name:"Hitachi BRT",start:2018,stops:"Hitachi Fish Center ↔ Omika ↔ Hitachi-Taga (partial corridor coverage)",
      source:hitachiSource,verification:"Current service source",schematic:"schematic",
      path:[[140.619,36.469,"Hitachi Fish Center"],[140.619,36.503,"Omika area"],[140.632,36.552,"Hitachi-Taga"]]},
  );
  return cases.sort((a,b) => b.year-a.year || a.name.localeCompare(b.name,"ja"));
}
