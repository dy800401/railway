"use strict";

const linkedTransport = {
  "留萌線": {
    name: "Rumoi Main Line",
    aliases: "留萌本線 Rumoi 深川 石狩沼田 留萌",
    options: [
      {kind:"bus", name:"Numata–Fukagawa route (Kitaso Liner)", start:2026, stops:"Fukagawa ↔ Chippubetsu ↔ Ishikari-Numata", source:"https://www.jrhokkaido.co.jp/CM/Info/press/pdf/20260311_KO_rumoisenbus.pdf#page=6", path:[[142.042,43.721,"Fukagawa"],[142.003,43.746],[141.968,43.767,"Chippubetsu"],[141.937,43.790],[141.934,43.810,"Ishikari-Numata"]]},
      {kind:"bus", name:"Fukagawa–Rumoi express bus", start:2023, stops:"Fukagawa ↔ Rumoi", source:"https://www.e-rumoi.jp/seisaku/page15_00348.html", path:[[142.042,43.721,"Fukagawa"],[142.018,43.705],[141.912,43.753],[141.849,43.786],[141.782,43.832],[141.725,43.885],[141.650,43.930],[141.646,43.942,"Rumoi"]]},
    ],
  },
  "日高線": {
    name:"Hidaka Main Line", aliases:"日高本線 日高線 Hidaka",
    options:[{kind:"bus", name:"Hidaka regional bus", start:2021, stops:"Tomakomai ↔ Mukawa ↔ Shizunai ↔ Urakawa ↔ Samani (some journeys require transfers)", source:"https://www.jrhokkaido.co.jp/hidakasen/", path:[[141.596,42.639,"Tomakomai"],[141.913,42.578,"Mukawa"],[142.070,42.485],[142.245,42.466],[142.365,42.334,"Shizunai"],[142.508,42.257],[142.774,42.169,"Urakawa"],[142.945,42.128,"Samani"]]}],
  },
  "気仙沼線": {
    name:"Kesennuma Line", aliases:"氣仙沼線 Kesennuma",
    options:[{kind:"brt", name:"JR Kesennuma Line BRT", start:2012, stops:"Yanaizu ↔ Shizugawa ↔ Motoyoshi ↔ Kesennuma", source:"https://www.jreast.co.jp/press/2023/morioka/20230424_mr01.pdf#page=2", path:[[141.30635,38.61183,"Yanaizu"],[141.395,38.640],[141.447,38.678,"Shizugawa"],[141.480,38.695],[141.488,38.720],[141.509,38.788,"Motoyoshi"],[141.569,38.833],[141.562,38.910,"Kesennuma"]]}],
  },
  "大船渡線": {
    aliases:"Ofunato 大船渡线",
    options:[{kind:"brt", name:"JR Ofunato Line BRT", start:2013, stops:"Kesennuma ↔ Rikuzen-Takata ↔ Sakari", source:"https://www.kesennuma.miyagi.jp/sec/s023/010/010/010/050/20171005203136.html", path:[[141.562,38.910,"Kesennuma"],[141.596,38.929],[141.629,38.956],[141.649,39.001],[141.630,39.014,"Rikuzen-Takata"],[141.673,39.013],[141.700,39.044],[141.721,39.084,"Sakari"]]}],
  },
  "日田彦山線": {
    aliases:"Hikoboshi 日田彦山线",
    options:[{kind:"brt",name:"JR Hita-Hikosan Line BRT (Hikoboshi Line)",start:2023,stops:"Soeda ↔ Chikuzen-Iwaya ↔ Daigyoji ↔ Hoshuyama ↔ Hita",source:"https://www.jrkyushu.co.jp/train/hikoboshiline/?v=1",path:[[130.854,33.569,"Soeda"],[130.872,33.555],[130.956,33.526,"Chikuzen-Iwaya"],[130.960,33.485,"Daigyoji"],[130.967,33.467,"Hoshuyama"],[130.932,33.347],[130.986,33.316,"Hita"]]}],
  },
  "鹿島鉄道線": {
    name:"Kashima Railway Line", aliases:"鹿島鉄道 鹿島鐵道 Kashima 石岡 小川",
    options:[
      {kind:"bus",name:"Kashitetsu Bus",start:2010,stops:"Ishioka Station ↔ Shikamura ↔ Ogawa Station (main section)",source:"https://www.city.ishioka.lg.jp/page/page000728.html",path:[[140.279,36.191,"Ishioka Station"],[140.290,36.180],[140.301,36.172,"Shikamura"],[140.337,36.165,"Ogawa Station"]]},
    ],
  },
  "屋代線": {
    name:"Yashiro Line", aliases:"長野電鉄 Yashiro",
    options:[{kind:"bus",name:"Nagaden Bus Yashiro–Suzaka route",start:2012,stops:"Yashiro ↔ Matsushiro ↔ Wakaho ↔ Suzaka",source:"https://www.nagadenbus.co.jp/local/suzakayashiro/",path:[[138.126,36.530,"Yashiro"],[138.172,36.543],[138.198,36.546],[138.196,36.564,"Matsushiro"],[138.239,36.584],[138.274,36.607,"Wakaho"],[138.305,36.650,"Suzaka"]]}],
  },
  "三江線": {
    aliases:"三江线 Sankō 江津 三次",
    options:[{kind:"bus",name:"Sanko Line replacement bus (Sakugi route)",start:2018,stops:"Daiwa ↔ Igawashi ↔ Sakugi ↔ Miyoshi Station (partial coverage, published by Miyoshi City)",source:"https://www.city.miyoshi.hiroshima.jp/site/promotion/1376.html",path:[[132.595,34.914,"Daiwa"],[132.636,34.895,"Igawashi"],[132.704,34.861,"Sakugi"],[132.752,34.836],[132.755,34.802,"Miyoshi Station"]]}],
  },
  "江差線": {
    name:"Esashi Line", aliases:"Esashi 木古内",
    options:[{kind:"bus",name:"Hakodate Bus Esashi–Kikonai route",start:2014,stops:"Kikonai ↔ Kaminokuni ↔ Esashi",source:"https://esashi.town/access/info/esashi-kikonai/",path:[[140.434,41.678,"Kikonai"],[140.293,41.712],[140.144,41.744],[140.121,41.804,"Kaminokuni"],[140.129,41.866,"Esashi"]]}],
  },
  "深名線": {
    name:"Shinmei Line", aliases:"Shinmei 名寄",
    options:[{kind:"bus",name:"JR Hokkaido Bus Shinmei route",start:1995,stops:"Fukagawa ↔ Horokanai ↔ Shumarinai ↔ Nayoro (separate services)",source:"https://www.mlit.go.jp/tetudo/content/001464074.pdf#page=6",path:[[142.042,43.721,"Fukagawa"],[142.193,43.998],[142.153,44.009,"Horokanai"],[142.154,44.310,"Shumarinai"],[142.303,44.369],[142.467,44.357,"Nayoro"]]}],
  },
  "石勝線": {
    name:"Sekisho Line", aliases:"石勝線 夕張支線 新夕張 Sekishō",
    options:[{kind:"bus",name:"Yutetsu Bus (Yubari Branch replacement)",start:2019,stops:"Shin-Yubari ↔ Momijiyama ↔ Shimizusawa ↔ Yubari",source:"https://www.mlit.go.jp/tetudo/content/001464074.pdf#page=6",path:[[142.036,42.937,"Shin-Yubari"],[142.048,42.954],[141.984,42.998,"Shimizusawa"],[141.978,43.052,"Yubari"]]}],
  },
  "美祢線": {
    aliases:"美祢线 Mine 厚狭 長門市",
    options:[{kind:"bus",name:"JR Mine Line replacement bus",start:2023,stops:"Asa ↔ Mine ↔ Nagatoshi (temporary replacement service)",source:"https://www.jrminesen.com/timetable.html",path:[[131.160,34.057,"Asa"],[131.162,34.113],[131.207,34.169,"Mine"],[131.196,34.250],[131.182,34.309],[131.183,34.376,"Nagatoshi"]]}],
  },
  "札沼線": {
    aliases:"札沼线 学園都市線 当別 月形 浦臼",
    options:[
      {kind:"bus",name:"Tsukigata–Tobetsu route (Toberu)",start:2020,stops:"Tobetsu Station South Exit ↔ Tsukigata Station",source:"https://www.town.tobetsu.hokkaido.jp/soshiki/kikaku/24394.html",path:[[141.513,43.217,"Tobetsu"],[141.553,43.245],[141.601,43.292],[141.643,43.331,"Tsukigata"]]},
      {kind:"bus",name:"Tsukigata–Urausu route",start:2020,stops:"Tsukigata Station ↔ Urausu Station (transfer at Tsukigata)",source:"https://www.town.tsukigata.hokkaido.jp/site/tsukigatachounokoukyoukoutsuu/1168.html",path:[[141.643,43.331,"Tsukigata"],[141.682,43.363],[141.723,43.400],[141.819,43.430,"Urausu"]]},
    ],
  },
  "ふるさと銀河線": {
    name:"Furusato Ginga Line", aliases:"故鄉銀河線 池北線 陸別 北見",
    options:[
      {kind:"bus",name:"Tokachi Bus Ginga Line replacement service",start:2006,stops:"Ikeda ↔ Honbetsu ↔ Ashoro ↔ Rikubetsu",source:"https://www.town.honbetsu.hokkaido.jp/web/life/details/post_12.html",path:[[143.456,42.924,"Ikeda"],[143.535,43.126,"Honbetsu"],[143.549,43.245,"Ashoro"],[143.623,43.373],[143.742,43.467,"Rikubetsu"]]},
      {kind:"bus",name:"Hokkaido Kitami Bus Rikubetsu route",start:2006,stops:"Rikubetsu ↔ Oketo ↔ Kunneppu ↔ Kitami",source:"https://shibare.or.jp/gingasen-bus/",path:[[143.742,43.467,"Rikubetsu"],[143.731,43.567],[143.593,43.677,"Oketo"],[143.734,43.724,"Kunneppu"],[143.898,43.804,"Kitami"]]},
    ],
  },
  "十和田観光電鉄線": {
    name:"Towada Kanko Electric Railway Line", aliases:"十和田観光電鉄 三沢",
    options:[{kind:"bus",name:"Towada–Misawa rail replacement bus",start:2012,stops:"Misawa ↔ Towadashi",source:"https://www.toutetsu.co.jp/jikoku/towada-misawa.htm",path:[[141.353,40.669,"Misawa"],[141.307,40.656],[141.263,40.640],[141.210,40.615,"Towadashi"]]}],
  },
  "能登線": {
    operator:"のと鉄道", name:"Noto Line", aliases:"能登鉄道 穴水 蛸島 珠洲",
    options:[{kind:"bus",name:"Oku-Noto connecting bus",start:2005,stops:"Anamizu ↔ Ushitsu, Noto ↔ Suzu (partial coverage)",source:"https://www.city.suzu.lg.jp/site/suzuware-museum/1269.html",path:[[136.903,37.231,"Anamizu"],[137.052,37.270],[137.149,37.277,"Ushitsu"],[137.197,37.338],[137.269,37.385,"Suzu"]]}],
  },
  "加悦鉄道": {
    name:"Kaya Railway", aliases:"加悦鐵道 Kaya 与謝野",
    options:[{kind:"bus",name:"Tankai Bus Yosa route",start:2026,stops:"Yosano Station ↔ Chirimen Kaido ↔ Kaya area (see current timetable)",source:"https://www.city.miyazu.kyoto.jp/site/publictransport/6887.html",path:[[135.119,35.551,"Yosano Station"],[135.105,35.538],[135.097,35.516,"Kaya"]]}],
  },
  "信越線": {
    name:"Shinetsu Main Line", aliases:"信越本線 横川 軽井沢 碓氷 Shinetsu",
    options:[
      {kind:"bus",name:"JR Bus Kanto Usui route",start:1997,stops:"Yokokawa ↔ Karuizawa",source:"https://www.jrbuskanto.co.jp/wp-content/uploads/%E6%A8%AA%E8%BB%BD%E7%B7%9A%E6%99%82%E5%88%BB%E8%A1%A8.pdf#page=1",path:[[138.737,36.337,"Yokokawa"],[138.719,36.326],[138.674,36.298],[138.634,36.305],[138.632,36.342,"Karuizawa"]]},
    ],
  },
};

const transitColor = "#62e0e4";
