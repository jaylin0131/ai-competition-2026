"use strict";

const $ = (id) => document.getElementById(id);
const views = {
  overview: ["戰情總覽", "魚塭運維戰情室", "掌握水質、設備健康與維護決策。"],
  monitor: ["監測與診斷", "監測與診斷", "比對溶氧趨勢、風險預警與探頭可信度。"],
  orders: ["決策與工單", "決策與工單", "檢視標準決策，處理人工確認並登錄模擬回饋。"],
  results: ["成效驗證", "成效驗證", "以原專案的樣本外回測檢視偵測能力、預測誤差與運維取捨。"],
};
const decisionFields = ["設備", "動作", "時間", "幅度", "理由", "預期效果", "風險", "人工確認", "Fallback"];
const typeLabels = { sensor_fault: "感測異常", sensor_drift: "探頭漂移", water_event: "水質異常", equipment_fault: "設備異常", offline: "主機通訊中斷", multivariate: "多變量異常" };
const lightColors = { green: "teal", yellow: "gold", red: "red", gray: "neutral" };
const workflowLabels = { approved: "已模擬核准", rejected: "已模擬駁回", completed: "已登錄模擬回饋" };
const storageKey = "jnc-aiot-ops-demo-audit-v1";
const chartColors = { grid: "#2a3c49", muted: "#aec0cc", teal: "#62ebc6", blue: "#91bfff", gold: "#ffd080" };
const dateFormat = new Intl.DateTimeFormat("zh-TW", { dateStyle: "short", timeStyle: "short", hourCycle: "h23", timeZone: "Asia/Taipei" });

let scenario = DEMO_SCENARIOS[0];
let chartHours = 24;
let activeView = "overview";
let audit = loadAudit();
let dialogKey = null;

function element(tag, content, className) {
  const result = document.createElement(tag);
  if (content != null) result.textContent = content;
  if (className) result.className = className;
  return result;
}

function number(value, digits = 0) {
  return value == null ? "—" : value.toFixed(digits);
}

function timeLabel(timestamp) {
  return timestamp.replace("T", " ").slice(0, 16);
}

function pill(text, tone = "neutral") {
  return element("span", text, `pill ${tone}`);
}

function button(text, callback, subtle = true) {
  const control = element("button", text, subtle ? "button subtle" : "button");
  control.type = "button";
  control.addEventListener("click", callback);
  return control;
}

function readView() {
  const name = location.hash.slice(1);
  return Object.hasOwn(views, name) ? name : "overview";
}

