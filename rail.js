"use strict";

const $ = (id) => document.getElementById(id);
const nationalSource = ["MLIT · Railway time-series data N05-24","https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N05-2024.html"];
const japanLines = loadReplacementCases(nationalNetwork);
const byId = new Map(japanLines.map((line) => [line.id,line]));
const englishLine = (line) => englishRouteNames[line.japaneseName];
const englishCorridor = (line) => line.corridor.split(" — ").map((name) => englishStation(name,line)).join(" — ");
const englishStops = (stops,line) => stops.split(" ↔ ").map((name) => englishStation(name,line)).join(" ↔ ");
const isRoutePage = document.body.classList.contains("route-page");
const selectedView = new URLSearchParams(window.location.search);
const latest = Number($("map-year").textContent);
const firstYear = Math.min(...japanLines.map((line) => line.stoppedYear ?? line.year));
const state = {year:latest, selected:null, focusBounds:null, query:"", filter:"all", area:"japan", timer:null};
const savedKey = "kyoto-rail-atlas-footprints-v1";
const marks = {want:"Want to ride or visit", rode:"Ridden", visited:"Visited"};
let saved = {};
let otherFootprints = {};
try {
  const data = JSON.parse(localStorage.getItem(savedKey) || "{}");
  const entries = Object.entries(data || {}).filter(([,mark]) => Object.hasOwn(marks,mark));
  saved = Object.fromEntries(entries.filter(([id]) => byId.has(id)));
  otherFootprints = Object.fromEntries(entries.filter(([id]) => !byId.has(id)));
} catch {}

function saveFootprints() {
  try {
    localStorage.setItem(savedKey, JSON.stringify({...otherFootprints,...saved}));
    document.querySelector(".storage-note").textContent = "Your rail log is stored in this browser.";
  } catch {
    document.querySelector(".storage-note").textContent = "This browser could not save your rail log. It is available for this session.";
  }
  $("saved-count").textContent = Object.keys(saved).length;
}

const translations = Object.fromEntries(Array.from(
  "鐵铁鉄铁嵐岚鴨鸭馬马会会會会倉仓國国豊丰宮宫澤泽烏乌東东線线舊旧電电園园壽寿關关學学寶宝覺觉龜龟亀龟條条廣广広广貴贵塩盐鹽盐鳥鸟藥药鶴鹤蔵藏陰阴陸陆櫻樱桜樱幹干島岛気气氣气澤泽札札潟潟嶋岛須须輕轻軽轻横横鐵铁劍剑劔剑實实濱滨浜滨驗验暫暂廣广惠惠恵惠驛驿駅站縣县横横館馆濟济",
).reduce((pairs, letter, index) => {
  if (index % 2) pairs.at(-1).push(letter);
  else pairs.push([letter]);
  return pairs;
}, []));
function normalize(value) {
  return Array.from(value.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase()).map((letter) => translations[letter] ?? letter).join("").replace(/[\s・·-]/g, "");
}

for (const line of japanLines) {
  line.searchable = normalize([line.name,line.japaneseName,line.operator,line.corridor,line.aliases,
    englishLine(line),englishCorridor(line),englishOperatorNames[line.operator],
    ...line.options.map((option) => option.name),
    ...line.stations.flatMap((point) => [point[2],englishStation(point[2],line)]),
    ...compileStationHistory(line).rows.flatMap((row) => [row.name,englishStation(row.name,line)])].join(" "));
}

const statusLabels = {closed:"Closed",suspended:"Suspended"};
const statusColors = {closed:"#f0bd6e",suspended:"#92c9dd"};
function statusAt(line) {
  return state.year < line.year ? "suspended" : line.status;
}
function statusLabel(line) {
  return statusLabels[statusAt(line)];
}
const yearText = $("year");
const canvas = $("map");
const context = canvas.getContext("2d");
const mapCamera = {zoom:1,dx:0,dy:0,width:0,height:0,visible:[]};
const nationalFrame = [122.3,146.6,23.6,46.4];
const kyotoFrame = [134.12,137.43,33.82,36.18];
const atlasFrame = () => state.focusBounds ?? (state.area === "kyoto" ? kyotoFrame : nationalFrame);
const kyotoNearby = new Set(japanLines.filter((line) => line.segments.some(({points}) =>
  points.some(([lon,lat]) => Math.hypot((lon-135.758)*91.1,(lat-34.985)*111.2) <= 120))).map((line) => line.id));
let streetMap = null;

function streetMapBounds([west,east,south,north]) {
  return [[south,west],[north,east]];
}

function centerStreetMap() {
  if (!streetMap) return;
  streetMap.fitBounds(streetMapBounds(atlasFrame()),{
    paddingTopLeft:isRoutePage ? [26,38] : [18,18],
    paddingBottomRight:isRoutePage ? [45,48] : [18,18],
    maxZoom:isRoutePage ? 16 : 7,
    animate:false,
  });
}

