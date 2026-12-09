"use strict";

const passengerMeasures = {
  dailyTotal:["passengers/day","Average daily boardings and alightings (S12)"],
  annualCombined:["trips/fiscal year","Annual boardings and alightings"],
  periodCombined:["trips","Boardings and alightings during the period"],
  historicalAnnualCombined:["trips/year","Annual boardings and alightings combined from the source table"],
  officialTotal:["passengers/day","Average daily boardings and alightings"],
  dailyBoard:["passengers/day","Average daily boardings"],
  annualBoardThousands:["thousand passengers/year","Annual boardings, in thousands as published"],
  weekdayBoard:["passengers/day","Boardings on surveyed weekdays"],
  averageBoard:["passengers/day","Average weekday survey boardings across multiple years"],
};

const rumoiPassengerSource = "https://www.jrhokkaido.co.jp/corporate/region/pdf/koumoku/03_2025.pdf#page=1";
const hidakaPassengerSource = "https://www.jrhokkaido.co.jp/corporate/region/pdf/5senku/5_04_data.pdf#page=3";
const sankoPassengerSource = "https://wwwtb.mlit.go.jp/chugoku/content/000042616.pdf#page=12";
const ishikawaPassengerSource = "https://www.city.hakusan.lg.jp/_res/projects/default_project/_page_/001/003/833/toukei_h220906.pdf#page=2";
const sapporoPassengerSource = "https://www.jrhokkaido.co.jp/corporate/region/pdf/past/03_2019.pdf#page=1";
const kashimaPassengerSource = "https://www.jf-cmca.jp/attach/kenkyu/shibu/H18/h_ibaragi4.pdf#page=12";

const peachPassengerSource = "https://newikis.com/ja/桃花台新交通桃花台線";
const peachPassengerStations = ["小牧","小牧原","東田中","上末","桃花台西","桃花台センター","桃花台東"];
// The station-level transcription of Komaki's yearbook starts in 1992.
const peachAnnualCounts = [
  [1992,770305,116833,69426,76480,218133,476233,200214],
  [1993,740318,115392,59656,82003,209995,449316,188750],
  [1994,728391,115702,67030,86481,193876,453145,180941],
  [1995,808564,128612,83266,91264,207198,503146,199330],
  [1996,839920,132342,88176,98372,209014,505242,223038],
  [1997,753058,132047,88080,97360,180372,466195,200836],
  [1998,732202,126053,82434,95156,176376,453407,193642],
  [1999,682390,105787,79309,91636,163310,420103,195291],
  [2000,650431,100875,80192,88960,150262,402885,177455],
  [2001,628964,102217,76277,83838,144490,392410,165112],
  [2002,626583,113500,84167,80906,148470,395195,175921],
  [2003,929371,129123,91192,102798,199410,588908,244402],
  [2004,1030771,137274,99103,115612,213737,641760,272215],
  [2005,1070224,147235,97264,116242,204699,663176,307914],
  [2006,549987,72384,47446,59782,94512,342798,171043],
];
const hekinanPassengerSource = "https://www.city.hekinan.lg.jp/material/files/group/58/bunkazaitenkaisetusho.pdf#page=31";
const hiroshimaPassengerSource = "https://www.city.hiroshima.lg.jp/shisei/toukei/1006109/1027848/1014931/1015902.html";
const kayaPassengerSource = "https://www.museum.kyoto-u.ac.jp/collection/museumF/members/shiroshita/engHistory1.html";

