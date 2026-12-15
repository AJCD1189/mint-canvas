"use strict";
const $ = (s) => document.querySelector(s);
const root = $("#workspace");
const key = "aj.v1.mint-canvas";
const escapeHTML = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
let toast;
function notify(text) {
  $("#notice").textContent = text;
  clearTimeout(toast);
  toast = setTimeout(() => ($("#notice").textContent = ""), 3200);
}
function load(defaults) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? defaults;
  } catch {
    return defaults;
  }
}
function save(value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    notify("Browser storage is full or disabled. Changes are temporary.");
  }
}
const usd = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const tabs = (items, active) =>
  items
    .map(
      (v, i) =>
        `<button type="button" data-tab="${i}" aria-pressed="${active === i}">${escapeHTML(v)}</button>`,
    )
    .join("");
function artwork(content, background = "var(--tint)") {
  return `<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="360" height="240" fill="${background}"/>${content}</svg>`;
}

let editions = load([]);
root.innerHTML = `<div class="split"><div id="art"></div><div class="panel"><h3>Print settings</h3><label>Ink<input type="color" value="#efad4e" id="color"></label><label>Pattern seed<input type="range" min="1" max="150" value="18" id="seed"></label><button id="shuffle">Shuffle</button><button class="primary" id="mint">Simulate mint</button><p id="result"></p><a id="download" download="mint-canvas.svg">Download SVG</a></div></div><h3>Local editions</h3><div id="editions" class="tools"></div>`;
function paint() {
  const c = $("#color").value,
    n = +$("#seed").value;
  const svg = artwork(
    Array.from(
      { length: 54 },
      (_, i) =>
        `<g transform="translate(${20 + 40 * (i % 9)} ${20 + 40 * Math.floor(i / 9)}) rotate(${90 * Math.floor(Math.abs(Math.sin(n * 29 + i * 71)) * 4)})"><path d="M-19 -19 A38 38 0 0 1 19 19H-19Z" fill="${(i + n) % 3 ? c : "#f5ded7"}"/><circle cx="-9" cy="9" r="6" fill="#201934"/></g>`,
    ).join(""),
    "#201934",
  );
  $("#art").innerHTML = svg;
  $("#download").href =
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  $("#editions").innerHTML =
    editions
      .map(
        ([tone, seed], i) =>
          `<button data-i="${i}">No. ${i + 1} / ${seed}</button>`,
      )
      .join("") || "No editions yet.";
}
root.oninput = () => {
  $("#result").textContent = "";
  paint();
};
$("#shuffle").onclick = () => {
  $("#seed").value = 1 + Math.floor(Math.random() * 150);
  root.oninput();
};
$("#mint").onclick = () => {
  const pair = [$("#color").value, $("#seed").value];
  if (editions.some((e) => String(e) === String(pair)))
    return notify("Already in your collection");
  editions.push(pair);
  save(editions);
  paint();
  $("#result").textContent = "Edition " + editions.length + " saved locally.";
};
$("#editions").onclick = (e) => {
  const item = editions[e.target.dataset.i];
  if (item) {
    $("#color").value = item[0];
    $("#seed").value = item[1];
    root.oninput();
  }
};
paint();