function initializeStreetMap() {
  if (!window.L) return;
  const attribution = '<a href="https://maps.gsi.go.jp/" target="_blank" rel="noopener">GSI Maps</a>';
  const tileBase = "https://cyberjapandata.gsi.go.jp/xyz/";
  const map = L.map("street-map",{
    zoomControl:false,scrollWheelZoom:false,zoomAnimation:false, minZoom:4,maxZoom:18,
    maxBounds:[[16,113],[53,153]],
  });
  const english = L.tileLayer(tileBase+"english/{z}/{x}/{y}.png",{
    minNativeZoom:5,maxNativeZoom:11,noWrap:true,
    attribution:attribution+' · <a href="#map-credits">Map credits</a>',
  });
  const standard = L.tileLayer(tileBase+"std/{z}/{x}/{y}.png",{maxNativeZoom:18,noWrap:true,attribution});
  L.control.layers({"English map":english,"Detailed map (Japanese labels)":standard},null,{position:"topright"}).addTo(map);
  const base = isRoutePage ? standard : english;
  map.fitBounds(streetMapBounds(atlasFrame()),{padding:[24,24],maxZoom:isRoutePage ? 16 : 7});
  const activateMap = () => {
    if (streetMap) return;
    streetMap = map;
    $("map-body").classList.add("street-map-ready");
    map.on("move",drawMap);
    if (!isRoutePage) {
      map.on("click",(event) => pickRoute(event.containerPoint.x,event.containerPoint.y,12));
      map.on("mousemove",(event) => {
        map.getContainer().style.cursor = routeAt(event.containerPoint.x,event.containerPoint.y,10) ? "pointer" : "";
      });
    }
    centerStreetMap();
    drawMap();
  };
  english.once("tileload",activateMap);
  standard.once("tileload",activateMap);
  base.addTo(map);
}

function getMatches() {
  const query = normalize(state.query);
  return japanLines.filter((line) => {
    if (!isStoppedAt(line,state.year) || !line.searchable.includes(query) ||
      (state.area === "kyoto" && !kyotoNearby.has(line.id))) return false;
    switch (state.filter) {
      case "all": return true;
      case "suspended": case "closed": return statusAt(line) === state.filter;
      case "transit": return alternativesFor(line).length > 0;
      case "unverified": return !alternativesFor(line).length;
      case "passenger": return passengerRows(line).some((entry) => entry.measurements.length);
      default: return false;
    }
  });
}

function isStoppedAt(line,year) {
  return (line.stoppedYear ?? line.year) <= year;
}

function alternativesFor(line) {
  return publicTransportOptions(line,state.year);
}

function railwayPaths(line) {
  return isRoutePage ? railAlignments[line.id] : line.segments.map((segment) => segment.points);
}

function mappedPublicTransport(line) {
  const alignments = transitAlignments[line.id];
  const historical = (archiveTransitAlignments[line.id] ?? []).filter((alignment) => alignment.from <= state.year);
  if (!alignments) return historical;
  const documentedServices = new Set(alternativesFor(line).map((option) => option.name));
  const byService = new Map();
  for (const alignment of alignments) {
    if (alignment.from > state.year) continue;
    if (alignment.through < state.year && !documentedServices.has(alignment.service)) continue;
    const existing = byService.get(alignment.service);
    if (!existing || alignment.from >= existing.from) byService.set(alignment.service,alignment);
  }
  return byService.size ? [...byService.values()] : historical;
}

function fitLine(line) {
  const mapped = mappedPublicTransport(line);
  const paths = [...railwayPaths(line),...mapped.filter((alignment) => !alignment.archive).flatMap((alignment) => alignment.paths)];
  let west=Infinity,east=-Infinity,south=Infinity,north=-Infinity;
  for (const path of paths) {
    for (const [x,y] of path) {
      west=Math.min(west,x); east=Math.max(east,x); south=Math.min(south,y); north=Math.max(north,y);
    }
  }
  const nearby = [west-.025,east+.025,south-.025,north+.025];
  for (const alignment of mapped.filter((entry) => entry.archive)) {
    for (const path of alignment.paths) {
      for (const [x,y] of path) {
        if (x < nearby[0] || x > nearby[1] || y < nearby[2] || y > nearby[3]) continue;
        west=Math.min(west,x); east=Math.max(east,x); south=Math.min(south,y); north=Math.max(north,y);
      }
    }
  }
  state.focusBounds = [west-.0009,east+.0009,south-.0009,north+.0009];
  centerStreetMap();
}

function overviewUrl() {
  const url = new URL("./",window.location.href);
  if (state.year !== latest) url.searchParams.set("year",state.year);
  if (state.area !== "japan") url.searchParams.set("area",state.area);
  if (state.filter !== "all") url.searchParams.set("filter",state.filter);
  if (state.query) url.searchParams.set("q",state.query);
  return url;
}

function routeUrl(line) {
  const url = overviewUrl();
  url.pathname += "route.html";
  url.searchParams.set("section",line.id);
  return url;
}

function updateYear(value) {
  const line = byId.get(state.selected);
  const minimum = line ? line.stoppedYear ?? line.year : firstYear;
  state.year = Math.max(minimum,Math.min(latest,value));
  $("map-year").value = String(state.year);
  if (isRoutePage) {
    $("route-year").value = state.year;
    $("back-to-atlas").href = overviewUrl();
    document.querySelector(".brand").href = overviewUrl();
    fitLine(line);
  } else {
    $("year-slider").value = state.year;
    yearText.value = state.year;
    document.querySelectorAll("[data-year]").forEach((button) => {
      button.setAttribute("aria-current",String(Number(button.dataset.year) === state.year));
    });
    renderRoutes();
  }
  renderDetail();
  drawMap();
}