const ridershipStudies = [
  ...peachAnnualCounts.map(([year,...counts]) => ({
    line:"桃花台線",start:year,end:year,measure:year === 2006 ? "periodCombined" : "annualCombined",
    period:year === 2006 ? "FY 2006 · April–September service" : undefined,source:peachPassengerSource,
    sourceLabel:"Komaki statistical yearbook transcription",
    values:Object.fromEntries(peachPassengerStations.map((name,index) => [name,counts[index]])),
  })),
  {line:"三河線",start:1992,end:1992,period:"FY 1992 · Meitetsu centennial history",measure:"officialTotal",
    source:hekinanPassengerSource,values:{碧南:2883,玉津浦:83,棚尾:133,三河旭:148,中畑:170,三河平坂:281,三河楠:203,
      寺津:467,西一色:804,三河一色:714,松木島:548,吉良吉田:2988,三河御船:345,枝下:183,三河広瀬:515,西中金:678}},
  {line:"三河線",start:2003,end:2003,measure:"officialTotal",source:hekinanPassengerSource,
    values:{玉津浦:65,棚尾:57,三河旭:95}},
  {line:"加悦鉄道",start:1965,end:1965,calendar:true,measure:"historicalAnnualCombined",source:kayaPassengerSource,
    values:{丹後山田:227650+196260,加悦:72377+84195}},
  {line:"加悦鉄道",start:1978,end:1978,calendar:true,measure:"historicalAnnualCombined",source:kayaPassengerSource,
    values:{丹後山田:78007+75956,加悦:41785+42677}},
  {line:"可部線",start:2001,end:2001,measure:"dailyBoard",source:hiroshimaPassengerSource,
    values:{安芸亀山:21,毛木:29,安芸飯室:49,布:16,小河内:25}},
  {line:"可部線",start:2002,end:2002,measure:"dailyBoard",source:hiroshimaPassengerSource,
    values:{安芸亀山:19,毛木:24,安芸飯室:43,布:11,小河内:22}},
  {line:"留萌線", corridor:"深川 — 石狩沼田", period:"2021–2025", start:2021,end:2025,
    measure:"averageBoard",source:rumoiPassengerSource, values:{深川:700.6,北一已:2.6,秩父別:19.8,北秩父別:0.2,石狩沼田:45.2}},
  {line:"日高線",start:2014,end:2014,measure:"weekdayBoard",source:hidakaPassengerSource,values:{
    鵡川:130,汐見:4,富川:109,日高門別:55,豊郷:5,清畠:7,厚賀:40,大狩部:5,節婦:7,新冠:32,静内:219,東静内:19,
    春立:8,日高東別:3,日高三石:38,蓬栄:14,本桐:38,荻伏:37,絵笛:1,浦河:7,東町:64,日高幌別:2,鵜苫:2,西様似:1,様似:8}},
  {line:"札沼線",period:"2015–2019",start:2015,end:2019,measure:"averageBoard",source:sapporoPassengerSource,values:{
    北海道医療大学:2369.4,石狩金沢:2.6,本中小屋:7.2,中小屋:6,月ヶ岡:3.2,知来乙:4.8,石狩月形:58,
    豊ヶ岡:1.4,札比内:3.6,晩生内:3.2,札的:1,浦臼:9,鶴沼:0,於札内:0.4,南下徳富:0.2,下徳富:1,新十津川:12.2}},
  {line:"根室線",period:"2015–2019",start:2015,end:2019,measure:"averageBoard",
    source:"https://www.jrhokkaido.co.jp/corporate/region/pdf/past/03_2019.pdf#page=2",
    values:{富良野:500.4,布部:2.4,山部:31.6,下金山:3.4,金山:3.4,東鹿越:39.2,新得:225.5}},
  {line:"根室線",start:2015,end:2015,measure:"weekdayBoard",
    source:"https://www.jrhokkaido.co.jp/corporate/region/pdf/past/03_2019.pdf#page=2",values:{幾寅:59,落合:5}},
  {line:"島原鉄道線",start:2007,end:2007,period:"2007",measure:"officialTotal",
    source:"https://www.city.minamishimabara.lg.jp/kiji0038248/3_8248_33722_up_ega2pahz.pdf#page=21",
    values:{安徳:66,瀬野深江:26,深江:368,布津新田:31,布津:101,堂崎:70,蒲河:33,有家:286,西有家:473,龍石:53,
      北有馬:210,常光寺前:48,浦田観音:49,原城:145,有馬吉川:75,東大屋:21,口之津:90,白浜海水浴場前:404,加津佐:127}},
  {line:"三木線",start:2003,end:2003,measure:"annualBoardThousands",
    source:"https://www.city.miki.lg.jp/uploaded/attachment/9077.pdf#page=1",
    values:{三木:55,高木:5,別所:5,西這田:13,石野:6,下石野:11,宗佐:5,国包:6,厄神:68}},
  {line:"三木線",start:2007,end:2007,measure:"annualBoardThousands",
    source:"https://www.city.miki.lg.jp/uploaded/attachment/9077.pdf#page=1",
    values:{三木:70,高木:7,別所:7,西這田:7,石野:8,下石野:3,宗佐:7,国包:7,厄神:83}},
  {line:"能登線",start:2003,end:2003,measure:"dailyBoard",
    source:"https://toukei.pref.ishikawa.lg.jp/library/2003-data/15-all.pdf#page=65",
    values:{穴水:367,宇出津:337,九十九湾小木:101,松波:87,鵜飼:138,珠洲:201}},
  {line:"桃花台線",start:1992,end:1992,measure:"officialTotal",
    source:"https://newikis.com/ja/%E6%A1%83%E8%8A%B1%E5%8F%B0%E6%9D%B1%E9%A7%85",values:{桃花台東:549}},
  {line:"桃花台線",start:2006,end:2006,period:"FY 2006 · Closed October 1",measure:"officialTotal",
    source:"https://newikis.com/ja/%E6%A1%83%E8%8A%B1%E5%8F%B0%E6%9D%B1%E9%A7%85",values:{桃花台東:935}},
  {line:"三江線",start:2014,end:2014,measure:"dailyBoard",source:sankoPassengerSource,values:{
    江津:38,江津本町:0,千金:0,川平:6,川戸:38,田津:7,石見川越:9,鹿賀:3,因原:4,石見川本:23,木路原:1,竹:1,乙原:3,
    石見簗瀬:7,明塚:2,粕淵:23,浜原:8,沢谷:1,潮:0,石見松原:2,石見都賀:3,宇都井:0,伊賀和志:0,口羽:3,江平:0,
    作木口:9,香淀:8,式敷:8,信木:1,所木:1,船佐:4,長谷:0,粟屋:0,尾関山:6,三次:32}},
  {line:"石川線",start:2005,end:2005,measure:"officialTotal",source:ishikawaPassengerSource,values:{鶴来:771,中鶴来:86,加賀一の宮:79}},
  {line:"石川線",start:2008,end:2008,measure:"officialTotal",source:ishikawaPassengerSource,values:{鶴来:792,中鶴来:78,加賀一の宮:100}},
  {line:"石川線",start:2009,end:2009,period:"FY 2009 · Closed in November",measure:"officialTotal",source:ishikawaPassengerSource,values:{鶴来:803,中鶴来:50,加賀一の宮:67}},
  {line:"鹿島鉄道線",start:1999,end:1999,measure:"dailyBoard",source:kashimaPassengerSource,values:{石岡:1100}},
  {line:"鹿島鉄道線",start:2004,end:2004,measure:"dailyBoard",source:kashimaPassengerSource,values:{石岡:901}},
];

