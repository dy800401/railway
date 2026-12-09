"use strict";

const sankoPlan = "https://www.pref.shimane.lg.jp/admin/region/access/bus/sankoumou.data/dainikisannkousennkeikaku.pdf#page=6";
const sankoTimetable = "https://www.city.miyoshi.hiroshima.jp/site/promotion/1376.html";
const hidakaTimetable = "https://www.jrhokkaido.co.jp/hidakasen/";
const urausuTimetable = "https://www.town.urausu.hokkaido.jp/kurashi/catetemp2_etc/access.html";
const hokumonTimetable = "https://www.hokumonbus.com/timetable";
const asaConnections = "https://asatetu.com/dmv/wp-content/uploads/2026/11/09f07d3f32be1a7f6872b7f161e8ad37.pdf#page=1";
const kyotoBusRoutes = "https://www2.city.kyoto.lg.jp/kotsu/busdia/keitou/keitou.htm";
const higashiyamaNanajo = [135.775,34.988,"Higashiyama Nanajo"];
const kashimaPlan = "https://www.city.namegata.ibaraki.jp/data/doc/1776420039_doc_364_0.pdf#page=20";

const miyoshi = [132.856,34.803,"Miyoshi"];
const gotsu = [132.223,35.013,"Gotsu"];
const kawamoto = [132.493,34.991,"Iwami-Kawamoto"];
const hamahara = [132.600,35.060,"Hamahara"];
const mukawa = [141.913,42.578,"Mukawa"];
const shizunai = [142.365,42.334,"Shizunai"];
const urausu = [141.819,43.430,"Urausu"];
const shinTotsukawa = [141.877,43.549,"Shin-Totsukawa"];
const takikawa = [141.901,43.555,"Takikawa"];
const furano = [142.391,43.347,"Furano"];
const ikutora = [142.574,43.165,"Ikutora area"];
const okoppe = [143.117,44.469,"Okoppe"];
const monbetsu = [143.354,44.354,"Monbetsu"];
const nakaYubetsu = [143.596,44.186,"Naka-Yubetsu"];
const tamatsukuri = [140.413,36.112,"Tamatsukuri"];