function resetOverview() {
  Object.assign(mapCamera,{zoom:1,dx:0,dy:0});
  centerStreetMap();
  updateYear(state.year);
}

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);

function renderRoutes() {
  const matches = getMatches();
  $("rail-count").textContent = matches.length + (matches.length === 1 ? " section" : " sections");
  const rows = matches.map((line) => {
    const link = document.createElement("a");
    const status = statusAt(line);
    link.href = routeUrl(line);
    link.className = "route";
    link.style.setProperty("--route", statusColors[status]);
    link.innerHTML = '<span class="swatch" aria-hidden="true"></span><span><strong>' +
      escapeHTML(englishLine(line)) + '</strong><small>' + escapeHTML(englishCorridor(line)) + ' · ' +
      (status === "suspended" ? line.stoppedYear ?? line.year : line.year) + '</small></span><span class="status ' +
      status + '">' + statusLabel(line) + '</span>';
    return link;
  });
  if (!rows.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No matching routes.";
    rows.push(empty);
  }
  $("routes").replaceChildren(...rows);
}

function renderDetail() {
  const line = byId.get(state.selected);
  if (!isRoutePage) {
    const samples = [japanLines.find((entry) => entry.japaneseName === "留萌線"),
      ...japanLines.filter((entry) => ["鹿島鉄道線","日立電鉄線","日田彦山線"].includes(entry.japaneseName))];
    $("detail").innerHTML = '<div class="route-help"><h2>Explore rail sections</h2><p>Select a route on the map or from the list to open its local map, station history, and replacement transport.</p>' +
      '<div class="filters">' + samples.map((entry) =>
        '<a class="action" href="' + escapeHTML(routeUrl(entry).href) + '">' + escapeHTML(englishLine(entry)) + '</a>').join("") + '</div></div>';
    return;
  }
  if (!line) return;
  renderStationTable(line);
  const mapped = mappedPublicTransport(line);
  $("map-subtitle").textContent = englishCorridor(line);
  $("route-map-key").style.backgroundColor = statusColors[statusAt(line)];
  $("route-map-status").textContent = statusLabel(line) + " railway";
  const sourceYears = [...new Set(mapped.filter((alignment) => alignment.archive || alignment.through < state.year)
    .map((alignment) => alignment.through))].sort((a,b) => a-b);
  const mapNote = mapped.length
    ? "Public transport and the former railway are shown together."
    : "No sourced public transport alignment for this year.";
  $("alignment-note").textContent = mapNote +
    (mapped.some((alignment) => alignment.partial) ? " Only the sourced portion is shown." : "") +
    (sourceYears.length ? " Historical route geometry: " + sourceYears.join(", ") + "." : "");
  $("map-transport-control").hidden = !mapped.length;
  const shownOptions = alternativesFor(line);
  const [sourceLabel,sourceUrl] = nationalSource;
  const network = networkFor(line);
  const networkSummary = network && state.year >= (network.summaryFrom ?? network.from)
    ? '<p class="network-summary">' + escapeHTML(network.summary) + '<br><a href="' + network.source +
      '" target="_blank" rel="noopener noreferrer">Network map or service information</a></p>'
    : "";
  const geometryList = mapped.length ? '<p class="alignment-label"><strong>On the map</strong></p><ul class="alignment-sources">' + mapped.map((alignment) =>
    '<li><strong>' + escapeHTML(alignment.name) + '</strong><small>' + escapeHTML(alignment.credit) +
    '</small><a href="' + escapeHTML(alignment.source) + '" target="_blank" rel="noopener noreferrer">Mapped alignment source</a></li>'
  ).join("") + '</ul>' : "";
  const transport = (shownOptions.length ? networkSummary + '<ul>' + shownOptions.map((option) => {
    const alignment = mapped.find((entry) => !entry.archive && entry.service === option.name);
    const mapNote = alignment
      ? (alignment.partial ? "Mapped segment" : "Alignment on map") +
        (alignment.through < state.year ? " · " + alignment.through + " source geometry" : "")
      : option.kind === "demand" ? "Service area in source" : "No sourced alignment on map";
    return '<li><strong>' + escapeHTML(option.name) + '</strong><p>' + escapeHTML(englishStops(option.stops,line)) +
      '</p><small>' + (option.verification ?? "Replacement transport information") + ' · ' + mapNote +
      '</small><a href="' + option.source + '" target="_blank" rel="noopener noreferrer">View source</a></li>';
  }).join("") + '</ul>' :
    '<p>No documented replacement public transport in the atlas for this year.</p>') + geometryList;
  const milestone = serviceMilestones[line.japaneseName+"|"+line.corridor] ?? serviceMilestones[line.japaneseName];
  const serviceStatusSource = milestone?.source ?? line.statusSource ?? shownOptions[0]?.source ?? sourceUrl;
  const changed = milestone?.date ?? (line.stoppedYear && state.year < line.year ? line.stoppedYear : line.year);
  const progress = '<details class="disclosure"><summary>Service history</summary><div class="disclosure-body">' +
    '<p><strong>' + statusLabel(line) + ' · ' + changed + '</strong></p>' +
    (milestone?.next ? '<p>' + escapeHTML(milestone.next) + '</p>' : '') +
    (line.timing && !milestone?.next ? '<p>' + escapeHTML(line.timing) + '</p>' : '') +
    (milestone || line.status === "suspended" ? '<p class="muted">Status reference from December 2026.</p>' : '') +
    '<a href="' + serviceStatusSource + '" target="_blank" rel="noopener noreferrer">Service status source</a></div></details>';
  $("detail").innerHTML =
    '<div class="detail-head"><h2>Route information</h2><button class="action" id="toggle-save" type="button" aria-pressed="' +
    Boolean(saved[line.id]) + '">' + (saved[line.id] ? "◆ Saved" : "◇ Save") + '</button></div>' +
    '<p><span class="status ' + statusAt(line) + '">' + statusLabel(line) + '</span> ' + escapeHTML(englishCorridor(line)) + '</p>' +
    '<p>' + (state.year < line.year ? line.stoppedYear : line.year) + ' · ' + escapeHTML(englishOperatorNames[line.operator]) + '</p>' +
    '<a class="action station-action" href="#station-title">View stations and ridership</a>' +
    '<div class="route-disclosures">' + progress +
    '<details class="disclosure"' + ($("detail").querySelector(".transport")?.closest("details")?.open === false ? '' : ' open') + '><summary>Replacement public transport' + (networkSummary ? ' · ' + shownOptions.length + ' services' : '') + '</summary><div class="transport disclosure-body">' +
    transport + '</div></details></div>' +
    '<p><a href="' + sourceUrl + '" target="_blank" rel="noopener noreferrer">' + sourceLabel + '</a></p>';
}