// Station articles transcribing municipal yearbooks, operator histories and railway reference books.
// Each measurement links to the station article and its cited originals.
const stationArticleCounts = [
  ["揖斐線",1992,"officialTotal",{忠節:2865,近ノ島:69,又丸:350,北方千歳町:366,美濃北方:2836,下方:129,相羽:98,旦ノ島:132,尻毛:809,北方東口:1148,政田:616,真桑:361,黒野:1217,中之元:214,本揖斐:786}],
  ["谷汲線",1992,"officialTotal",{黒野:1217,黒野北口:163,稲富:120,更地:54,北野畑:10,赤石:60,谷汲:391}],
  ["三河線",2003,"officialTotal",{猿投:3934,三河御船:134,枝下:121,三河広瀬:337,西中金:413}],
  ["三河線",2003,"dailyBoard",{三河平坂:95,三河楠:84,寺津:114,西一色:207,三河一色:167,松木島:130}],
  ["可部線",2002,"dailyBoard",{安野:39,水内:29,坪野:15,田之尻:9,津浪:13,香草:10,木坂:1,殿賀:10,上殿:17,筒賀:20,戸河内:24,三段峡:59,加計:137}],
  ["可部線",2003,"dailyBoard",{安芸亀山:19,毛木:19,安芸飯室:40,布:13,小河内:20,加計:140}],
  ["竹鼻線",1930,"annualCombined",{長間:46977,中区:10814,市之枝:25686,八神:10812,大須:61873}],
  ["竹鼻線",1930,"historicalAnnualCombined",{美濃石田:15546,正専寺前:15884,桑原:7435}],
  ["竹鼻線",1935,"historicalAnnualCombined",{美濃石田:8075,正専寺前:2135,桑原:4084}],
  ["竹鼻線",1979,"officialTotal",{沖:200}],
  ["竹鼻線",1992,"annualCombined",{長間:89000,中区:129000,市之枝:155000,八神:143000,大須:342000}],
  ["竹鼻線",2000,"annualCombined",{江吉良:83930}],
  ["竹鼻線",2001,"annualCombined",{江吉良:149768}],
  ["八百津線",1930,"historicalAnnualCombined",{兼山口:19859,城門:18174,兼山:38586,伊岐津志:4870,八百津:33868}],
  ["八百津線",1935,"historicalAnnualCombined",{城門:13478,伊岐津志:5610}],
  ["八百津線",1992,"officialTotal",{兼山口:111,兼山:338,八百津:1366}],
  ["標津線",1978,"dailyBoard",{泉川:37,光進:5,西春別:213,上春別:12,計根別:257,当幌:27,中標津:735,上武佐:32,川北:210,根室標津:297}],
  ["岩内線",1981,"officialTotal",{前田:203,岩内:392}],
  ["興浜南線",1978,"dailyBoard",{沢木:62,栄丘:13,雄武:182}],
  ["興浜北線",1936,"dailyBoard",{北見枝幸:51}],
  ["興浜北線",1978,"dailyBoard",{豊牛:22,斜内:42,目梨泊:25,問牧:15,北見枝幸:108}],
  ["興浜北線",1981,"dailyBoard",{豊牛:5,斜内:8}],
  ["興浜北線",1981,"officialTotal",{北見枝幸:100}],
  ["渚滑線",1978,"dailyBoard",{下渚滑:10}],
].map(([line,year,measure,values]) => ({
  line,start:year,end:year,measure,values,sourceLabel:"Station article and its cited sources",
}));