function showView(focus = false) {
  activeView = readView();
  const [label, title, description] = views[activeView];
  $("crumb").textContent = label;
  $("page-title").textContent = title;
  $("page-description").textContent = description;
  for (const link of document.querySelectorAll(".nav [data-view]")) {
    if (link.dataset.view === activeView) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  const overview = activeView === "overview";
  const monitor = activeView === "monitor";
  const orders = activeView === "orders";
  $("hero").hidden = !overview;
  $("metrics").hidden = !(overview || monitor);
  $("monitoring").hidden = !(overview || monitor);
  $("sensors").hidden = !(overview || monitor);
  $("decisions").hidden = !(overview || orders);
  $("records").hidden = !orders;
  $("results").hidden = activeView !== "results";
  document.querySelector(".scenario-control").hidden = activeView === "results";
  renderAlerts();
  drawTrend();
  if (focus) {
    $("main").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function metric(label, value, unit, note, icon, tone = "teal") {
  const card = element("article", null, "metric");
  const heading = element("div", null, "metric-label");
  const symbol = element("span", icon, `metric-icon ${tone}`);
  symbol.setAttribute("aria-hidden", "true");
  heading.append(symbol, document.createTextNode(label));
  const amount = element("div", null, "metric-val");
  amount.append(element("strong", value, tone), element("span", unit));
  card.append(heading, amount, element("p", note, "metric-note"));
  return card;
}

function renderMetrics() {
  const { state, forecast } = scenario;
  const threshold = number(forecast.threshold, 1);
  const risk = forecast.p_low == null ? "—" : number(forecast.p_low * 100);
  const riskNote = forecast.hours_to_threshold > 0 ? `預測 ${forecast.hours_to_threshold} 小時後低於 ${threshold} mg/L` : `低於 ${threshold} mg/L 的機率`;
  const aerator = state.aerator_on == null ? "未知" : state.aerator_on ? "運轉中" : "待機中";
  $("metrics").replaceChildren(
    metric("融合溶氧 DO", number(state.values.DO, 2), "mg/L", `採用 ${state.probes_used.DO}／3 支溶氧探頭`, "≈"),
    metric("水質指標 WQI", number(state.wqi), "/ 100", state.light_text, "◇", "blue"),
    metric("未來 6 小時低氧風險", risk, forecast.p_low == null ? "" : "%", forecast.p_low == null ? "資料不足" : riskNote, "↗", forecast.p_low > .1 ? "gold" : "teal"),
    metric("增氧機狀態", aerator, "", state.power_w == null ? "功率資料中斷" : `即時功率 ${number(state.power_w)} W`, "↯", "blue"),
  );
}

function alertCard(title, description, tone, icon) {
  const card = element("article", null, `alert ${tone}`);
  const signal = element("span", icon, "alert-icon");
  signal.setAttribute("aria-hidden", "true");
  const content = element("div");
  content.append(element("h3", title), element("p", description));
  card.append(signal, content);
  return card;
}

function renderAlerts() {
  const { forecast, diagnoses, decisions } = scenario;
  const alerts = [];
  if (forecast.p_low > .1) {
    const when = forecast.hours_to_threshold > 0 ? `預測 ${forecast.hours_to_threshold} 小時後跌破門檻。` : "請持續觀察未來 6 小時水質。";
    alerts.push(alertCard("低溶氧風險升高", when, "gold", "!"));
  }
  for (const item of diagnoses) {
    const label = typeLabels[item.type] || item.type;
    const target = item.target === "ALL" ? "" : ` · ${item.target.replace(" 即時值", "")}`;
    const evidence = item.evidence.join("；");
    alerts.push(alertCard(label + target, evidence || item.cause, item.type === "offline" ? "red" : "gold", "!"));
  }
  const count = alerts.length;
  const fallback = decisions.find((item) => item["執行模式"] === "Fallback");
  const approval = decisions.find((item) => item["人工確認"]);
  if (fallback) alerts.push(alertCard("已觸發備援建議", `${fallback["設備"]} · ${fallback["動作"]}。`, "neutral", "↳"));
  else if (approval) alerts.push(alertCard("需人工確認", `${approval["設備"]} · ${approval["動作"]}。`, "neutral", "↳"));
  if (!alerts.length) alerts.push(alertCard("目前無預警", "持續監測水質與設備狀態。", "teal", "✓"));
  $("alerts").replaceChildren(...alerts);
  $("alert-count").textContent = `${count} 項預警`;
  $("alert-count").className = `pill ${count ? "gold" : "teal"}`;
  const jump = $("alert-link");
  jump.hidden = activeView === "monitor" && !fallback && !approval;
  const review = Boolean(fallback || approval);
  jump.href = review ? "#orders" : "#monitor";
  jump.firstChild.textContent = review ? "查看決策與工單 " : "查看探頭診斷 ";
}

function renderSensors() {
  const valid = scenario.state.probes_used.DO;
  $("sensor-count").textContent = `${valid}／3 支納入融合`;
  $("sensor-summary").textContent = scenario.state.offline ? "主機斷線，探頭讀值暫無資料。" : "通過可信度檢查的探頭以中位數融合。";
  $("probe-cards").replaceChildren(...scenario.probes.map((probe) => {
    const head = element("div", null, "probe-head");
    const [status, tone] = probe.trust == null ? ["無資料", "neutral"] : probe.trust >= 50 ? ["可信", "teal"] : ["已排除", "red"];
    head.append(element("h3", `${probe.id} 溶氧探頭`), pill(status, tone));
    const card = element("article", null, "probe");
    const meter = element("div", null, "probe-meter");
    meter.setAttribute("aria-hidden", "true");
    const fill = element("span");
    fill.style.width = `${probe.trust ?? 0}%`;
    meter.append(fill);
    const reading = probe.value == null ? "—" : `${number(probe.value, 2)} mg/L`;
    const trust = probe.trust == null ? "—" : `${probe.trust}%`;
    card.append(head, element("p", `${reading}　·　可信度 ${trust}`), meter);
    return card;
  }));
}

function loadAudit() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved.filter((row) => row && typeof row.key === "string" &&
      Object.hasOwn(workflowLabels, row.action) && typeof row.time === "number" &&
      Number.isFinite(new Date(row.time).getTime())) : [];
  } catch {
    return [];
  }
}

function decisionKey(item) {
  return `${scenario.id}/${item["編號"]}`;
}

function stage(key) {
  return audit.findLast((row) => row.key === key)?.action;
}

function record(item, action) {
  const key = decisionKey(item);
  const current = stage(key);
  const valid = !current ? ["approved", "rejected"].includes(action) : current === "approved" && action === "completed";
  if (!item["人工確認"] || !valid) return;
  audit.push({ key, action, time: Date.now() });
  try {
    localStorage.setItem(storageKey, JSON.stringify(audit));
  } catch {
    // This browser only retains the demo log while the page is open.
  }
  $("announcement").textContent = workflowLabels[action];
  renderDecisions();
  renderDialog(item);
  $("close-dialog").focus();
}

function renderDecisions() {
  const pending = scenario.decisions.filter((item) => item["人工確認"] && !stage(decisionKey(item))).length;
  $("nav-count").hidden = pending === 0;
  $("nav-count").textContent = pending;
  $("decision-list").replaceChildren(...scenario.decisions.map((item) => {
    const current = stage(decisionKey(item));
    const row = element("article", null, "decision-row");
    const description = element("div");
    description.append(element("h3", `${item["設備"]} · ${item["動作"]}`), element("p", `P${item["優先級"]}　·　${item["時間"]}　·　${item["類別"]}`));
    const actions = element("div", null, "row-actions");
    const tone = current ? "teal" : item["人工確認"] ? "gold" : "neutral";
    actions.append(pill(workflowLabels[current] || item["執行模式"], tone), button("查看詳情", () => openDecision(item)));
    row.append(description, actions);
    return row;
  }));
  const items = new Map(scenario.decisions.map((item) => [decisionKey(item), item]));
  const records = audit.filter((row) => items.has(row.key)).reverse();
  const rows = records.map((entry) => {
    const item = items.get(entry.key);
    const row = element("article", null, "record-row");
    const text = element("div");
    text.append(element("strong", workflowLabels[entry.action]), element("p", `${item["設備"]} · ${item["動作"]} · ${dateFormat.format(entry.time)}`));
    row.append(text, button("查看詳情", () => openDecision(item)));
    return row;
  });
  $("record-list").replaceChildren(...(rows.length ? rows : [element("p", "這個情境目前沒有執行紀錄。", "empty")]));
}

function openDecision(item) {
  dialogKey = decisionKey(item);
  renderDialog(item);
  $("decision-dialog").showModal();
}

function renderDialog(item) {
  const current = stage(dialogKey);
  const order = scenario.orders.find((row) => row["工單編號"] === `WO-${item["編號"]}`);
  $("dialog-id").textContent = order?.["工單編號"] || item["編號"];
  $("dialog-title").textContent = `${item["設備"]} · ${item["動作"]}`;
  const list = element("dl");
  for (const field of decisionFields) {
    const value = field === "人工確認" ? (item[field] ? "需要" : "免確認") : item[field];
    list.append(element("dt", field), element("dd", value));
  }
  list.append(element("dt", "展示狀態"), element("dd", workflowLabels[current] || item["執行模式"]));
  if (order) {
    for (const field of ["派工", "備品"]) list.append(element("dt", field), element("dd", order[field]));
  }
  $("dialog-content").replaceChildren(list);
  const actions = $("dialog-actions");
  actions.replaceChildren();
  if (item["人工確認"] && !current) {
    actions.append(button("模擬駁回", () => record(item, "rejected")), button("模擬核准", () => record(item, "approved"), false));
  } else if (current === "approved") {
    actions.append(button("登錄模擬回饋", () => record(item, "completed"), false));
  }
}

function renderChartSummary() {
  const { forecast } = scenario;
  const readings = [["現在", forecast.now], ["+1 小時", forecast.h1], ["+3 小時", forecast.h3], ["+6 小時", forecast.h6]];
  $("chart-summary").replaceChildren(...readings.map(([name, value]) => {
    const node = element("span", `${name} `);
    node.append(element("strong", number(value, 2)));
    return node;
  }));
  const selected = scenario.history.slice(-chartHours);
  const labels = readings.map(([name, value]) => `${name} ${value == null ? "缺值" : number(value, 2)}`).join("，");
  const history = `歷史起點 ${selected[0].time.slice(11, 16)} ${selected[0].value == null ? "缺值" : number(selected[0].value, 2)}`;
  $("trend").setAttribute("aria-label", `融合溶氧，單位 mg/L。${history}。${labels}。低氧門檻 ${forecast.threshold}。`);
}

function drawTrend() {
  const canvas = $("trend");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  const { forecast } = scenario;
  const history = scenario.history.slice(-chartHours);
  const values = history.map((point) => point.value);
  const future = [values.at(-1), ...forecast.path];
  const end = values.length - 1;
  const used = [...values, ...future].filter((value) => value !== null);
  const min = Math.floor(Math.min(forecast.threshold - .5, ...used));
  const max = Math.ceil(Math.max(forecast.threshold + .5, ...used));
  const left = 29;
  const right = width - 13;
  const top = 12;
  const bottom = height - 24;
  const x = (index) => left + (index / (end + 6)) * (right - left);
  const y = (value) => bottom - ((value - min) / (max - min)) * (bottom - top);
  ctx.font = '11px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.textBaseline = "middle";

  function line(x1, y1, x2, y2, color, dash = []) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.fillStyle = "#91bfff0d";
  ctx.fillRect(x(end), top, right - x(end), bottom - top);
  for (let tick = min; tick <= max; tick += 1) {
    line(left, y(tick), right, y(tick), chartColors.grid);
    ctx.fillStyle = chartColors.muted;
    ctx.textAlign = "right";
    ctx.fillText(tick.toFixed(1), left - 6, y(tick));
  }
  line(left, y(forecast.threshold), right, y(forecast.threshold), chartColors.gold, [4, 5]);
  line(x(end), top, x(end), bottom, chartColors.muted, [2, 5]);
  const ticks = width < 430 ? [0, Math.floor(end / 2), end, end + 6] : [0, Math.floor(end / 3), Math.floor(end * 2 / 3), end, end + 3, end + 6];
  ctx.fillStyle = chartColors.muted;
  for (const index of ticks) {
    ctx.textAlign = index === 0 ? "left" : index === end + 6 ? "right" : "center";
    const label = index < end ? history[index].time.slice(11, 16) : index === end ? "現在" : `+${index - end}h`;
    ctx.fillText(label, x(index), bottom + 14);
  }

  function series(data, offset, color, dash = []) {
    ctx.beginPath();
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    let connected = false;
    data.forEach((value, index) => {
      if (value == null) {
        connected = false;
        return;
      }
      if (connected) ctx.lineTo(x(index + offset), y(value));
      else ctx.moveTo(x(index + offset), y(value));
      connected = true;
    });
    ctx.stroke();
    ctx.setLineDash([]);
    return data.findLastIndex((value) => value !== null);
  }

  const observedEnd = series(values, 0, chartColors.teal);
  series(future, end, chartColors.blue, [6, 4]);
  if (observedEnd >= 0) {
    ctx.beginPath();
    ctx.fillStyle = chartColors.teal;
    ctx.arc(x(observedEnd), y(values[observedEnd]), 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderScenario() {
  const { state } = scenario;
  const tone = state.offline ? "red" : scenario.forecast.p_low > .1 ? "gold" : lightColors[state.light];
  $("scenario-help").textContent = scenario.description;
  $("scenario-summary").textContent = scenario.description;
  $("hero-status").className = `pill ${tone}`;
  $("hero-status").textContent = state.offline ? "主機斷線" : scenario.forecast.p_low > .1 ? "低氧預警" : state.light_text;
  $("frame-time").textContent = `情境時間 ${timeLabel(state.ts)}（台灣時間）`;
  renderMetrics();
  renderAlerts();
  renderSensors();
  renderDecisions();
  renderChartSummary();
  drawTrend();
}

for (const item of DEMO_SCENARIOS) {
  const option = element("option", item.label);
  option.value = item.id;
  $("scenario").append(option);
}
$("scenario").addEventListener("change", (event) => {
  scenario = DEMO_SCENARIOS.find((item) => item.id === event.target.value);
  renderScenario();
  $("announcement").textContent = `${scenario.label}。${scenario.description}`;
});
for (const control of document.querySelectorAll("[data-hours]")) {
  control.addEventListener("click", () => {
    chartHours = Number(control.dataset.hours);
    for (const option of control.parentElement.children) option.setAttribute("aria-pressed", String(option === control));
    renderChartSummary();
    drawTrend();
  });
}
$("export-decisions").addEventListener("click", () => {
  const payload = { source: "synthetic-demo", scenario: scenario.label, timestamp: `${scenario.state.ts}+08:00`, decisions: scenario.decisions };
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
  const download = element("a");
  download.href = url;
  download.download = `JNC-AIoT-${scenario.id}-decisions.json`;
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$("close-dialog").addEventListener("click", () => $("decision-dialog").close());
$("decision-dialog").addEventListener("close", () => {
  const key = dialogKey;
  dialogKey = null;
  const index = scenario.decisions.findIndex((item) => decisionKey(item) === key);
  const list = activeView === "orders" && $("record-list").contains(document.activeElement) ? $("record-list") : $("decision-list");
  if (document.activeElement === document.body) list.children[index]?.querySelector("button")?.focus();
});
window.addEventListener("hashchange", () => showView(true));
new ResizeObserver(drawTrend).observe($("trend").parentElement);

renderScenario();
showView();