const passengerFormatter = new Intl.NumberFormat("en-US",{maximumFractionDigits:2});

function measurementHTML(measurement) {
  const [unit,label] = passengerMeasures[measurement.measure];
  const period = measurement.period ?? ((measurement.calendar ? "" : "FY ") + measurement.start);
  return '<strong class="passenger-value">' + passengerFormatter.format(measurement.value) + ' <span>' +
    unit + '</span></strong><small>' + period + ' · ' + label + '</small><a href="' +
    measurement.source + '" target="_blank" rel="noopener noreferrer">' +
    escapeHTML(measurement.sourceLabel ?? "Data source") + '</a>';
}

function openingPassengerCell(row,measurements) {
  const exact = measurements.find((entry) => entry.start === row.opened && entry.end === row.opened);
  if (exact) return measurementHTML(exact);
  const earliest = [...measurements].sort((a,b) => a.start-b.start || a.end-b.end)[0];
  return '<span class="passenger-missing">' + (row.opened ? 'No verified data for ' + row.opened : 'Opening year not documented') +
    '</span>' + (earliest ? '<small class="passenger-ref">Earliest available</small>' + measurementHTML(earliest) : "");
}

function closingPassengerCell(measurements) {
  if (!measurements.length) return '<span class="passenger-missing">No verified data</span>';
  const [latest,...earlier] = [...measurements].sort((a,b) => b.end-a.end || b.start-a.start);
  const history = earlier.length ?
    '<details class="passenger-history"><summary>Other ridership records (' + earlier.length + ')</summary><ul>' +
    earlier.map((entry) => '<li>' + measurementHTML(entry) + '</li>').join("") + '</ul></details>' : "";
  return measurementHTML(latest) + history;
}

const passengerRowsByLine = new Map();

function passengerRows(line) {
  if (!passengerRowsByLine.has(line.id)) {
    const rows = compileStationHistory(line).rows.map((row) => ({row,measurements:passengerForStation(line,row)}));
    passengerRowsByLine.set(line.id,rows);
  }
  return passengerRowsByLine.get(line.id);
}

function renderStationTable(line) {
  const panel = $("station-panel");
  panel.hidden = !line;
  if (!line) {
    panel.dataset.line = "";
    return;
  }
  const panelKey = line.id + "|" + statusAt(line);
  if (panel.dataset.line === panelKey) return;
  panel.dataset.line = panelKey;
  const history = compileStationHistory(line);
  const [openingYear,openingSource] = history.sectionOpening ?? [];
  const rows = passengerRows(line);
  const covered = rows.filter((entry) => entry.measurements.length).length;
  $("download-ridership").disabled = !covered;
  $("trends").hidden = !covered;
  $("trends").open = false;
  $("trend-station").replaceChildren(...rows.flatMap(({row,measurements},index) =>
    measurements.length ? [new Option(englishStation(row.name,line),index)] : []));
  if (covered) updateTrendMeasures(line);
  $("station-context").innerHTML = escapeHTML(englishLine(line) + " · " + englishCorridor(line)) +
    ' · Case year ' + line.year + ' · ' + statusLabel(line) +
    (openingYear ? '<br>Entire section opened in ' + openingYear + ' · <a href="' + openingSource +
      '" target="_blank" rel="noopener noreferrer">Opening date source</a>' : '');
  $("station-count").textContent = covered + " / " + rows.length + " stations with data";
  $("station-rows").innerHTML = rows.map(({row,measurements}) =>
    '<tr><th scope="row">' + escapeHTML(englishStation(row.name,line)) +
    (row.terminal ? '<small>Section endpoint</small>' : '') +
    (row.opened ? '<small>Opened ' + row.opened + '</small>' : '') + '</th><td>' + openingPassengerCell(row,measurements) +
    '</td><td>' + closingPassengerCell(measurements) + '</td></tr>').join("");
}