function stationArticleSource(name) {
  const article = name + "駅";
  return "https://ja.wikipedia.org/wiki/" + encodeURIComponent(article) + "#利用状況";
}

function passengerStationKey(name) {
  return name.normalize("NFKC").replace(/[ヶケヵ]/g,"ケ").replace(/[\s・]/g,"");
}

function passengerForStation(line,row) {
  const names = new Set([row.name,row.last?.[1],row.openingRecord?.[1]].filter(Boolean).map(passengerStationKey));
  const measurements = (importedPassengerCounts[line.id+"|"+row.id] ?? []).map(
    ([year,value,measure,source])=>({start:year,end:year,value,measure,source}));
  for (const study of [...ridershipStudies,...stationArticleCounts]) {
    if (study.line !== line.japaneseName || (study.corridor && study.corridor !== line.corridor)) continue;
    for (const [name,value] of Object.entries(study.values)) {
      if (names.has(passengerStationKey(name))) measurements.push({...study,value,source:study.source ?? stationArticleSource(name)});
    }
  }
  for (const [name,value,source] of eastJapanPassengerCounts[line.japaneseName] ?? []) {
    if (names.has(passengerStationKey(name))) measurements.push({start:2010,end:2010,value,measure:"dailyBoard",source});
  }
  return measurements.filter((measurement) => !row.opened || measurement.start >= row.opened);
}