const publicTransportNetworks = {
  "三江線": {
    from:2018,
    summary:"Several local services cover different parts of the former railway corridor. The prefectural network map shows the wider area and transfer points.",
    source:sankoPlan,
    services:[
      {name:"Iwami Kotsu Gotsu–Kawamoto Line", start:2018, stops:"Gotsu area ↔ Iwami-Kawamoto", source:"https://www.city.gotsu.lg.jp/soshiki/3/4749.html", path:[gotsu,kawamoto]},
      {name:"Daiwa Kanko Kawamoto–Misato Line", start:2018, stops:"Iwami-Kawamoto ↔ Hamahara ↔ Ueno", source:sankoPlan, path:[kawamoto,hamahara]},
      {name:"Bihoku Kotsu Sakugi Line", start:2018, stops:"Green Road Daiwa ↔ Igawashi ↔ Sakugi ↔ Miyoshi", source:sankoTimetable, path:[[132.595,34.914,"Green Road Daiwa"],[132.636,34.895,"Igawashi"],[132.704,34.861,"Sakugi"],miyoshi]},
      {name:"Kawa-no-Eki–Miyoshi Line", start:2018, stops:"Kawa-no-Eki Tsunese ↔ Koyodo ↔ Miyoshi", source:sankoTimetable, path:[[132.704,34.861,"Sakugi"],[132.713,34.827,"Koyodo"],miyoshi]},
      {name:"Shikijiki–Miyoshi Line", start:2018, stops:"Shikijiki ↔ Awaya (some trips) ↔ Miyoshi", source:sankoTimetable, path:[[132.713,34.816,"Shikijiki"],miyoshi]},
      {name:"Gotsu municipal Gotsu–Kawahira Line", start:2018, stops:"Gotsu area ↔ Kawahira", source:sankoPlan, path:[gotsu,[132.284,34.997,"Kawahira"]]},
      {name:"Gotsu municipal Shikaga Line", start:2018, stops:"Kawado ↔ Shikaga", source:sankoPlan, path:[[132.333,34.960,"Kawado area"],[132.446,34.963,"Shikaga area"]]},
      {name:"Iwami Kotsu Kasubuchi Line", start:2026, stops:"Kasubuchi area. See the prefectural network map for branches.", source:sankoPlan, path:[]},
      {name:"Hasumi community transport", kind:"demand", start:2026, stops:"Reservation-based trips within the Hasumi service area.", source:sankoPlan, path:[]},
      {name:"Iinan municipal Tani–Akana–Tonbara Line", start:2026, stops:"Tani ↔ Akana ↔ Tonbara. See the prefectural network map for connections.", source:sankoPlan, path:[]},
    ],
  },
  "日高線": {
    from:2021,
    summary:"The published bus network connects the Mukawa–Samani corridor. Change between operators at Shizunai. Bus stops and train stations can be in different locations.",
    source:hidakaTimetable,
    services:[
      {name:"Donan Bus Tomakomai–Shizunai", start:2021, stops:"Tomakomai ↔ Mukawa ↔ Shizunai", source:hidakaTimetable, path:[[141.596,42.639,"Tomakomai"],mukawa,[142.070,42.485],[142.245,42.466],shizunai]},
      {name:"JR Hokkaido Bus Nissho Line", start:2021, stops:"Shizunai ↔ Urakawa ↔ Samani. Some trips continue beyond Samani.", source:hidakaTimetable, path:[shizunai,[142.508,42.257],[142.774,42.169,"Urakawa"],[142.945,42.128,"Samani"]]},
    ],
  },
  "名寄本線": {
    from:2026,
    summary:"Four bus services link the Nayoro–Engaru corridor, with transfers at Okoppe, Monbetsu, and Naka-Yubetsu. Check the individual timetables for connections.",
    source:hokumonTimetable,
    services:[
      {name:"Meishi Bus Okoppe Line", start:2026, stops:"Nayoro ↔ Shimokawa ↔ Nishi-Okoppe ↔ Okoppe", source:"https://www.meishibus.com/table", path:[[142.465,44.349,"Nayoro"],[142.639,44.301,"Shimokawa"],[142.946,44.330,"Nishi-Okoppe"],okoppe]},
      {name:"Hokumon Bus Okoppe service", start:2026, stops:"Okoppe ↔ Saruru ↔ Monbetsu", source:hokumonTimetable, path:[okoppe,[143.248,44.425,"Saruru"],monbetsu]},
      {name:"Hokumon Bus Naka-Yubetsu service", start:2026, stops:"Monbetsu ↔ Komukai ↔ Naka-Yubetsu", source:hokumonTimetable, path:[monbetsu,nakaYubetsu]},
      {name:"Hokkaido Kitami Bus Naka-Yubetsu–Engaru", start:2026, stops:"Naka-Yubetsu ↔ Engaru", source:hokumonTimetable, path:[nakaYubetsu,[143.521,44.060,"Engaru"]]},
    ],
  },
  "ふるさと銀河線": {
    from:2006,
    keepEarlier:true,
    summary:"Tokachi Bus and Hokkaido Kitami Bus connect Ikeda and Kitami through Rikubetsu. Use the two operators’ timetables for the transfer.",
    source:"https://shibare.or.jp/gingasen-bus/",
    services:[],
  },
  "根室線": {
    from:2024,
    summary:"Furano City identifies two replacement services. The North Liner connects Furano and Shintoku via Ikutora on the Karikachi route. The local bus serves part of the corridor.",
    source:"https://www.city.furano.hokkaido.jp/life/docs/542998.html",
    services:[
      {name:"North Liner via Karikachi Pass", start:2024, stops:"Furano ↔ Minamifurano roadside station (Ikutora) ↔ Shintoku. Advance reservation required.", source:"https://www.takubus.com/%E9%83%BD%E5%B8%82%E9%96%93%E9%AB%98%E9%80%9F%E3%83%90%E3%82%B9/%E3%83%8E%E3%83%BC%E3%82%B9%E3%83%A9%E3%82%A4%E3%83%8A%E3%83%BC/", path:[furano,ikutora,[142.833,43.082,"Shintoku"]]},
      {name:"Furano Bus Nishitappu Line extension", start:2024, stops:"Furano ↔ Nishitappu ↔ Minamifurano (Ikutora area)", source:"https://www.city.furano.hokkaido.jp/life/docs/542998.html", path:[furano,ikutora]},
    ],
  },
  "札沼線": {
    from:2020,
    keepEarlier:true,
    summary:"Change at Tsukigata and Urausu. The Urausu–Takikawa bus serves the Shin-Totsukawa area. These services link the corridor at town level.",
    source:urausuTimetable,
    services:[
      {name:"Hokkaido Chuo Bus Takikawa–Urausu Line", start:2020, end:2022, stops:"Urausu ↔ Shin-Totsukawa area ↔ Takikawa. Service ended in September 2022.", source:urausuTimetable, path:[urausu,shinTotsukawa,takikawa]},
      {name:"Urausu municipal Takikawa Line", start:2022, stops:"Urausu ↔ Shin-Totsukawa area ↔ Takikawa", source:urausuTimetable, path:[urausu,shinTotsukawa,takikawa]},
    ],
  },
  "鹿島鉄道線": {
    from:2010,
    keepEarlier:true,
    summary:"Kashitetsu Bus serves the Ishioka–Tamatsukuri side. The direct Tamatsukuri–Hokota bus ended in March 2026. The full corridor is not verified for 2026.",
    summaryFrom:2026,
    source:kashimaPlan,
    services:[
      {name:"Kashitetsu Bus toward Tamatsukuri", start:2026, stops:"Ishioka ↔ Ogawa ↔ Tamatsukuri (select trips)", source:"https://www.kantetsu.co.jp/bus/timetable/ishioka_hatori", path:[[140.279,36.191,"Ishioka"],[140.337,36.165,"Ogawa"],tamatsukuri]},
      {name:"Former Kashitetsu Bus toward Hokota", start:2025, end:2026, stops:"Tamatsukuri ↔ Hokota ↔ Shin-Hokota. This branch ended in March 2026.", source:kashimaPlan, path:[tamatsukuri,[140.508,36.153,"Hokota"],[140.516,36.164,"Shin-Hokota"]]},
    ],
  },
  "阿佐東線": {
    from:2026,
    summary:"Asa Coast Railway directs passengers to Tokushima Bus Nanbu while DMV service is suspended. Connect to Muroto-area buses at Umi-no-Eki Toyo.",
    source:asaConnections,
    services:[
      {name:"Tokushima Bus Nanbu coastal route", start:2026, stops:"Kaifu High School ↔ Umi-no-Eki Toyo", source:asaConnections,
        path:[[134.350,33.607,"Awa-Kainan area"],[134.295,33.543,"Umi-no-Eki Toyo area"]]},
    ],
  },
  "上町線": {
    from:2016,
    summary:"After the spur closed, Hankai diverted its trams through Sumiyoshi-Toriimae toward Abikomichi.",
    source:"https://www.nankai.co.jp/library/groupinfo/news/pdf/150828.pdf#page=2",
    services:[
      {name:"Hankai tram services via Sumiyoshi-Toriimae", kind:"rail", start:2016,
        stops:"Sumiyoshi ↔ Sumiyoshi-Toriimae ↔ Abikomichi", source:"https://www.nankai.co.jp/library/groupinfo/news/pdf/150828.pdf#page=2", path:[]},
    ],
  },
  "上野懸垂線": {
    from:2026,
    summary:"The zoo shuttle connects the East and West gardens. Priority is given to visitors with difficulty moving between the gardens.",
    source:"https://www.tokyo-zoo.net/ueno/visitor-info/shuttle/index.html",
    services:[
      {name:"Ueno Zoo electric shuttle", start:2026, stops:"East Garden ↔ West Garden, inside the zoo", source:"https://www.tokyo-zoo.net/ueno/visitor-info/shuttle/index.html", path:[]},
    ],
  },
  "ドリームランド線": {
    from:2026,
    summary:"Kanachu Bus connects Ofuna Station and the Dream Heights area near the former terminus.",
    source:"https://transfer-cloud.navitime.biz/kanachu/trips?external-arrival-busstop=13081&external-departure-busstop=13050",
    services:[
      {name:"Kanachu Bus route Funa 25", start:2026, stops:"Ofuna Station West Exit ↔ Dream Heights",
        source:"https://transfer-cloud.navitime.biz/kanachu/trips?external-arrival-busstop=13081&external-departure-busstop=13050",
        path:[[139.531,35.356,"Ofuna"],[139.495,35.386,"Dream Heights area"]]},
    ],
  },
  "南部縦貫鉄道": {
    from:2026,
    summary:"The regional bus links Noheji and Shichinohe. See the operator timetable for intermediate stops and operating days.",
    source:"https://www.toutetsu.co.jp/jikoku/towada-noheji-makado.html",
    services:[
      {name:"Towada Kanko Electric Railway regional bus", start:2026, stops:"Noheji ↔ Shichinohe ↔ Towada",
        source:"https://www.toutetsu.co.jp/jikoku/towada-noheji-makado.html",
        path:[[141.119,40.855,"Noheji"],[141.166,40.697,"Shichinohe area"]]},
    ],
  },
  "向ヶ丘遊園モノレール線": {
    from:2026,
    summary:"City bus route Mizo 06 serves the area of the former amusement park entrance.",
    source:"https://www.city.kawasaki.jp/820/cmsfiles/contents/0000175/175354/2025.4map.pdf#page=13",
    services:[
      {name:"Kawasaki City Bus route Mizo 06", start:2026, stops:"Mukogaoka-Yuen Station ↔ Fujiko F. Fujio Museum area",
        source:"https://www.city.kawasaki.jp/820/cmsfiles/contents/0000175/175354/2025.4map.pdf#page=13",
        path:[[139.565,35.616,"Mukogaoka-Yuen"],[139.573,35.610,"Former park entrance area"]]},
    ],
  },
  "東山線": {
    from:2026,
    summary:"Two Kyoto city bus routes cover the former tram corridor at area level. Change at Higashiyama Nanajo.",
    source:kyotoBusRoutes,
    services:[
      {name:"Kyoto City Bus 206", start:2026, stops:"Takano ↔ Gion ↔ Higashiyama Nanajo",
        source:kyotoBusRoutes,path:[[135.783,35.040,"Takano"],[135.779,35.004,"Gion"],higashiyamaNanajo]},
      {name:"Kyoto City Bus 208", start:2026, stops:"Higashiyama Nanajo ↔ Tofukuji",
        source:kyotoBusRoutes,path:[higashiyamaNanajo,[135.772,34.981,"Tofukuji area"]]},
    ],
  },
  "北丹線": {
    from:2026,
    summary:"Kyoto Tango Railway provides parallel travel between Fukuchiyama and the Oe area near the former Komori terminus.",
    source:"https://trains.willer.co.jp/wp-content/uploads/2026/03/785a69735c6be3a8269fe86476cb894c.pdf#page=1",
    services:[
      {name:"Kyoto Tango Railway Miyafuku Line", kind:"rail", start:2026, stops:"Fukuchiyama ↔ Oe",
        source:"https://trains.willer.co.jp/wp-content/uploads/2026/03/785a69735c6be3a8269fe86476cb894c.pdf#page=1",
        path:[[135.119,35.297,"Fukuchiyama"],[135.149,35.390,"Oe area"]]},
    ],
  },
  "肥薩線|八代 — 人吉": {
    from:2026,
    summary:"Yatsushiro publishes a scheduled shared taxi to the Sakamoto area. A through public transport replacement to Hitoyoshi is not verified here.",
    source:"https://www.city.yatsushiro.lg.jp/kiji00325801/3_25801_up_mb1757gt.pdf#page=15",
    services:[
      {name:"Sakamoto scheduled shared taxi", kind:"shared", start:2026, stops:"Yatsushiro City Hall ↔ Shinkaibashi ↔ Sakamoto branch office",
        source:"https://www.city.yatsushiro.lg.jp/kiji00325801/3_25801_up_mb1757gt.pdf#page=15",
        path:[[130.606,32.507,"Yatsushiro city center"],[130.658,32.435,"Sakamoto area"]]},
    ],
  },
  "京津線": {
    from:1997,
    summary:"The Tozai subway took over this corridor when the old street-running section closed.",
    source:"https://www2.city.kyoto.lg.jp/kotsu/tikadia/hyperdia/menu0133.htm",
    services:[
      {name:"Kyoto Municipal Subway Tozai Line", kind:"rail", start:1997, stops:"Sanjo Keihan ↔ Higashiyama ↔ Keage ↔ Misasagi", source:"https://www2.city.kyoto.lg.jp/kotsu/tikadia/hyperdia/menu0133.htm", path:[[135.773,35.009,"Sanjo Keihan"],[135.782,35.009,"Higashiyama"],[135.791,35.008,"Keage"],[135.804,34.995,"Misasagi"]]},
    ],
  },
  "江若鉄道": {
    from:1974,
    summary:"The JR Kosei Line serves the western shore of Lake Biwa. Its stations and southern route differ from those of the former railway.",
    source:"https://www.pref.shiga.lg.jp/ra00/709.html",
    services:[
      {name:"JR Kosei Line", kind:"rail", start:1974, stops:"Yamashina ↔ Otsukyo ↔ Katata ↔ Omi-Takashima ↔ Omi-Imazu", source:"https://www.pref.shiga.lg.jp/ra00/709.html", path:[[135.817,34.992,"Yamashina"],[135.857,35.025,"Otsukyo"],[135.916,35.121,"Katata"],[136.008,35.293,"Omi-Takashima"],[136.032,35.398,"Omi-Imazu"]]},
    ],
  },
};

function networkFor(line) {
  return publicTransportNetworks[line.japaneseName + "|" + line.corridor] ?? publicTransportNetworks[line.japaneseName];
}

function publicTransportOptions(line, year) {
  const network = networkFor(line);
  const original = line.options.filter((option) => option.start <= year && (!option.end || year < option.end));
  if (!network || year < network.from) return original;
  const services = network.services
    .filter((option) => option.start <= year && (!option.end || year < option.end))
    .map((option) => ({kind:"bus", schematic:"schematic", verification:"Published service", ...option}));
  return network.keepEarlier ? [...original,...services] : services;
}