function updateTrendMeasures(line) {
  const record = passengerRows(line)[Number($("trend-station").value)];
  if (!record) return;
  const measures = [...new Set(record.measurements.map((entry) => entry.measure))];
  $("trend-measure").replaceChildren(...measures.map((measure) => new Option(passengerMeasures[measure][1],measure)));
  drawRidershipTrend(line);
}

function drawRidershipTrend(line) {
  const record = passengerRows(line)[Number($("trend-station").value)];
  const measure = $("trend-measure").value;
  if (!record || !measure) return;
  const measurements = record.measurements.filter((entry) => entry.measure === measure)
    .sort((a,b) => a.start-b.start || a.end-b.end);
  const chart = $("trend-chart");
  const width = Math.max(chart.clientWidth,300), height = 185;
  const dpr = Math.min(devicePixelRatio || 1,2);
  chart.width = width*dpr;
  chart.height = height*dpr;
  const ctx = chart.getContext("2d");
  ctx.scale(dpr,dpr);
  const low = measurements[0].start, high = Math.max(...measurements.map((entry) => entry.end));
  const maxValue = Math.max(1,...measurements.map((entry) => entry.value));
  const ceiling = Math.ceil(maxValue / 3) * 3;
  const left = 63, right = width - 26, bottom = height - 29;
  const x = (year) => low === high ? (left+right)/2 : left+(right-left)*(year-low)/(high-low);
  const y = (value) => bottom-(bottom-18)*value/ceiling;
  ctx.fillStyle = "#46536b";
  ctx.font = "11px system-ui";
  ctx.textAlign = "right";
  for (let step=0; step<=3; step++) {
    const value = step*ceiling/3;
    ctx.strokeStyle = "#e3e8ef";
    ctx.fillText(passengerFormatter.format(value),left-9,y(value)+4);
    ctx.beginPath(); ctx.moveTo(left,y(value)); ctx.lineTo(right,y(value)); ctx.stroke();
  }
  const years = [...new Set([low,Math.round((low+high)/2),high])];
  ctx.textAlign = "center";
  for (const year of years) ctx.fillText(year,x(year),height-8);
  ctx.strokeStyle = "#2456a3";
  ctx.fillStyle = "#2456a3";
  ctx.lineWidth = 2;
  let previous = null;
  for (const entry of measurements) {
    const center = (entry.start+entry.end)/2;
    if (entry.start !== entry.end) {
      ctx.beginPath(); ctx.moveTo(x(entry.start),y(entry.value)); ctx.lineTo(x(entry.end),y(entry.value)); ctx.stroke();
    } else if (previous?.start === previous?.end && previous?.end + 1 === entry.start &&
      !previous.period && !entry.period && Boolean(previous.calendar) === Boolean(entry.calendar)) {
      ctx.beginPath(); ctx.moveTo(x(previous.start),y(previous.value)); ctx.lineTo(x(center),y(entry.value)); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x(center),y(entry.value),3.5,0,Math.PI*2); ctx.fill();
    previous = entry;
  }
  const summary = measurements.length + " observations · " + passengerMeasures[measure][0] +
    " · Gaps show years without comparable data.";
  $("trend-summary").textContent = summary;
  chart.setAttribute("aria-label",englishStation(record.row.name,line)+". "+summary);
}

function exportRidership(line) {
  const rows = [["Route","Section","Station","Opening year","Start year","End year","Period",
    "Measure","Units","Value","Source"]];
  for (const {row,measurements} of passengerRows(line)) {
    for (const m of measurements) {
      const [unit,label] = passengerMeasures[m.measure];
      rows.push([englishLine(line),englishCorridor(line),englishStation(row.name,line),row.opened ?? "",
        m.start,m.end,m.period ?? (m.calendar ? "Calendar year" : "Fiscal year"),label,unit,m.value,m.source]);
    }
  }
  if (rows.length < 2) return;
  const csv = rows.map((row) => row.map((value) => '"' + String(value).replaceAll('"','""') + '"').join(",")).join("\r\n");
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
  link.href = url;
  link.download = englishLine(line).toLowerCase().replace(/[^a-z0-9]+/g,"-") + "-" + line.id + "-ridership.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url),1000);
}

function renderSaved() {
  const items = Object.entries(saved);
  $("saved-list").innerHTML = items.length ? items.map(([id, value]) =>
    '<div class="saved-row"><button type="button" data-saved-line="' + id + '">' + escapeHTML(englishLine(byId.get(id))) +
    '</button><select aria-label="' + escapeHTML(englishLine(byId.get(id))) + ' rail log status" data-mark="' + id + '">' +
    Object.entries(marks).map(([key, label]) => '<option value="' + key + '"' + (key === value ? " selected" : "") +
    '>' + label + '</option>').join("") + '</select><button type="button" data-remove="' + id +
    '" aria-label="Remove ' + escapeHTML(englishLine(byId.get(id))) + '">Remove</button></div>'
  ).join("") : '<p class="empty">No saved routes yet. Select Save in a route’s details to add it.</p>';
}

function position(point) {
  if (streetMap) {
    const pixel = streetMap.latLngToContainerPoint([point[1],point[0]]);
    return [pixel.x,pixel.y];
  }
  const [west,east,south,north] = atlasFrame();
  const {width,height,zoom,dx,dy} = mapCamera;
  const xFraction = (point[0]-west)/(east-west)-.5;
  const yFraction = (north-point[1])/(north-south)-.5;
  const aspect = (east-west)*Math.cos((north+south)*Math.PI/360)/(north-south);
  const plotWidth = Math.min(width-36,(height-50)*aspect);
  const plotHeight = plotWidth/aspect;
  return [width/2+xFraction*plotWidth*zoom+dx,height/2+yFraction*plotHeight*zoom+dy];
}

function strokePath(points, color, width, dash = []) {
  if (!points.length) return;
  context.beginPath();
  points.map(position).forEach(([x,y], index) => index ? context.lineTo(x,y) : context.moveTo(x,y));
  context.strokeStyle = color;
  context.lineWidth = width;
  context.setLineDash(dash);
  context.stroke();
  context.setLineDash([]);
}

function drawBase(width,height) {
  const gradient = context.createLinearGradient(0,0,width,height);
  gradient.addColorStop(0,"#f0f6fc");
  gradient.addColorStop(1,"#e6eff6");
  context.fillStyle = gradient;
  context.fillRect(0,0,width,height);
  context.lineWidth = 1;
  context.strokeStyle = "#6e8eae24";
  const grid = 34 * Math.sqrt(mapCamera.zoom);
  for (let x = (width / 2 + mapCamera.dx) % grid; x < width; x += grid) {
    context.beginPath(); context.moveTo(x,0); context.lineTo(x,height); context.stroke();
  }
  for (let y = (height / 2 + mapCamera.dy) % grid; y < height; y += grid) {
    context.beginPath(); context.moveTo(0,y); context.lineTo(width,y); context.stroke();
  }
  context.beginPath();
  for (const coast of nationalCoast) {
    coast.forEach((point,index) => {
      const [x,y] = position(point);
      if (index) context.lineTo(x,y);
      else context.moveTo(x,y);
    });
    context.closePath();
  }
  context.fillStyle = "#ffffff";
  context.fill();
  context.strokeStyle = "#8ca4b5";
  context.stroke();
  if (!isRoutePage) {
    context.font = "12px sans-serif";
    context.fillStyle = "#455b72";
    for (const point of [[141.2,43.45,"Hokkaido"],[141.1,39.89,"Tohoku"],[139.7,36.1,"Kanto"],[136.7,36.55,"Chubu"],[135.47,34.1,"Kansai"],[132.3,34.95,"Chugoku"],[133.65,33.45,"Shikoku"],[130.35,32.02,"Kyushu"],[127.75,26.5,"Okinawa"]]) {
      context.fillText(point[2],...position(point));
    }
  }
}

function drawMap() {
  const {width,height} = mapCamera;
  if (!width || !height) return;
  const dpr = Math.min(devicePixelRatio || 1,2);
  context.setTransform(dpr,0,0,dpr,0,0);
  if (streetMap) context.clearRect(0,0,width,height);
  else drawBase(width,height);
  const focused = byId.get(state.selected);
  const current = focused ? [focused] : getMatches();
  const visible = [];
  const stations = new Map();
  for (const line of current) {
    for (const path of railwayPaths(line)) {
      const weight = focused ? 5.1 : 2.2;
      if (focused || streetMap) strokePath(path,"#182521",weight+2.4,[6,4]);
      strokePath(path,statusColors[statusAt(line)],weight,[6,4]);
      if (!focused) visible.push({id:line.id,points:path.map(position)});
    }
  }
  if (focused) {
    const color = statusColors[statusAt(focused)];
    for (const row of compileStationHistory(focused).rows) {
      const record = row.last ?? row.lastKnown ?? row.openingRecord;
      const coordinates = record ? record.slice(2,4) : focused.terminals.find((point) => point[2] === row.name);
      if (coordinates) stations.set(row.name,{point:[coordinates[0],coordinates[1],row.name],color,selected:true,endpoint:row.terminal});
    }
    const alignments = $("show-map-transport").checked ? mappedPublicTransport(focused) : [];
    for (const alignment of alignments) {
      for (const path of alignment.paths) {
        strokePath(path,"#0b171c",3,[]);
        strokePath(path,transitColor,2,[]);
      }
    }
    $("map-body").classList.toggle("map-focused",alignments.length > 0);
  }
  drawStations(stations,width,height,focused);
  mapCamera.visible = visible;
  canvas.classList.toggle("zoomed",mapCamera.zoom > 1.01);
  $("zoom-in").disabled = streetMap ? streetMap.getZoom() >= streetMap.getMaxZoom() : mapCamera.zoom >= 4;
  $("zoom-out").disabled = streetMap ? streetMap.getZoom() <= streetMap.getMinZoom() : mapCamera.zoom <= 1;

}

function drawStations(stations,width,height,line) {
  const small = width < 490;
  const fontSize = small ? 11 : 13;
  const boxes = [];
  const showStationLabels = streetMap ? streetMap.getZoom() >= 11 : mapCamera.zoom > 1.5;
  context.font = "600 " + fontSize + "px " + getComputedStyle(document.body).fontFamily;
  const sorted = [...stations.values()].sort((a,b) => Number(b.selected) - Number(a.selected));
  for (const {point,color,selected,endpoint} of sorted) {
    const [x,y] = position(point);
    if (x < 1 || x > width - 1 || y < 1 || y > height - 1) continue;
    const highlighted = (selected && endpoint) || (selected && showStationLabels);
    context.beginPath();
    context.arc(x,y,highlighted ? 3.05 : 1.45,0,Math.PI * 2);
    context.fillStyle = highlighted ? "#202c24" : color;
    context.fill();
    if (!highlighted) continue;
    context.strokeStyle = color;
    context.lineWidth = 1.5;
    context.stroke();
    const label = englishStation(point[2],line);
    const labelWidth = context.measureText(label).width;
    const placements = [[x+7,y-4],[x+7,y+13],[x-labelWidth-7,y-4],[x-labelWidth-7,y+13]];
    const placement = placements.find(([left,base]) => left > 3 && left+labelWidth < width-3 &&
      base > fontSize && base < height-6 &&
      !boxes.some(([bx,by,bw]) => bx < left+labelWidth+3 && bx+bw+3 > left && Math.abs(base-by) < fontSize+2));
    if (!placement) continue;
    boxes.push([...placement,labelWidth]);
    context.lineWidth = 3;
    context.strokeStyle = "#202c24";
    context.strokeText(label,...placement);
    context.fillStyle = selected ? "#fbf1d0" : "#d9dfd0";
    context.fillText(label,...placement);
  }
}

function zoomMap(factor) {
  if (streetMap) {
    streetMap.setZoom(streetMap.getZoom() + (factor > 1 ? 1 : -1),{animate:false});
    return;
  }
  const next = Math.max(1,Math.min(4,mapCamera.zoom * factor));
  const ratio = next / mapCamera.zoom;
  mapCamera.zoom = next;
  mapCamera.dx = next === 1 ? 0 : mapCamera.dx * ratio;
  mapCamera.dy = next === 1 ? 0 : mapCamera.dy * ratio;
  drawMap();
}

function distanceToSegment(x,y,a,b) {
  const dx = b[0]-a[0], dy = b[1]-a[1];
  const t = (dx || dy) ? Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy))) : 0;
  return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);
}
let pointer;
canvas.addEventListener("pointerdown",(event) => {
  if (event.button !== 0) return;
  pointer = {x:event.clientX,y:event.clientY,dx:mapCamera.dx,dy:mapCamera.dy,moved:false};
  if (mapCamera.zoom > 1.01) canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove",(event) => {
  if (!pointer) return;
  const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
  pointer.moved ||= Math.hypot(dx,dy)>5;
  if (pointer.moved && mapCamera.zoom > 1.01) {
    const limitX = mapCamera.width * mapCamera.zoom * .65;
    const limitY = mapCamera.height * mapCamera.zoom * .65;
    mapCamera.dx = Math.max(-limitX,Math.min(limitX,pointer.dx+dx));
    mapCamera.dy = Math.max(-limitY,Math.min(limitY,pointer.dy+dy));
    drawMap();
  }
});
canvas.addEventListener("pointercancel",() => {pointer = null;});
canvas.addEventListener("pointerup",(event) => {
  const moved = !pointer || pointer.moved;
  pointer = null;
  if (moved) return;
  const bounds = canvas.getBoundingClientRect();
  pickRoute(event.clientX-bounds.left,event.clientY-bounds.top,event.pointerType === "touch" ? 15 : 10);
});

function routeAt(x,y,tolerance) {
  let best = tolerance, chosen;
  for (const entry of [...mapCamera.visible].reverse()) {
    for (let index = 1; index < entry.points.length; index++) {
      const distance = distanceToSegment(x,y,entry.points[index-1],entry.points[index]);
      if (distance < best) { best = distance; chosen = entry.id; }
    }
  }
  return byId.get(chosen);
}

function pickRoute(x,y,tolerance) {
  if (isRoutePage) return;
  const line = routeAt(x,y,tolerance);
  if (line) window.location.assign(routeUrl(line));
}

function stopPlayback() {
  clearInterval(state.timer);
  state.timer = null;
  $("play").setAttribute("aria-pressed","false");
  $("play-icon").textContent = "▶";
  $("play-label").textContent = "Play";
}

$("play")?.addEventListener("click",() => {
  if (state.timer) return stopPlayback();
  if (state.year === latest) updateYear(firstYear);
  $("play").setAttribute("aria-pressed","true");
  $("play-icon").textContent = "Ⅱ";
  $("play-label").textContent = "Pause";
  state.timer = setInterval(() => {
    updateYear(state.year + 1);
    if (state.year === latest) stopPlayback();
  },175);
});
$("year-slider")?.addEventListener("input",(event) => {stopPlayback(); updateYear(Number(event.target.value));});
document.querySelector(".presets")?.addEventListener("click",(event) => {
  const button = event.target.closest("[data-year]");
  if (button) {stopPlayback(); updateYear(Number(button.dataset.year));}
});
$("search")?.addEventListener("input",(event) => {state.query = event.target.value; resetOverview();});
$("route-area")?.addEventListener("change",(event) => {state.area = event.target.value; resetOverview();});
$("trends")?.addEventListener("toggle",() => {
  const line = byId.get(state.selected);
  if (line && $("trends").open) drawRidershipTrend(line);
});
$("trend-station")?.addEventListener("change",() => updateTrendMeasures(byId.get(state.selected)));
$("trend-measure")?.addEventListener("change",() => drawRidershipTrend(byId.get(state.selected)));
$("download-ridership")?.addEventListener("click",() => exportRidership(byId.get(state.selected)));
document.querySelector(".directory .filters")?.addEventListener("click",(event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  state.filter = button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((item) => item.setAttribute("aria-pressed",String(item === button)));
  resetOverview();
});
$("detail").addEventListener("click",(event) => {
  if (event.target.id === "toggle-save") {
    if (saved[state.selected]) delete saved[state.selected];
    else saved[state.selected] = "want";
    saveFootprints();
    renderDetail();
    $("toggle-save").focus({preventScroll:true});
  }
});
$("zoom-in").addEventListener("click",() => zoomMap(1.4));
$("zoom-out").addEventListener("click",() => zoomMap(1/1.4));
$("center-map").addEventListener("click",() => {
  Object.assign(mapCamera,{zoom:1,dx:0,dy:0});
  centerStreetMap();
  drawMap();
});
const shareDialog = $("share-dialog");
$("share-view").addEventListener("click",() => {
  const line = byId.get(state.selected);
  const url = line ? routeUrl(line) : overviewUrl();
  $("share-url").value = url.href;
  $("share-feedback").textContent = "";
  shareDialog.showModal();
});
$("close-share").addEventListener("click",() => shareDialog.close());
$("copy-share").addEventListener("click",async () => {
  try {
    await navigator.clipboard.writeText($("share-url").value);
    $("share-feedback").textContent = "Link copied.";
  } catch {
    $("share-url").focus();
    $("share-url").select();
    $("share-feedback").textContent = "The link is selected. Copy it to share.";
  }
});

const dialog = $("saved-dialog");
$("open-saved").addEventListener("click",() => {renderSaved();dialog.showModal();});
$("close-saved").addEventListener("click",() => dialog.close());
$("saved-list").addEventListener("click",(event) => {
  const id = event.target.dataset.savedLine;
  const removed = event.target.dataset.remove;
  if (id) window.location.assign(routeUrl(byId.get(id)));
  if (removed) {delete saved[removed];saveFootprints();renderSaved();renderDetail();}
});
$("saved-list").addEventListener("change",(event) => {
  const id = event.target.dataset.mark;
  if (id && Object.hasOwn(marks,event.target.value)) {saved[id] = event.target.value;saveFootprints();}
});

new ResizeObserver(([entry]) => {
  const {width,height} = entry.contentRect;
  const dpr = Math.min(devicePixelRatio || 1,2);
  mapCamera.width = width;
  mapCamera.height = height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  if (streetMap) streetMap.invalidateSize({pan:false,debounceMoveend:true});
  drawMap();
}).observe(canvas);
$("saved-count").textContent = Object.keys(saved).length;
const sharedYear = selectedView.has("year") ? Number(selectedView.get("year")) : latest;
const requestedFilter = selectedView.get("filter");
const sharedFilter = requestedFilter === "bus" || requestedFilter === "brt" ? "transit" : requestedFilter;
const filterButtons = [...document.querySelectorAll("[data-filter]")];
if (["all","closed","suspended","transit","unverified","passenger"].includes(sharedFilter)) state.filter = sharedFilter;
for (const button of filterButtons) {
  button.setAttribute("aria-pressed",String(button.dataset.filter === state.filter));
}
if (selectedView.get("area") === "kyoto") state.area = "kyoto";
state.query = (selectedView.get("q") ?? "").slice(0,200);
const sharedLine = byId.get(selectedView.get("section"));
const requestedYear = Number.isInteger(sharedYear) ? sharedYear : latest;

if (isRoutePage) {
  $("back-to-atlas").href = overviewUrl();
  if (sharedLine) {
    state.selected = sharedLine.id;
    const name = englishLine(sharedLine);
    $("title").textContent = name;
    document.title = name + " | Japan Railway Time Atlas";
    $("route-subtitle").textContent = englishCorridor(sharedLine) + " · " + englishOperatorNames[sharedLine.operator];
    const first = sharedLine.stoppedYear ?? sharedLine.year;
    const years = Array.from({length:latest-first+1},(_,index) => latest-index);
    $("route-year").replaceChildren(...years.map((year) => new Option(year,year)));
    $("show-map-transport").addEventListener("change",drawMap);
    $("route-year").addEventListener("change",(event) => {
      Object.assign(mapCamera,{zoom:1,dx:0,dy:0});
      updateYear(Number(event.target.value));
      window.history.replaceState(null,"",routeUrl(sharedLine));
    });
    $("route-atlas").hidden = false;
    updateYear(requestedYear);
    initializeStreetMap();
  } else {
    $("route-not-found").hidden = false;
    $("share-view").disabled = true;
  }
} else {
  $("route-area").value = state.area;
  $("search").value = state.query;
  $("year-slider").min = firstYear;
  $("period").textContent = firstYear + " — " + latest;
  $("year-marks").innerHTML = [firstYear,1994,2005,2016,latest].map((year) => "<span>" + year + "</span>").join("");
  state.year = Math.max(firstYear,Math.min(latest,requestedYear));
  if (sharedLine) window.location.replace(routeUrl(sharedLine));
  else {
    updateYear(requestedYear);
    initializeStreetMap();
  }
}
