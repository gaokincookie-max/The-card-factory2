var __defProp = Object.defineProperty;
var __name = (target3, value) => __defProp(target3, "name", { value, configurable: true });

// src/factory-alert-panel.js
function createAlertPanel({ button: button3, read, openModal, closeModal: closeModal2, locate, element: element3 }) {
  let list2 = null, filter = "root", signature = "", filters = [];
  const current2 = /* @__PURE__ */ __name(() => read(), "current");
  function refresh() {
    const alerts = current2(), count3 = alerts.filter((a8) => a8.level !== "waiting").length;
    const text = `\u8B66\u544A ${count3}`;
    if (button3.textContent !== text) button3.textContent = text;
    button3.dataset.alert = String(count3 > 0);
    button3.setAttribute("aria-label", `\u5DE5\u5834\u306E\u8B66\u544A ${count3}\u4EF6\u3092\u78BA\u8A8D`);
    if (!list2?.isConnected) return;
    const rows = alerts.filter((a8) => filter === "all" || a8.level !== "waiting");
    const next = JSON.stringify(rows);
    if (signature === next) return;
    signature = next;
    const scroll = list2.scrollTop;
    list2.replaceChildren();
    if (!rows.length) list2.append(element3("p", "muted", filter === "root" ? "\u73FE\u5728\u3001\u78BA\u8A8D\u304C\u5FC5\u8981\u306A\u8B66\u544A\u306F\u3042\u308A\u307E\u305B\u3093\u3002" : "\u73FE\u5728\u3001\u8B66\u544A\u30FB\u642C\u51FA\u5F85\u3061\u306F\u3042\u308A\u307E\u305B\u3093\u3002"));
    for (const a8 of rows) {
      const row = element3("button", "factory-alert-row");
      row.type = "button";
      row.dataset.level = a8.level;
      const body = element3("span", "factory-alert-copy");
      body.append(element3("strong", "", `${a8.name} \u2014 ${a8.label}`), element3("small", "", a8.detail));
      row.append(element3("span", "factory-alert-symbol", a8.level === "waiting" ? "\u2026" : "!"), body, element3("span", "factory-alert-locate", "\u4F4D\u7F6E\u3078 \u203A"));
      row.onclick = () => {
        const latest = current2().find((x) => x.key === a8.key);
        if (!latest) {
          refresh();
          return;
        }
        closeModal2();
        locate(latest.x, latest.y);
      };
      list2.append(row);
    }
    list2.scrollTop = scroll;
  }
  __name(refresh, "refresh");
  button3.onclick = () => {
    const root = openModal("\u5DE5\u5834\u306E\u8B66\u544A");
    root.classList.add("factory-alert-modal");
    const toolbar = element3("div", "factory-alert-filters");
    filter = "root";
    filters = ["root", "all"].map((v, i) => {
      const b = element3("button", "", i ? "\u5F85\u6A5F\u3082\u8868\u793A" : "\u78BA\u8A8D\u304C\u5FC5\u8981");
      b.type = "button";
      b.onclick = () => {
        filter = v;
        for (const [j, f] of filters.entries()) f.setAttribute("aria-pressed", String(j === (v === "root" ? 0 : 1)));
        signature = "";
        refresh();
      };
      b.setAttribute("aria-pressed", String(i === 0));
      toolbar.append(b);
      return b;
    });
    root.append(toolbar, element3("p", "muted", "\u9805\u76EE\u3092\u30BF\u30C3\u30D7\u3059\u308B\u3068\u76E4\u9762\u306E\u8A72\u5F53\u4F4D\u7F6E\u3078\u79FB\u52D5\u3057\u307E\u3059\u3002\u2026 \u306F\u4E0B\u6D41\u306E\u554F\u984C\u306B\u3088\u308B\u5F85\u6A5F\u3067\u3059\u3002"));
    list2 = element3("div", "factory-alert-list");
    root.append(list2);
    signature = "";
    refresh();
  };
  return { refresh };
}
__name(createAlertPanel, "createAlertPanel");

// src/resource-zones.js
var RESOURCE_TYPES = Object.freeze([
  { kind: "iron", resource: "\u9244\u9271\u77F3", symbol: "\u9244" },
  { kind: "copper", resource: "\u9285\u9271\u77F3", symbol: "\u9285" },
  { kind: "oil", resource: "\u539F\u6CB9", symbol: "\u6CB9" },
  { kind: "chem", resource: "\u5316\u5B66\u8CC7\u6E90", symbol: "\u5316" }
]);
var MIN_SHIPPING_DISTANCE = 3;
function seededRandom(input) {
  let state2 = Number(input) >>> 0 || 1831565813;
  return () => {
    state2 ^= state2 << 13;
    state2 ^= state2 >>> 17;
    state2 ^= state2 << 5;
    return (state2 >>> 0) / 4294967296;
  };
}
__name(seededRandom, "seededRandom");
function distance(a8, b) {
  const dx = Math.max(a8.x - b.x - 1, b.x - a8.x - 1, 0);
  const dy = Math.max(a8.y - b.y - 1, b.y - a8.y - 1, 0);
  return dx + dy;
}
__name(distance, "distance");
function validateResourceZones(zones, boardSize = 24) {
  if (!Array.isArray(zones) || zones.length !== RESOURCE_TYPES.length) return false;
  const kinds = /* @__PURE__ */ new Set();
  const ship = { x: boardSize / 2 - 1, y: boardSize / 2 - 1 };
  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    if (!Number.isInteger(z.x) || !Number.isInteger(z.y) || z.x < 1 || z.y < 1 || z.x + 2 < 0 || z.y + 2 >= boardSize - 0) return false;
    if (!RESOURCE_TYPES.some((r) => r.kind === z.kind) || kinds.has(z.kind)) return false;
    kinds.add(z.kind);
    if (distance(z, ship) < MIN_SHIPPING_DISTANCE) return false;
    if (Math.abs(z.x - ship.x) <= 2 && Math.abs(z.y - ship.y) <= 2) return false;
    for (let j = 0; j < i; j++) {
      const other = zones[j];
      if (Math.abs(z.x - other.x) <= 2 && Math.abs(z.y - other.y) <= 2) return false;
    }
  }
  return true;
}
__name(validateResourceZones, "validateResourceZones");
function generateResourceZones(seed, boardSize = 24) {
  if (!Number.isInteger(boardSize) || boardSize < 12 || boardSize % 2 !== 0) throw Error("Invalid board size");
  const random = seededRandom(seed);
  const ship = { x: boardSize / 2 - 1, y: boardSize / 2 - 1 };
  const candidates = [];
  for (let y = 1; y <= boardSize - 3; y++) for (let x = 1; x <= boardSize - 3; x++) {
    const z = { x, y };
    if (distance(z, ship) < MIN_SHIPPING_DISTANCE) continue;
    if (Math.abs(z.x - ship.x) <= 2 && Math.abs(z.y - ship.y) <= 2) continue;
    candidates.push(z);
  }
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const picked = [];
  for (const z of candidates) {
    if (picked.every((v) => Math.abs(v.x - z.x) > 2 || Math.abs(v.y - z.y) > 2)) picked.push(z);
    if (picked.length === 4) break;
  }
  if (picked.length !== 4) throw Error("Unable to generate resource zones");
  const types = [...RESOURCE_TYPES];
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  const zones = picked.map((z, id) => ({ id, x: z.x, y: z.y, kind: types[id].kind, resource: types[id].resource }));
  if (!validateResourceZones(zones, boardSize)) throw Error("Generated invalid resource zones");
  return zones;
}
__name(generateResourceZones, "generateResourceZones");

// src/factory-economy-config.js
var FACTORY_ECONOMY = Object.freeze({
  rapidBuildCostMultiplier: 0.75,
  shippingPartitionCooldownSeconds: 5,
  warehouseModeSwitchCooldownSeconds: 3,
  warehouseDispatchSeconds: Object.freeze({ random: 1.3, type: 2.2, tag: 2.2, name: 3.2 }),
  warehouseCapacity: Object.freeze({ warehouseSmall: 100, warehouseLarge: 300 }),
  miningCycleSeconds: 3,
  beltCellsPerSecond: 2,
  progressUnitsPerSecond: 100,
  moduleProcessingWork: 100,
  productionBoostMultiplier: 1.5
});

// src/random.js
function nextRandom(factory2) {
  if (!factory2 || !Number.isInteger(factory2.seed))
    throw new TypeError("Missing match random seed");
  factory2.seed = Math.imul(factory2.seed, 1664525) + 1013904223 >>> 0;
  return factory2.seed / 4294967296;
}
__name(nextRandom, "nextRandom");
function randomIndex(factory2, length) {
  if (!Number.isInteger(length) || length < 1)
    throw new RangeError("Invalid random choice length");
  return Math.floor(nextRandom(factory2) * length);
}
__name(randomIndex, "randomIndex");

// src/card-recipes.js
var cardRecipes = {
  "infantry": [
    {
      "id": "card_1_infantry",
      "name": "\u6B69\u5175\u5206\u968A",
      "input": {
        "\u9244\u9271\u77F3": 1,
        "\u5316\u5B66\u8CC7\u6E90": 1
      },
      "seconds": 8,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593",
      "effect": "\u306A\u3057"
    },
    {
      "id": "card_2_infantry",
      "name": "\u8EFD\u88C5\u6B69\u5175",
      "input": {
        "\u9244\u9271\u77F3": 1
      },
      "seconds": 8,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593",
      "effect": "\u306A\u3057"
    },
    {
      "id": "card_3_infantry",
      "name": "\u91CD\u88C5\u6B69\u5175",
      "input": {
        "\u88C5\u7532\u677F": 1,
        "\u706B\u85AC": 1
      },
      "seconds": 14,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593,\u88C5\u7532",
      "effect": "\u306A\u3057"
    },
    {
      "id": "card_4_infantry",
      "name": "\u6A5F\u95A2\u9283\u73ED",
      "input": {
        "\u9244\u6750": 1,
        "\u706B\u85AC": 1
      },
      "seconds": 11,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593,\u5BFE\u6B69\u5175",
      "effect": "\u6B69\u5175\u30BF\u30B0\u3092\u6301\u3064\u5BFE\u8C61\u3078\u306E\u653B\u6483\u529B+25%\u3002"
    },
    {
      "id": "card_5_infantry",
      "name": "\u72D9\u6483\u73ED",
      "input": {
        "\u9244\u6750": 1,
        "\u9285\u7DDA": 1,
        "\u706B\u85AC": 1
      },
      "seconds": 14,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593",
      "effect": "\u652F\u63F4\u30BF\u30B0\u3092\u6301\u3064\u5BFE\u8C61\u3078\u306E\u653B\u6483\u529B+50%\u3002\u30BF\u30FC\u30B2\u30C3\u30C8\u512A\u5148\u9806\u4F4D\u306F\u5909\u3048\u306A\u3044\u3002"
    },
    {
      "id": "card_6_infantry",
      "name": "\u885B\u751F\u5175",
      "input": {
        "\u9244\u6750": 1,
        "\u85AC\u5264": 1
      },
      "seconds": 11,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593,\u652F\u63F4",
      "effect": "2\u79D2\u3054\u3068\u306B\u96A3\u63A5\u3059\u308B\u751F\u5B58\u4E2D\u306E\u5473\u65B9\u306E\u3046\u3061\u73FE\u5728HP\u304C\u6700\u3082\u4F4E\u30441\u4F53\u309212\u56DE\u5FA9\uFF08\u540C\u5024\u306F\u30E9\u30F3\u30C0\u30E0\uFF09\u3002"
    },
    {
      "id": "card_7_infantry",
      "name": "\u91CE\u6226\u6307\u63EE\u5B98",
      "input": {
        "\u9244\u6750": 1,
        "\u9285\u7DDA": 1
      },
      "seconds": 11,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593,\u652F\u63F4",
      "effect": "\u96A3\u63A5\u3059\u308B\u5473\u65B9\u30E6\u30CB\u30C3\u30C8\u306E\u653B\u6483\u529B+15%\u3002\u81EA\u8EAB\u306F\u542B\u307E\u306A\u3044\u3002"
    },
    {
      "id": "card_8_infantry",
      "name": "\u88DC\u7D66\u73ED",
      "input": {
        "\u9244\u6750": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 11,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593,\u652F\u63F4",
      "effect": "\u540C\u5217\u306E\u5473\u65B9\u30E6\u30CB\u30C3\u30C8\u306E\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6+20%\u3002"
    },
    {
      "id": "card_9_infantry",
      "name": "\u706B\u708E\u653E\u5C04\u73ED",
      "input": {
        "\u9244\u6750": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 11,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593,\u5BFE\u6B69\u5175",
      "effect": "\u901A\u5E38\u653B\u6483\u306E\u5BFE\u8C61\u3078100%\u3001\u305D\u306E\u5BFE\u8C61\u306E\u5DE6\u53F3\u306B\u3044\u308B\u6575\u30E6\u30CB\u30C3\u30C8\u307850%\u306E\u653B\u6483\u529B\u3067\u540C\u6642\u653B\u6483\u3002"
    },
    {
      "id": "card_10_infantry",
      "name": "\u7A81\u6483\u73ED",
      "input": {
        "\u9244\u6750": 1,
        "\u706B\u85AC": 1
      },
      "seconds": 11,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593",
      "effect": "\u81EA\u5206\u306E\u653B\u6483\u3067\u6575\u524D\u885B\u3092\u6483\u7834\u3059\u308B\u30683\u79D2\u9593\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6+100%\u3002\u518D\u767A\u52D5\u6642\u306F\u6B8B\u308A\u6642\u9593\u30923\u79D2\u3078\u66F4\u65B0\u3002"
    },
    {
      "id": "card_11_infantry",
      "name": "\u6F5C\u5165\u73ED",
      "input": {
        "\u9285\u7DDA": 1,
        "\u6A39\u8102": 1,
        "\u706B\u85AC": 1
      },
      "seconds": 14,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593,\u7279\u6B8A",
      "effect": "\u540C\u5217\u306E\u6575\u5F8C\u885B\u3092\u512A\u5148\u3002\u5F8C\u885B\u304C\u3044\u306A\u3051\u308C\u3070\u524D\u885B\u3001\u53CC\u65B9\u3044\u306A\u3051\u308C\u3070\u6575\u672C\u4F53\u3092\u653B\u6483\u3002"
    },
    {
      "id": "card_12_infantry",
      "name": "\u5BFE\u6226\u8ECA\u73ED",
      "input": {
        "\u9244\u6750": 1,
        "\u706B\u85AC": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 11,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u6B69\u5175,\u4EBA\u9593,\u5BFE\u88C5\u7532",
      "effect": "\u8ECA\u4E21\u30BF\u30B0\u3092\u6301\u3064\u5BFE\u8C61\u3078\u306E\u653B\u6483\u529B+250%\u3002"
    },
    {
      "id": "card_13_infantry",
      "name": "\u5BFE\u6B69\u5175\u9283\u5EA7",
      "input": {
        "\u9244\u6750": 1,
        "\u706B\u85AC": 1
      },
      "seconds": 11,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u5175\u5668,\u6A5F\u68B0,\u5BFE\u6B69\u5175",
      "effect": "\u6B69\u5175\u30BF\u30B0\u3092\u6301\u3064\u5BFE\u8C61\u3078\u306E\u653B\u6483\u529B+100%\u3001\u8ECA\u4E21\u30BF\u30B0\u3092\u6301\u3064\u5BFE\u8C61\u3078\u306E\u653B\u6483\u529B-60%\u3002"
    }
  ],
  "vehicle": [
    {
      "id": "card_1_vehicle",
      "name": "\u6574\u5099\u8ECA\u4E21",
      "input": {
        "\u9244\u6750": 1,
        "\u96FB\u5B50\u90E8\u54C1": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 14,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u8ECA\u4E21,\u6A5F\u68B0,\u652F\u63F4",
      "effect": "1\u79D2\u3054\u3068\u306B\u96A3\u63A5\u3059\u308B\u8ECA\u4E21\u30BF\u30B0\u306E\u5473\u65B9\u5168\u54E1\u306EHP\u30926\u56DE\u5FA9\u3002"
    },
    {
      "id": "card_2_vehicle",
      "name": "\u8EFD\u6226\u8ECA",
      "input": {
        "\u9244\u6750": 2,
        "\u88C5\u7532\u677F": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 14,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u8ECA\u4E21,\u6A5F\u68B0,\u88C5\u7532",
      "effect": "\u306A\u3057"
    },
    {
      "id": "card_3_vehicle",
      "name": "\u91CD\u6226\u8ECA",
      "input": {
        "\u5F37\u5316\u88C5\u7532": 2,
        "\u63A8\u9032\u88C5\u7F6E": 1,
        "\u9AD8\u6027\u80FD\u5F3E\u85AC": 1
      },
      "seconds": 20,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u8ECA\u4E21,\u6A5F\u68B0,\u88C5\u7532",
      "effect": "\u81EA\u8EAB\u306E\u88AB\u30C0\u30E1\u30FC\u30B8\u8EFD\u6E1B+15%\u3002"
    },
    {
      "id": "card_4_vehicle",
      "name": "\u81EA\u8D70\u7832",
      "input": {
        "\u7CBE\u5BC6\u6A5F\u68B0": 1,
        "\u9AD8\u6027\u80FD\u5F3E\u85AC": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 17,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u8ECA\u4E21,\u6A5F\u68B0,\u7832\u5175",
      "effect": "\u540C\u5217\u306E\u6575\u524D\u885B\u30FB\u5F8C\u885B\u306E\u53CC\u65B9\u3078\u901A\u5E38\u653B\u6483\u3002\u4E21\u65B9\u4E0D\u5728\u6642\u306E\u307F\u6575\u672C\u4F53\u3092\u653B\u6483\u3002"
    },
    {
      "id": "card_5_vehicle",
      "name": "\u9632\u885B\u6307\u63EE\u8ECA",
      "input": {
        "\u5F37\u5316\u88C5\u7532": 1,
        "\u5236\u5FA1\u88C5\u7F6E": 1
      },
      "seconds": 17,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u8ECA\u4E21,\u6A5F\u68B0,\u652F\u63F4",
      "effect": "\u96A3\u63A5\u3059\u308B\u5473\u65B9\u30E6\u30CB\u30C3\u30C8\u306E\u88AB\u30C0\u30E1\u30FC\u30B8\u8EFD\u6E1B+12%\u3002\u81EA\u8EAB\u306F\u542B\u307E\u306A\u3044\u3002"
    }
  ],
  "special": [
    {
      "id": "card_1_special",
      "name": "\u96FB\u5B50\u6226\u8ECA\u4E21",
      "input": {
        "\u5236\u5FA1\u88C5\u7F6E": 1,
        "\u7CBE\u5BC6\u6A5F\u68B0": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 17,
      "cardType": "\u30E6\u30CB\u30C3\u30C8",
      "tags": "\u8ECA\u4E21,\u6A5F\u68B0,\u96FB\u5B50,\u652F\u63F4",
      "effect": "\u540C\u5217\u306E\u6575\u524D\u885B\u30FB\u5F8C\u885B\u306E\u3046\u3061\u3001\u6A5F\u68B0\u307E\u305F\u306F\u8ECA\u4E21\u30BF\u30B0\u3092\u6301\u3064\u5168\u30E6\u30CB\u30C3\u30C8\u306E\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6-35%\u3002"
    },
    {
      "id": "card_2_special",
      "name": "\u8EFD\u5EA6EMP",
      "input": {
        "\u96FB\u5B50\u90E8\u54C1": 1,
        "\u5316\u5B66\u8CC7\u6E90": 1
      },
      "seconds": 11,
      "cardType": "\u88DC\u52A9",
      "tags": "\u30E1\u30BF\u59A8\u5BB3",
      "effect": "\u6A5F\u68B0\u307E\u305F\u306F\u8ECA\u4E21\u30BF\u30B0\u3092\u6301\u3064\u6575\u30E6\u30CB\u30C3\u30C81\u4F53\u306E\u901A\u5E38\u653B\u6483\u30EA\u30ED\u30FC\u30C9\u30924\u79D2\u505C\u6B62\u3002"
    }
  ],
  "support": [
    {
      "id": "card_1_support",
      "name": "\u8CC7\u6750\u8ABF\u9054",
      "input": {
        "\u9244\u9271\u77F3": 1
      },
      "seconds": 8,
      "cardType": "\u88DC\u52A9",
      "tags": "\u7D4C\u6E08",
      "effect": "\u5EFA\u7BC9\u8CC7\u6750\u309225\u7372\u5F97\u3002"
    },
    {
      "id": "card_2_support",
      "name": "\u7DCA\u6025\u8CC7\u6750\u8ABF\u9054",
      "input": {
        "\u539F\u6CB9": 1
      },
      "seconds": 8,
      "cardType": "\u88DC\u52A9",
      "tags": "\u7D4C\u6E08",
      "effect": "\u5EFA\u7BC9\u8CC7\u6750\u309218\u7372\u5F97\u3057\u30015\u79D2\u9593\u3001\u81EA\u52D5\u5EFA\u7BC9\u8CC7\u6750\u5897\u52A0\u901F\u5EA6+20%\u3002\u540C\u4E00\u6642\u9650\u52B9\u679C\u306E\u518D\u4F7F\u7528\u306F\u6642\u9593\u66F4\u65B0\u306E\u307F\u3002"
    },
    {
      "id": "card_3_support",
      "name": "\u5927\u898F\u6A21\u8ABF\u9054",
      "input": {
        "\u9244\u6750": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 11,
      "cardType": "\u88DC\u52A9",
      "tags": "\u7D4C\u6E08",
      "effect": "\u5EFA\u7BC9\u8CC7\u6750\u309255\u7372\u5F97\u3002"
    },
    {
      "id": "card_4_support",
      "name": "\u7A81\u8CAB\u5DE5\u4E8B",
      "input": {
        "\u9285\u9271\u77F3": 1
      },
      "seconds": 8,
      "cardType": "\u88DC\u52A9",
      "tags": "\u7D4C\u6E08",
      "effect": "\u6B21\u306B\u5EFA\u8A2D\u3059\u308B\u65BD\u8A2D\u306E\u5EFA\u7BC9\u8CC7\u6750\u6D88\u8CBB-25%\u3002\u5EFA\u8A2D\u307E\u3067\u6301\u7D9A\u3001\u91CD\u8907\u3057\u306A\u3044\u3002"
    },
    {
      "id": "card_5_support",
      "name": "\u751F\u7523\u52A0\u901F",
      "input": {
        "\u71C3\u6599": 1,
        "\u9285\u7DDA": 1
      },
      "seconds": 11,
      "cardType": "\u88DC\u52A9",
      "tags": "\u5DE5\u5834\u652F\u63F4",
      "effect": "\u6307\u5B9A\u3057\u305F\u52A0\u5DE5\u7089\u30FB\u7D44\u7ACB\u52A0\u5DE5\u6A5F\u30FB\u30AB\u30FC\u30C9\u88FD\u9020\u5DE5\u5834\u30FB\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u51E6\u7406\u901F\u5EA6+50%\u300112\u79D2\u3002"
    },
    {
      "id": "card_6_support",
      "name": "\u7DCA\u6025\u642C\u9001",
      "input": {
        "\u9285\u7DDA": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 11,
      "cardType": "\u88DC\u52A9",
      "tags": "\u7269\u6D41",
      "effect": "\u81EA\u8ECD\u306E\u5168\u5009\u5EAB\u304B\u3089\u4EFB\u610F\u306E\u30AB\u30FC\u30C91\u679A\u3092\u9078\u3073\u3001\u51FA\u8377\u533A\u753B\u3092\u7121\u8996\u3057\u3066\u624B\u672D\u306E\u6700\u5C0F\u756A\u53F7\u306E\u7A7A\u304D\u30B9\u30ED\u30C3\u30C8\u3078\u76F4\u63A5\u79FB\u3059\u3002\u7A7A\u304D\u304C\u306A\u3051\u308C\u3070\u4E0D\u767A\u3002"
    },
    {
      "id": "card_7_support",
      "name": "\u5FDC\u6025\u51E6\u7F6E",
      "input": {
        "\u85AC\u5264": 1
      },
      "seconds": 8,
      "cardType": "\u88DC\u52A9",
      "tags": "\u6226\u95D8\u652F\u63F4",
      "effect": "\u751F\u5B58\u4E2D\u306E\u5473\u65B9\u30E6\u30CB\u30C3\u30C81\u4F53\u306EHP\u309250\u56DE\u5FA9\u3002"
    },
    {
      "id": "card_8_support",
      "name": "\u96C6\u4E2D\u7832\u6483",
      "input": {
        "\u9244\u6750": 1,
        "\u706B\u85AC": 1,
        "\u9285\u7DDA": 1
      },
      "seconds": 14,
      "cardType": "\u88DC\u52A9",
      "tags": "\u653B\u6483",
      "effect": "\u4EFB\u610F\u306E\u6575\u30E6\u30CB\u30C3\u30C81\u4F53\u307860\u78BA\u5B9A\u30C0\u30E1\u30FC\u30B8\u3002"
    },
    {
      "id": "card_9_support",
      "name": "\u5236\u5727\u5C04\u6483",
      "input": {
        "\u5316\u5B66\u8CC7\u6E90": 1
      },
      "seconds": 8,
      "cardType": "\u88DC\u52A9",
      "tags": "\u59A8\u5BB3",
      "effect": "\u6575\u30E6\u30CB\u30C3\u30C81\u4F53\u306E\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6-40%\u30015\u79D2\u3002"
    },
    {
      "id": "card_10_support",
      "name": "\u7159\u5E55",
      "input": {
        "\u85AC\u5264": 1
      },
      "seconds": 8,
      "cardType": "\u88DC\u52A9",
      "tags": "\u9632\u5FA1",
      "effect": "\u6307\u5B9A\u5217\u306E\u5473\u65B9\u30E6\u30CB\u30C3\u30C8\u306E\u88AB\u30C0\u30E1\u30FC\u30B8\u8EFD\u6E1B+30%\u30016\u79D2\u3002\u540C\u4E00\u52B9\u679C\u306E\u518D\u4F7F\u7528\u306F\u6642\u9593\u66F4\u65B0\u306E\u307F\u3002"
    },
    {
      "id": "card_11_support",
      "name": "\u518D\u914D\u7F6E\u547D\u4EE4",
      "input": {
        "\u9285\u7DDA": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 11,
      "cardType": "\u88DC\u52A9",
      "tags": "\u6226\u8853",
      "effect": "\u5473\u65B9\u30E6\u30CB\u30C3\u30C81\u4F53\u3092\u4EFB\u610F\u306E\u7A7A\u304D\u30B9\u30ED\u30C3\u30C8\u3078\u79FB\u52D5\u3057\u3001\u30EA\u30ED\u30FC\u30C9\u3092\u6700\u521D\u304B\u3089\u958B\u59CB\u3059\u308B\u3002"
    },
    {
      "id": "card_12_support",
      "name": "\u524D\u7DDA\u4EA4\u4EE3",
      "input": {
        "\u9285\u9271\u77F3": 1
      },
      "seconds": 8,
      "cardType": "\u88DC\u52A9",
      "tags": "\u6226\u8853",
      "effect": "\u540C\u5217\u306E\u5473\u65B9\u524D\u885B\u30FB\u5F8C\u885B\u304C\u4E21\u65B9\u5B58\u5728\u3059\u308B\u3068\u304D\u4F4D\u7F6E\u4EA4\u63DB\u3002\u30E6\u30CB\u30C3\u30C8\u56FA\u6709\u306E\u72B6\u614B\u3092\u4FDD\u6301\u3057\u3001\u4F4D\u7F6E\u4F9D\u5B58\u306E\u652F\u63F4\u306F\u5373\u6642\u518D\u5224\u5B9A\u3002"
    },
    {
      "id": "card_13_support",
      "name": "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8",
      "input": {
        "\u706B\u85AC": 1,
        "\u71C3\u6599": 1
      },
      "seconds": 11,
      "cardType": "\u88DC\u52A9",
      "tags": "\u30E1\u30BF\u653B\u6483",
      "effect": "\u4EFB\u610F\u306E\u6575\u30E6\u30CB\u30C3\u30C81\u4F53\u306B\u3001\u8ECA\u4E21\u30BF\u30B0\u304C\u3042\u308C\u3070120\u3001\u305D\u308C\u4EE5\u5916\u306A\u308920\u78BA\u5B9A\u30C0\u30E1\u30FC\u30B8\u3002"
    },
    {
      "id": "card_14_support",
      "name": "\u5BFE\u6B69\u5175\u7206\u6483",
      "input": {
        "\u706B\u85AC": 1,
        "\u539F\u6CB9": 1
      },
      "seconds": 11,
      "cardType": "\u88DC\u52A9",
      "tags": "\u30E1\u30BF\u653B\u6483",
      "effect": "\u4EFB\u610F\u306E\u6575\u30E6\u30CB\u30C3\u30C81\u4F53\u306B\u3001\u6B69\u5175\u30BF\u30B0\u304C\u3042\u308C\u307080\u3001\u305D\u308C\u4EE5\u5916\u306A\u308915\u78BA\u5B9A\u30C0\u30E1\u30FC\u30B8\u3002"
    }
  ]
};

// src/warehouse-policy.js
var definitions = Object.values(cardRecipes).flat();
var byName = new Map(definitions.map((recipe2) => [recipe2.name, recipe2]));
var WAREHOUSE_TYPES = Object.freeze([
  { id: "unit", label: "\u30E6\u30CB\u30C3\u30C8" },
  { id: "support", label: "\u88DC\u52A9" },
  { id: "other", label: "\u305D\u306E\u4ED6" }
]);
function warehouseCardType(name) {
  const type = byName.get(name)?.cardType;
  return type === "\u30E6\u30CB\u30C3\u30C8" ? "unit" : type === "\u88DC\u52A9" ? "support" : "other";
}
__name(warehouseCardType, "warehouseCardType");
function warehouseMatches(item, mode, filter) {
  if (mode === "paused")
    return false;
  if (mode === "random")
    return true;
  if (mode === "type")
    return warehouseCardType(item.name) === filter;
  if (mode === "name")
    return item.name === filter;
  if (mode === "tag")
    return (byName.get(item.name)?.tags || "").split(",").map((x) => x.trim()).includes(filter);
  return false;
}
__name(warehouseMatches, "warehouseMatches");
function warehouseModeLabel(mode, filter) {
  if (mode === "paused")
    return "\u51FA\u8377\u505C\u6B62\u4E2D";
  if (mode === "random")
    return "\u3059\u3079\u3066\u306E\u30AB\u30FC\u30C9";
  if (mode === "type")
    return `${WAREHOUSE_TYPES.find((t) => t.id === filter)?.label || "\u672A\u9078\u629E"}\u306E\u307F`;
  if (mode === "name")
    return `${filter || "\u672A\u9078\u629E"}\uFF08\u5F37\u5316\u3092\u554F\u308F\u306A\u3044\uFF09`;
  if (mode === "tag")
    return `\u65E7\u30BF\u30B0\uFF1A${filter || "\u672A\u9078\u629E"}`;
  return "\u8A2D\u5B9A\u306A\u3057";
}
__name(warehouseModeLabel, "warehouseModeLabel");

// src/facility-catalog.js
var catalog = {
  iron: { name: "\u9244\u9271\u77F3\u63A1\u96C6", size: [2, 2], cost: 12, resource: "\u9244\u9271\u77F3" },
  copper: { name: "\u9285\u9271\u77F3\u63A1\u96C6", size: [2, 2], cost: 12, resource: "\u9285\u9271\u77F3" },
  oil: { name: "\u539F\u6CB9\u63A1\u96C6", size: [2, 2], cost: 12, resource: "\u539F\u6CB9" },
  chem: { name: "\u5316\u5B66\u8CC7\u6E90\u63A1\u96C6", size: [2, 2], cost: 12, resource: "\u5316\u5B66\u8CC7\u6E90" },
  smelter: { name: "\u52A0\u5DE5\u7089", size: [1, 1], cost: 20 },
  assembler: { name: "\u7D44\u7ACB\u52A0\u5DE5\u6A5F", size: [2, 2], cost: 32 },
  infantry: { name: "\u6B69\u5175\u30FB\u8EFD\u5175\u5668\u5DE5\u5834", size: [3, 2], cost: 50 },
  vehicle: { name: "\u8ECA\u4E21\u30FB\u91CD\u5DE5\u696D\u5DE5\u5834", size: [3, 3], cost: 75 },
  special: { name: "\u96FB\u5B50\u30FB\u7279\u6B8A\u5DE5\u5834", size: [3, 2], cost: 55 },
  support: { name: "\u88DC\u52A9\u30FB\u8ECD\u9700\u5DE5\u5834", size: [3, 2], cost: 50 },
  warehouseSmall: { name: "\u5C0F\u578B\u5009\u5EAB", size: [1, 1], cost: 25 },
  warehouseLarge: { name: "\u5927\u578B\u5009\u5EAB", size: [2, 2], cost: 60 },
  moduleAttack: { name: "\u653B\u6483\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB", size: [1, 1], cost: 35, module: "attack" },
  moduleHP: { name: "\u8010\u4E45\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB", size: [1, 1], cost: 35, module: "hp" },
  moduleReload: { name: "\u88C5\u586B\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB", size: [1, 1], cost: 35, module: "reload" }
};

// src/production-catalog.js
var baseRecipes = {
  smelter: [
    { id: "iron_bar", name: "\u9244\u6750", input: { "\u9244\u9271\u77F3": 1 }, seconds: 3 },
    { id: "armor", name: "\u88C5\u7532\u677F", input: { "\u9244\u9271\u77F3": 1 }, seconds: 4 },
    { id: "wire", name: "\u9285\u7DDA", input: { "\u9285\u9271\u77F3": 1 }, seconds: 3 },
    { id: "electronics", name: "\u96FB\u5B50\u90E8\u54C1", input: { "\u9285\u9271\u77F3": 1 }, seconds: 4 },
    { id: "fuel", name: "\u71C3\u6599", input: { "\u539F\u6CB9": 1 }, seconds: 3 },
    { id: "resin", name: "\u6A39\u8102", input: { "\u539F\u6CB9": 1 }, seconds: 4 },
    { id: "gunpowder", name: "\u706B\u85AC", input: { "\u5316\u5B66\u8CC7\u6E90": 1 }, seconds: 3 },
    { id: "medicine", name: "\u85AC\u5264", input: { "\u5316\u5B66\u8CC7\u6E90": 1 }, seconds: 4 }
  ],
  assembler: [
    { id: "precision", name: "\u7CBE\u5BC6\u6A5F\u68B0", input: { "\u9244\u6750": 1, "\u9285\u7DDA": 1 }, seconds: 6 },
    { id: "reinforced", name: "\u5F37\u5316\u88C5\u7532", input: { "\u88C5\u7532\u677F": 1, "\u6A39\u8102": 1 }, seconds: 6 },
    { id: "controller", name: "\u5236\u5FA1\u88C5\u7F6E", input: { "\u96FB\u5B50\u90E8\u54C1": 1, "\u6A39\u8102": 1 }, seconds: 6 },
    { id: "ammo", name: "\u9AD8\u6027\u80FD\u5F3E\u85AC", input: { "\u9244\u6750": 1, "\u706B\u85AC": 1 }, seconds: 6 },
    { id: "propulsion", name: "\u63A8\u9032\u88C5\u7F6E", input: { "\u9244\u6750": 1, "\u71C3\u6599": 1 }, seconds: 6 }
  ]
};
var recipes = { ...baseRecipes, ...cardRecipes };

// src/factory-geometry.js
var footprint = /* @__PURE__ */ __name((kind, rot) => {
  const [w, h] = catalog[kind].size;
  return rot % 2 ? [h, w] : [w, h];
}, "footprint");
var within = /* @__PURE__ */ __name((x, y, a8, b, w, h) => x >= a8 && y >= b && x < a8 + w && y < b + h, "within");
var bounds = /* @__PURE__ */ __name((b) => {
  const [w, h] = footprint(b.kind, b.rotation);
  return { x: b.x, y: b.y, w, h };
}, "bounds");
var owns = /* @__PURE__ */ __name((b, x, y) => {
  const p = bounds(b);
  return within(x, y, p.x, p.y, p.w, p.h);
}, "owns");
var dir = /* @__PURE__ */ __name((r) => [[1, 0], [0, 1], [-1, 0], [0, -1]][r % 4], "dir");
function buildingAt(s4, x, y) {
  return s4.buildings.find((b) => owns(b, x, y));
}
__name(buildingAt, "buildingAt");
function beltAt(s4, x, y) {
  return s4.belts.find((b) => b.x === x && b.y === y);
}
__name(beltAt, "beltAt");

// src/factory-items.js
var inventoryCount = /* @__PURE__ */ __name((b, name) => Object.entries(b.inventory).reduce((sum, [key4, count3]) => sum + (decodeItem(key4).name === name ? count3 : 0), 0), "inventoryCount");
var itemName = /* @__PURE__ */ __name((v) => typeof v === "string" ? v : v?.name, "itemName");
var itemMods = /* @__PURE__ */ __name((v) => typeof v === "string" ? [] : v?.mods || [], "itemMods");
var encodeItem = /* @__PURE__ */ __name((v) => JSON.stringify(typeof v === "string" ? { name: v, mods: [] } : v), "encodeItem");
var decodeItem = /* @__PURE__ */ __name((k) => {
  try {
    const v = JSON.parse(k);
    return v && v.name ? v : { name: k, mods: [] };
  } catch {
    return { name: k, mods: [] };
  }
}, "decodeItem");
var isUnit = /* @__PURE__ */ __name((name) => Object.values(cardRecipes).flat().some((r) => r.name === name && r.cardType === "\u30E6\u30CB\u30C3\u30C8"), "isUnit");
function warehouseStock(b) {
  return Object.entries(b.inventory).filter(([, n]) => n > 0).map(([key4, n]) => ({ item: decodeItem(key4), count: n, key: key4 }));
}
__name(warehouseStock, "warehouseStock");
function handReceive(s4, item) {
  const i = s4.hand.findIndex((x) => x === null);
  if (i < 0) return false;
  s4.hand[i] = item;
  s4.shipped.push(item);
  return true;
}
__name(handReceive, "handReceive");
function useHand(s4, index) {
  if (!Number.isInteger(index) || index < 0 || index >= s4.hand.length || !s4.hand[index]) return false;
  s4.hand[index] = null;
  return true;
}
__name(useHand, "useHand");

// src/factory-shipping.js
var SHIP_X = 11;
var SHIP_Y = 11;
function setShippingGroups(s4, groups) {
  const flat = groups.flat().sort((a8, b) => a8 - b);
  if (flat.join(",") !== "0,1,2,3" || groups.some((g) => !g.length || !g.every((n) => n >= 0 && n < 4))) return "\u533A\u753B\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059";
  for (const g of groups) {
    const reached = /* @__PURE__ */ new Set([g[0]]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const c of g) if (!reached.has(c) && [...reached].some((v) => Math.abs(Math.floor(v / 2) - Math.floor(c / 2)) + Math.abs(v % 2 - c % 2) === 1)) {
        reached.add(c);
        changed = true;
      }
    }
    if (reached.size !== g.length) return "\u5BFE\u89D2\u306E\u98DB\u3073\u5730\u533A\u753B\u306F\u4F5C\u308C\u307E\u305B\u3093";
  }
  if (s4.shippingCooldown > 0) return "\u533A\u753B\u5909\u66F4\u306E\u30AF\u30FC\u30EB\u30BF\u30A4\u30E0\u4E2D\u3067\u3059";
  s4.shippingGroups = groups.map((g) => [...g]);
  s4.shippingCooldown = FACTORY_ECONOMY.shippingPartitionCooldownSeconds;
  return null;
}
__name(setShippingGroups, "setShippingGroups");
var cellSlots = [[0, 1], [2, 3], [6, 7], [4, 5]];
function shippingCell(s4, x, y, item) {
  const c = (y - SHIP_Y) * 2 + (x - SHIP_X);
  if (c < 0 || c > 3) return false;
  const group2 = s4.shippingGroups.find((g) => g.includes(c)) || [0, 1, 2, 3];
  const slots2 = group2.flatMap((i) => cellSlots[i]).sort((a8, b) => a8 - b);
  const dest = slots2.find((i) => s4.hand[i] === null);
  if (dest === void 0) return false;
  s4.hand[dest] = item;
  s4.shipped.push(item);
  return true;
}
__name(shippingCell, "shippingCell");

// src/factory-simulation.js
var has = /* @__PURE__ */ __name((b, r) => Object.entries(r.input).every(([k, n]) => inventoryCount(b, k) >= n), "has");
function outbound(s4, b, item) {
  const p = bounds(b), v = dir(b.rotation);
  const output = [];
  if (catalog[b.kind].resource) {
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      for (let i = 0; i < (dx !== 0 ? p.h : p.w); i++) {
        const x = dx === 1 ? p.x + p.w : dx === -1 ? p.x - 1 : p.x + i;
        const y = dy === 1 ? p.y + p.h : dy === -1 ? p.y - 1 : p.y + i;
        const bt2 = beltAt(s4, x, y);
        if (bt2) output.push(bt2);
      }
    }
    const count3 = output.length;
    for (let j = 0; j < count3; j++) {
      const bt2 = output[(b.dispatched + j) % count3];
      if (!bt2.item) {
        b.dispatched = (b.dispatched + j + 1) % count3;
        bt2.item = item;
        bt2.phase = 0;
        return true;
      }
    }
    return false;
  }
  for (let i = 0; i < (v[0] !== 0 ? p.h : p.w); i++) {
    const x = v[0] === 1 ? p.x + p.w : v[0] === -1 ? p.x - 1 : p.x + i;
    const y = v[1] === 1 ? p.y + p.h : v[1] === -1 ? p.y - 1 : p.y + i;
    const bt2 = beltAt(s4, x, y);
    if (bt2 && !bt2.item) output.push(bt2);
  }
  if (!output.length) return false;
  const bt = output[b.dispatched % output.length];
  b.dispatched++;
  bt.item = item;
  bt.phase = 0;
  return true;
}
__name(outbound, "outbound");
function chooseWarehouse(s4, b) {
  const available = warehouseStock(b).filter(({ item }) => warehouseMatches(item, b.warehouseMode, b.warehouseFilter));
  const total = available.reduce((n, a8) => n + a8.count, 0);
  if (!total) return null;
  let roll = Math.floor(nextRandom(s4) * total);
  for (const entry of available) {
    if (roll < entry.count) return entry.key;
    roll -= entry.count;
  }
  return null;
}
__name(chooseWarehouse, "chooseWarehouse");
function dispatchWarehouse(s4, b, dt) {
  if (b.warehouseMode === "paused") return;
  b.warehouseClock += dt;
  if (b.warehouseCool > 0) {
    b.warehouseCool = Math.max(0, b.warehouseCool - dt);
    return;
  }
  const delay = FACTORY_ECONOMY.warehouseDispatchSeconds[b.warehouseMode];
  if (!delay || b.warehouseClock < delay) return;
  const key4 = chooseWarehouse(s4, b);
  if (key4 === null) return;
  if (outbound(s4, b, decodeItem(key4))) {
    b.inventory[key4]--;
    b.warehouseClock = 0;
  }
}
__name(dispatchWarehouse, "dispatchWarehouse");
function runBuildings(s4, dt) {
  for (const b of s4.buildings) {
    if (catalog[b.kind].module) {
      if (b.output) {
        if (outbound(s4, b, b.output)) {
          b.output = null;
          b.moduleInput = null;
          b.moduleResult = null;
        } else continue;
      }
      const stock5 = Object.entries(b.inventory).find(([key5, n]) => n > 0);
      if (!stock5) {
        b.progress = 0;
        continue;
      }
      const [key4] = stock5, item = decodeItem(key4), mod = catalog[b.kind].module;
      b.moduleInput = item;
      b.moduleResult = isUnit(item.name) && !item.mods.includes(mod) ? { name: item.name, mods: [...item.mods, mod] } : item;
      b.progress += dt * FACTORY_ECONOMY.progressUnitsPerSecond * (b.fastUntil > s4.tick ? FACTORY_ECONOMY.productionBoostMultiplier : 1);
      if (b.progress >= FACTORY_ECONOMY.moduleProcessingWork) {
        b.inventory[key4]--;
        b.output = b.moduleResult;
        b.progress = 0;
      }
      continue;
    }
    if (b.kind.startsWith("warehouse")) {
      dispatchWarehouse(s4, b, dt);
      continue;
    }
    if (catalog[b.kind].resource) {
      b.cycle += dt;
      if (b.cycle >= FACTORY_ECONOMY.miningCycleSeconds) {
        if (outbound(s4, b, catalog[b.kind].resource)) {
          b.cycle -= FACTORY_ECONOMY.miningCycleSeconds;
        } else b.cycle = FACTORY_ECONOMY.miningCycleSeconds;
      }
      continue;
    }
    const list2 = recipes[b.kind];
    if (!list2) continue;
    if (b.output) {
      if (outbound(s4, b, b.output)) b.output = null;
      else continue;
    }
    let rec = list2.find((r) => r.id === b.recipe);
    if (b.mode === "auto" && !rec) {
      rec = list2.find((r) => has(b, r));
      if (rec) b.recipe = rec.id;
    }
    if (!rec || !has(b, rec)) {
      b.progress = 0;
      continue;
    }
    b.progress += dt * FACTORY_ECONOMY.progressUnitsPerSecond * (b.fastUntil > s4.tick ? FACTORY_ECONOMY.productionBoostMultiplier : 1);
    if (b.progress >= rec.seconds * FACTORY_ECONOMY.progressUnitsPerSecond) {
      for (const [k, n] of Object.entries(rec.input)) {
        let left = n;
        for (const key4 of Object.keys(b.inventory)) {
          if (decodeItem(key4).name !== k) continue;
          const take = Math.min(left, b.inventory[key4]);
          b.inventory[key4] -= take;
          left -= take;
          if (left === 0) break;
        }
      }
      b.output = { name: rec.name, mods: [] };
      b.progress = 0;
    }
  }
}
__name(runBuildings, "runBuildings");
function routeBelts(s4, dt) {
  const byId4 = new Map(s4.belts.map((b) => [b.id, b]));
  for (const b of s4.belts) b.phase = Math.min(1, b.phase + dt * FACTORY_ECONOMY.beltCellsPerSecond);
  const intents = [];
  for (const b of s4.belts) {
    if (!b.item || b.phase < 1) continue;
    for (let j = 0; j < b.next.length; j++) {
      const ix = (b.turn + j) % b.next.length, target3 = byId4.get(b.next[ix]);
      if (target3 && !target3.item) {
        intents.push({ from: b, to: target3, item: b.item, ix });
        break;
      }
    }
  }
  const incoming = /* @__PURE__ */ new Map();
  for (const intent of intents) {
    const k = intent.to.id;
    if (!incoming.has(k)) incoming.set(k, []);
    incoming.get(k).push(intent);
  }
  for (const [toId, candidates] of incoming) {
    const target3 = byId4.get(toId);
    if (!target3 || target3.item) continue;
    const order = target3.previous || [];
    const start = target3.mergeTurn || 0;
    const sorted = candidates.sort((a8, b) => (order.indexOf(a8.from.id) - start + order.length) % Math.max(1, order.length) - (order.indexOf(b.from.id) - start + order.length) % Math.max(1, order.length));
    const m = sorted.find((q) => q.from.item);
    if (!m) continue;
    target3.item = m.item;
    target3.phase = 0;
    m.from.item = null;
    m.from.phase = 0;
    m.from.turn = (m.ix + 1) % Math.max(1, m.from.next.length);
    target3.mergeTurn = (order.indexOf(m.from.id) + 1) % Math.max(1, order.length);
  }
  for (const b of s4.belts) {
    if (!b.item || b.phase < 1 || b.next.length) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => within(b.x + dx, b.y + dy, 11, 11, 2, 2))) {
      const adjacent = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [b.x + dx, b.y + dy]).filter(([x, y]) => within(x, y, 11, 11, 2, 2));
      if (adjacent.some(([x, y]) => shippingCell(s4, x, y, b.item))) {
        b.item = null;
        b.phase = 0;
      }
      continue;
    }
    const neighbours = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let k = 0; k < 4; k++) {
      const [dx, dy] = neighbours[k], candidate = buildingAt(s4, b.x + dx, b.y + dy);
      if (!candidate || catalog[candidate.kind].resource) continue;
      const p = bounds(candidate), f = dir(candidate.rotation);
      if (!candidate.kind.startsWith("warehouse") && (f[0] && dx !== f[0] || f[1] && dy !== f[1])) continue;
      if (!candidate.kind.startsWith("warehouse") && (f[0] === 1 && b.x !== p.x - 1 || f[0] === -1 && b.x !== p.x + p.w || f[1] === 1 && b.y !== p.y - 1 || f[1] === -1 && b.y !== p.y + p.h)) continue;
      if (candidate.kind.startsWith("warehouse") && (f[0] === 1 && b.x === p.x + p.w || f[0] === -1 && b.x === p.x - 1 || f[1] === 1 && b.y === p.y + p.h || f[1] === -1 && b.y === p.y - 1)) continue;
      if (candidate.kind.startsWith("warehouse") && Object.values(candidate.inventory).reduce((a8, n) => a8 + n, 0) >= FACTORY_ECONOMY.warehouseCapacity[candidate.kind]) continue;
      const key4 = candidate.kind.startsWith("warehouse") || catalog[candidate.kind].module ? encodeItem(b.item) : itemName(b.item);
      candidate.inventory[key4] = (candidate.inventory[key4] || 0) + 1;
      b.item = null;
      b.phase = 0;
      break;
    }
  }
}
__name(routeBelts, "routeBelts");

// src/rules-config.js
var FACTORY_RULES = Object.freeze({
  boardSize: 24,
  startMaterials: 100,
  materialsPerSecond: 1,
  maxStepSeconds: 0.2
});
var BATTLE_RULES = Object.freeze({
  preparationSeconds: 300,
  headquartersHP: 1e4,
  debrisSeconds: 10,
  columns: 5,
  rows: 2
});

// src/engine.js
var SIZE = FACTORY_RULES.boardSize;
function initialState(zoneSeed = Math.floor(Math.random() * 4294967296)) {
  return {
    tick: 0,
    money: FACTORY_RULES.startMaterials,
    zoneSeed,
    zones: generateResourceZones(zoneSeed, SIZE),
    buildings: [],
    belts: [],
    nextId: 1,
    rotation: 0,
    shipped: [],
    hand: Array(8).fill(null),
    shippingGroups: [[0, 1, 2, 3]],
    shippingCooldown: 0,
    events: [],
    seed: 1
  };
}
__name(initialState, "initialState");
function place(s4, kind, x, y, rotation = 0) {
  if (!catalog[kind]) return "\u4E0D\u660E\u306A\u65BD\u8A2D";
  const [w, h] = footprint(kind, rotation);
  if (x < 0 || y < 0 || x + w > SIZE || y + h > SIZE) return "\u76E4\u9762\u5916\u3067\u3059";
  const buildingCost = Math.max(0, Math.ceil(catalog[kind].cost * (s4.rapidBuild ? FACTORY_ECONOMY.rapidBuildCostMultiplier : 1)));
  if (s4.money < buildingCost) return "\u5EFA\u7BC9\u8CC7\u6750\u304C\u4E0D\u8DB3";
  const mining = !!catalog[kind].resource;
  if (mining && !s4.zones.some((z) => z.x === x && z.y === y && w === 2 && h === 2 && z.kind === kind)) return "\u3053\u306E\u8CC7\u6E90\u30BE\u30FC\u30F3\u306B\u306F\u5BFE\u5FDC\u3059\u308B\u63A1\u96C6\u65BD\u8A2D\u3060\u3051\u8A2D\u7F6E\u3067\u304D\u307E\u3059";
  if (!mining && !(x + w <= 11 || x >= 13 || y + h <= 11 || y >= 13)) return "\u4E2D\u592E\u51FA\u8377\u30A8\u30EA\u30A2\u306B\u306F\u5EFA\u8A2D\u3067\u304D\u307E\u305B\u3093";
  if (!mining && s4.zones.some((z) => !(x + w <= z.x || x >= z.x + 2 || y + h <= z.y || y >= z.y + 2))) return "\u8CC7\u6E90\u30BE\u30FC\u30F3\u3068\u91CD\u8907\u3057\u307E\u3059";
  if (s4.buildings.some((b) => {
    const q = bounds(b);
    return !(x + w <= q.x || x >= q.x + q.w || y + h <= q.y || y >= q.y + q.h);
  })) return "\u65BD\u8A2D\u3068\u91CD\u8907\u3057\u307E\u3059";
  if (s4.belts.some((b) => within(b.x, b.y, x, y, w, h))) return "\u30D9\u30EB\u30C8\u3068\u91CD\u8907\u3057\u307E\u3059";
  s4.money -= buildingCost;
  if (s4.rapidBuild) s4.rapidBuild = false;
  s4.buildings.push({
    id: s4.nextId++,
    kind,
    x,
    y,
    rotation,
    inventory: {},
    progress: 0,
    cycle: 0,
    mode: "auto",
    recipe: null,
    output: null,
    dispatched: 0,
    warehouseMode: "random",
    warehouseFilter: "",
    warehouseClock: 0,
    warehouseTurn: 0,
    warehouseCool: 0,
    warehouseOut: 0
  });
  return null;
}
__name(place, "place");
function remove(s4, x, y) {
  const b = buildingAt(s4, x, y);
  if (b) {
    s4.buildings.splice(s4.buildings.indexOf(b), 1);
    return "\u65BD\u8A2D\u3092\u64A4\u53BB\u3057\u307E\u3057\u305F\uFF08\u8FD4\u9084\u306A\u3057\uFF09";
  }
  const belt = beltAt(s4, x, y);
  if (belt) {
    s4.belts.splice(s4.belts.indexOf(belt), 1);
    for (const q of s4.belts) {
      q.next = q.next.filter((p) => p !== belt.id);
      q.previous = q.previous.filter((p) => p !== belt.id);
    }
    return "\u30D9\u30EB\u30C8\u3092\u64A4\u53BB\u3057\u307E\u3057\u305F\uFF08\u4E0A\u306E\u7D20\u6750\u3082\u6D88\u5931\uFF09";
  }
  return "\u64A4\u53BB\u5BFE\u8C61\u304C\u3042\u308A\u307E\u305B\u3093";
}
__name(remove, "remove");
function beltLine(s4, x1, y1, x2, y2) {
  if (x1 !== x2 && y1 !== y2) return "\u540C\u3058\u884C\u307E\u305F\u306F\u5217\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044";
  const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), n = Math.abs(x2 - x1) + Math.abs(y2 - y1);
  if (!n) return "\u7570\u306A\u308B\u7D42\u70B9\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044";
  const a8 = buildingAt(s4, x1, y1), z = buildingAt(s4, x2, y2);
  function accepts(build, entry) {
    if (!build) return true;
    const c = catalog[build.kind];
    if (c.resource) return !entry;
    const d = dir(build.rotation);
    if (build.kind.startsWith("warehouse")) return entry ? !(dx === d[0] && dy === d[1]) : dx === d[0] && dy === d[1];
    return entry ? dx === d[0] && dy === d[1] : dx === d[0] && dy === d[1];
  }
  __name(accepts, "accepts");
  if (a8 && !accepts(a8, false)) return "\u59CB\u70B9\u306F\u65BD\u8A2D\u306E\u51FA\u529B\u65B9\u5411\u304B\u3089\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044";
  if (z && !accepts(z, true)) return "\u7D42\u70B9\u306F\u65BD\u8A2D\u306E\u5165\u529B\u65B9\u5411\u3078\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044";
  let start = 0, end = n;
  if (a8) {
    while (start <= n && buildingAt(s4, x1 + start * dx, y1 + start * dy) === a8) start++;
  }
  if (z) {
    while (end >= 0 && buildingAt(s4, x1 + end * dx, y1 + end * dy) === z) end--;
  }
  if (start > end) return "\u30D9\u30EB\u30C8\u3092\u7F6E\u304F\u7A7A\u304D\u30DE\u30B9\u304C\u3042\u308A\u307E\u305B\u3093";
  const route = [];
  for (let i = start; i <= end; i++) {
    const x = x1 + i * dx, y = y1 + i * dy, old = beltAt(s4, x, y);
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE || within(x, y, 11, 11, 2, 2) || s4.zones.some((v) => within(x, y, v.x, v.y, 2, 2)) || buildingAt(s4, x, y)) return "\u3053\u306E\u7D4C\u8DEF\u306B\u306F\u969C\u5BB3\u7269\u304C\u3042\u308A\u307E\u3059";
    if (old && i !== start && i !== end) return "\u30D9\u30EB\u30C8\u4EA4\u5DEE\u306F\u3067\u304D\u307E\u305B\u3093";
    route.push({ x, y, old });
  }
  const result2 = route.map((q) => {
    if (q.old) return q.old;
    const belt = { id: s4.nextId++, x: q.x, y: q.y, next: [], previous: [], item: null, phase: 0, turn: 0, outDirection: dx === 1 ? 0 : dy === 1 ? 1 : dx === -1 ? 2 : 3 };
    s4.belts.push(belt);
    return belt;
  });
  for (let i = 0; i < result2.length - 1; i++) {
    const a9 = result2[i], b = result2[i + 1];
    if (!a9.next.includes(b.id)) a9.next.push(b.id);
    if (!b.previous.includes(a9.id)) b.previous.push(a9.id);
  }
  const last = result2.at(-1);
  if (last) last.outDirection = dx === 1 ? 0 : dy === 1 ? 1 : dx === -1 ? 2 : 3;
  return null;
}
__name(beltLine, "beltLine");
function selectRecipe(s4, id, recipeId) {
  const b = s4.buildings.find((b2) => b2.id === id);
  if (!b || !recipes[b.kind]) return "\u3053\u306E\u65BD\u8A2D\u306F\u307E\u3060\u30EC\u30B7\u30D4\u8A2D\u5B9A\u306B\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u305B\u3093";
  if (recipeId === "auto") {
    b.mode = "auto";
    return null;
  }
  if (!recipes[b.kind].some((r) => r.id === recipeId)) return "\u4E0D\u660E\u306A\u30EC\u30B7\u30D4";
  b.mode = "manual";
  b.recipe = recipeId;
  b.progress = 0;
  return null;
}
__name(selectRecipe, "selectRecipe");
function setWarehouseMode(s4, id, mode, filter = "") {
  const b = s4.buildings.find((b2) => b2.id === id);
  if (!b || !b.kind.startsWith("warehouse")) return "\u5009\u5EAB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044";
  if (!["random", "name", "tag", "type", "paused"].includes(mode)) return "\u4E0D\u660E\u306A\u30E2\u30FC\u30C9";
  if (mode === "type" && !["unit", "support", "other"].includes(filter)) return "\u7A2E\u985E\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044";
  if (mode === "name" && !filter) return "\u30AB\u30FC\u30C9\u540D\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044";
  if (mode === "paused") {
    if (b.warehouseMode !== "paused") {
      b.warehouseResumeMode = b.warehouseMode;
      b.warehouseResumeFilter = b.warehouseFilter;
    }
    b.warehouseMode = "paused";
  } else {
    b.warehouseMode = mode;
    b.warehouseFilter = filter;
  }
  b.warehouseClock = 0;
  b.warehouseCool = FACTORY_ECONOMY.warehouseModeSwitchCooldownSeconds;
  return null;
}
__name(setWarehouseMode, "setWarehouseMode");
function step(s4, dt) {
  dt = Math.min(Math.max(dt, 0), FACTORY_RULES.maxStepSeconds);
  s4.shippingCooldown = Math.max(0, s4.shippingCooldown - dt);
  s4.tick += dt;
  s4.money += dt * FACTORY_RULES.materialsPerSecond;
  runBuildings(s4, dt);
  routeBelts(s4, dt);
}
__name(step, "step");

// src/factory-diagnostics-config.js
var DIAGNOSTICS = Object.freeze({ sampleSeconds: 0.5, missingSeconds: 5, blockedSeconds: 3, terminalSeconds: 3 });

// src/factory-transport-diagnostics.js
var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
var facing = [[1, 0], [0, 1], [-1, 0], [0, -1]];
var key = /* @__PURE__ */ __name((x, y) => `${x},${y}`, "key");
function createTransportIndex(state2, hand5) {
  const buildings2 = /* @__PURE__ */ new Map(), belts = new Map(state2.belts.map((b) => [b.id, b])), shipping = /* @__PURE__ */ new Map();
  for (const b of state2.buildings) {
    const [w, h] = footprint(b.kind, b.rotation);
    for (let y = b.y; y < b.y + h; y++) for (let x = b.x; x < b.x + w; x++) buildings2.set(key(x, y), b);
  }
  for (const g of hand5.groups) for (const c of g.cells) shipping.set(key(SHIP_X + c % 2, SHIP_Y + Math.floor(c / 2)), g);
  return { buildings: buildings2, belts, shipping };
}
__name(createTransportIndex, "createTransportIndex");
function terminalDiagnosis(b, index) {
  const neighbours = dirs.map(([dx, dy]) => ({ dx, dy, x: b.x + dx, y: b.y + dy }));
  const ship = neighbours.filter((p) => index.shipping.has(key(p.x, p.y)));
  if (ship.length) {
    if (ship.some((p) => !index.shipping.get(key(p.x, p.y)).full)) return null;
    return { code: "shipping-full", label: "\u51FA\u8377\u533A\u753B\u6E80\u676F", detail: "\u63A5\u7D9A\u5148\u306E\u624B\u672D\u306B\u7A7A\u304D\u304C\u3042\u308A\u307E\u305B\u3093\u3002", roots: [...new Map(ship.map((p) => {
      const g = index.shipping.get(key(p.x, p.y));
      return [g.index, { key: `ship:${g.index}`, x: p.x, y: p.y, label: `\u51FA\u8377\u533A\u753B ${g.index + 1} \u306E\u624B\u672D\u6E80\u676F` }];
    })).values()] };
  }
  const adjacent = neighbours.map((p) => ({ ...p, target: index.buildings.get(key(p.x, p.y)) })).filter((p) => p.target);
  const valid2 = adjacent.filter(({ target: t, dx, dy }) => {
    if (catalog[t.kind].resource) return false;
    const [fx, fy] = facing[t.rotation % 4];
    return t.kind.startsWith("warehouse") ? dx !== -fx || dy !== -fy : dx === fx && dy === fy;
  });
  if (valid2.some(({ target: t }) => !t.kind.startsWith("warehouse") || Object.values(t.inventory).reduce((a8, n) => a8 + n, 0) < FACTORY_ECONOMY.warehouseCapacity[t.kind])) return null;
  if (valid2.length) return { code: "warehouse-full", label: "\u5009\u5EAB\u306E\u7A7A\u304D\u5F85\u3061", detail: "\u63A5\u7D9A\u5148\u306E\u5009\u5EAB\u304C\u6E80\u676F\u3067\u3059\u3002", roots: valid2.map(({ target: t }) => ({ key: `facility:${t.id}`, x: t.x, y: t.y, label: `${catalog[t.kind].name}\u306E\u6E80\u676F` })) };
  return { code: adjacent.length ? "wrong-input" : "dead-end", label: adjacent.length ? "\u642C\u5165\u65B9\u5411\u304C\u4E0D\u9069\u5408" : "\u642C\u9001\u5148\u306A\u3057", detail: adjacent.length ? "\u65BD\u8A2D\u306E\u642C\u5165\u53E3\u306B\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002" : "\u30D9\u30EB\u30C8\u306E\u7D42\u70B9\u3092\u65BD\u8A2D\u307E\u305F\u306F\u51FA\u8377\u53E3\u3078\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", roots: [{ key: `belt:${b.id}`, x: b.x, y: b.y, label: adjacent.length ? "\u30D9\u30EB\u30C8\u306E\u642C\u5165\u65B9\u5411" : "\u30D9\u30EB\u30C8\u306E\u7D42\u70B9\u672A\u63A5\u7D9A" }] };
}
__name(terminalDiagnosis, "terminalDiagnosis");
function traceBlocked(b, index, terminals, visiting = /* @__PURE__ */ new Set(), memo = /* @__PURE__ */ new Map()) {
  if (!b?.item || b.phase < 1 || visiting.has(b.id)) return null;
  if (memo.has(b.id)) return memo.get(b.id);
  if (!b.next?.length) return terminals.get(b.id)?.roots || null;
  visiting.add(b.id);
  const roots = /* @__PURE__ */ new Map();
  let known = true;
  for (const id of b.next) {
    const result3 = traceBlocked(index.belts.get(id), index, terminals, visiting, memo);
    if (!result3) {
      known = false;
      break;
    }
    for (const r of result3) roots.set(r.key, r);
  }
  visiting.delete(b.id);
  const result2 = known ? [...roots.values()] : null;
  memo.set(b.id, result2);
  return result2;
}
__name(traceBlocked, "traceBlocked");
function createTransportDiagnostics() {
  let history = /* @__PURE__ */ new Map();
  function reset3() {
    history.clear();
  }
  __name(reset3, "reset");
  function sample(state2, hand5, facilities, outputBelts3) {
    const index = createTransportIndex(state2, hand5), terminals = /* @__PURE__ */ new Map(), nextHistory = /* @__PURE__ */ new Map(), alerts = [];
    for (const b of state2.belts) {
      if (!b.item || b.phase < 1 || b.next?.length) continue;
      const r = terminalDiagnosis(b, index);
      if (!r) continue;
      const signature = r.code + ":" + r.roots.map((x) => x.key).join(","), old = history.get(b.id), since = old?.signature === signature ? old.since : state2.tick;
      nextHistory.set(b.id, { signature, since });
      if (state2.tick - since + 1e-8 < DIAGNOSTICS.terminalSeconds) continue;
      terminals.set(b.id, r);
      alerts.push({ ...r, key: `belt:${b.id}`, x: b.x, y: b.y, name: "\u30D9\u30EB\u30C8\u7D42\u70B9", level: r.roots.some((x) => x.key === `belt:${b.id}`) ? "warning" : "waiting", visible: true });
    }
    history = nextHistory;
    const memo = /* @__PURE__ */ new Map(), byPosition = new Map(state2.belts.map((b) => [key(b.x, b.y), b]));
    for (const b of state2.buildings) {
      const r = facilities.get(b.id);
      if (!r?.visible || r.code !== "blocked") continue;
      const outlets = outputBelts3(b, byPosition);
      if (!outlets.length) continue;
      const results = outlets.map((t) => traceBlocked(t, index, terminals, /* @__PURE__ */ new Set(), memo));
      if (results.some((x) => !x)) continue;
      const roots = [...new Map(results.flat().map((x) => [x.key, x])).values()];
      if (!roots.length) continue;
      facilities.set(b.id, { ...r, level: "waiting", roots, detail: `${r.detail} \u78BA\u8A8D\u5148\uFF1A${roots.map((x) => x.label).join("\u30FB")}\u3002` });
    }
    for (const b of state2.buildings) {
      const r = facilities.get(b.id);
      if (r?.visible && r.level !== "paused") alerts.push({ ...r, key: `facility:${b.id}`, name: catalog[b.kind].name, x: b.x, y: b.y });
    }
    for (const g of hand5.groups) {
      if (!g.full) continue;
      const c = g.cells[0];
      alerts.push({ key: `ship:${g.index}`, x: SHIP_X + c % 2, y: SHIP_Y + Math.floor(c / 2), name: `\u51FA\u8377\u533A\u753B ${g.index + 1}`, label: "\u624B\u672D\u6E80\u676F", detail: `${g.count}/${g.capacity}\u679A`, level: "critical", visible: true });
    }
    return alerts.sort((a8, b) => ({ critical: 0, warning: 1, waiting: 2 })[a8.level] - { critical: 0, warning: 1, waiting: 2 }[b.level] || a8.y - b.y || a8.x - b.x);
  }
  __name(sample, "sample");
  return { sample, reset: reset3 };
}
__name(createTransportDiagnostics, "createTransportDiagnostics");

// src/factory-diagnostics.js
var directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
var status = /* @__PURE__ */ __name((code, label, detail2, level = "", delay = 0) => ({ code, label, detail: detail2, level, delay }), "status");
var normal = /* @__PURE__ */ __name((label, detail2 = "") => status("normal", label, detail2), "normal");
var shortage = /* @__PURE__ */ __name((detail2) => status("missing", "\u7D20\u6750\u5F85\u3061", detail2, "warning", DIAGNOSTICS.missingSeconds), "shortage");
var blocked = /* @__PURE__ */ __name((outlets) => outlets.length === 0 ? status("no-output", "\u642C\u51FA\u5148\u306E\u30D9\u30EB\u30C8\u306A\u3057", "\u51FA\u53E3\u5074\u306B\u642C\u51FA\u7528\u30D9\u30EB\u30C8\u3092\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "warning", DIAGNOSTICS.blockedSeconds) : status("blocked", "\u642C\u51FA\u5F85\u3061", "\u51FA\u53E3\u306E\u30D9\u30EB\u30C8\u304C\u7A7A\u304F\u307E\u3067\u5F85\u6A5F\u3057\u3066\u3044\u307E\u3059\u3002\u4E0B\u6D41\u306E\u642C\u9001\u30FB\u5728\u5EAB\u30FB\u51FA\u8377\u72B6\u614B\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "warning", DIAGNOSTICS.blockedSeconds), "blocked");
function outputBelts(b, beltMap) {
  const [w, h] = footprint(b.kind, b.rotation), result2 = [];
  for (const [dx, dy] of catalog[b.kind].resource ? directions : [directions[b.rotation % 4]]) {
    for (let i = 0; i < (dx ? h : w); i++) {
      const x = dx === 1 ? b.x + w : dx === -1 ? b.x - 1 : b.x + i;
      const y = dy === 1 ? b.y + h : dy === -1 ? b.y - 1 : b.y + i;
      const belt = beltMap.get(`${x},${y}`);
      if (belt) result2.push(belt);
    }
  }
  return result2;
}
__name(outputBelts, "outputBelts");
function inspectFacility(b, beltMap) {
  const kind = catalog[b.kind], outlets = outputBelts(b, beltMap), canSend = outlets.some((t) => !t.item);
  if (b.kind.startsWith("warehouse")) {
    const stock5 = warehouseStock(b), count3 = stock5.reduce((n, r) => n + r.count, 0), capacity = FACTORY_ECONOMY.warehouseCapacity[b.kind];
    const eligible = stock5.filter((r) => warehouseMatches(r.item, b.warehouseMode, b.warehouseFilter)).reduce((n, r) => n + r.count, 0);
    let dispatch;
    if (b.warehouseMode === "paused") dispatch = status("paused", "\u51FA\u8377\u505C\u6B62\u4E2D", "\u8A2D\u5B9A\u306B\u3088\u308B\u505C\u6B62\u3067\u3059\u3002\u642C\u5165\u306F\u7D99\u7D9A\u3057\u307E\u3059\u3002", "paused");
    else if (b.warehouseCool > 0) dispatch = normal("\u8A2D\u5B9A\u5909\u66F4\u5F85\u3061", `\u6B8B\u308A ${b.warehouseCool.toFixed(1)}\u79D2`);
    else if (!count3) dispatch = normal("\u642C\u5165\u5F85\u3061", "\u5009\u5EAB\u5185\u306B\u5728\u5EAB\u304C\u3042\u308A\u307E\u305B\u3093\u3002");
    else if (!eligible) dispatch = normal("\u51FA\u8377\u5BFE\u8C61\u306A\u3057", "\u73FE\u5728\u306E\u51FA\u8377\u6761\u4EF6\u306B\u4E00\u81F4\u3059\u308B\u5728\u5EAB\u304C\u3042\u308A\u307E\u305B\u3093\u3002");
    else if (b.warehouseClock >= (FACTORY_ECONOMY.warehouseDispatchSeconds[b.warehouseMode] || Infinity) && !canSend) dispatch = blocked(outlets);
    else dispatch = normal("\u51FA\u8377\u5F85\u6A5F\u4E2D", `\u51FA\u8377\u5BFE\u8C61 ${eligible}\u679A`);
    const detail2 = `\u4FDD\u7BA1 ${count3} / ${capacity}\u679A\u3002${dispatch.label}\u3002${dispatch.detail}`;
    return count3 >= capacity ? { ...status("warehouse-full", "\u5009\u5EAB\u6E80\u676F", detail2, "critical"), count: count3, capacity, dispatch } : { ...dispatch, detail: detail2, count: count3, capacity, dispatch };
  }
  if (kind.resource) {
    if (b.cycle >= FACTORY_ECONOMY.miningCycleSeconds && !canSend) return blocked(outlets);
    return normal("\u63A1\u96C6\u4E2D", "\u8CC7\u6E90\u3092\u63A1\u96C6\u3057\u3066\u3044\u307E\u3059\u3002");
  }
  if (b.output) {
    if (!canSend) return blocked(outlets);
    return normal("\u5B8C\u6210\u54C1\u306E\u642C\u51FA\u5F85\u3061", "\u51FA\u53E3\u3078\u5B8C\u6210\u54C1\u3092\u642C\u9001\u3057\u307E\u3059\u3002");
  }
  if (kind.module) {
    if (!Object.values(b.inventory).some((n) => n > 0)) return normal("\u642C\u5165\u5F85\u3061", "\u5F37\u5316\u3059\u308B\u30AB\u30FC\u30C9\u306E\u5230\u7740\u3092\u5F85\u3063\u3066\u3044\u307E\u3059\u3002");
    return normal("\u52A0\u5DE5\u4E2D", "\u30AB\u30FC\u30C9\u3092\u52A0\u5DE5\u3057\u3066\u3044\u307E\u3059\u3002");
  }
  const list2 = recipes[b.kind] || [];
  let recipe2 = list2.find((r) => r.id === b.recipe);
  if (!recipe2 && b.mode === "auto") {
    recipe2 = list2.find((r) => Object.entries(r.input).every(([name, n]) => inventoryCount(b, name) >= n));
    if (!recipe2) return shortage("\u81EA\u52D5\u751F\u7523\uFF1A\u88FD\u9020\u53EF\u80FD\u306A\u7D20\u6750\u306E\u7D44\u307F\u5408\u308F\u305B\u3092\u5F85\u3063\u3066\u3044\u307E\u3059\u3002");
  }
  if (!recipe2) return status("recipe", "\u30EC\u30B7\u30D4\u672A\u8A2D\u5B9A", "\u88FD\u9020\u3059\u308B\u30EC\u30B7\u30D4\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "warning");
  const missing = Object.entries(recipe2.input).map(([name, n]) => ({ name, needed: n, have: inventoryCount(b, name) })).filter((r) => r.have < r.needed);
  if (missing.length) return { ...shortage(missing.map((r) => `${r.name} ${r.have}/${r.needed}`).join("\u3001") + " \u304C\u4E0D\u8DB3\u3057\u3066\u3044\u307E\u3059\u3002"), missing };
  return normal("\u88FD\u9020\u4E2D", `${recipe2.name}\u3092\u88FD\u9020\u3057\u3066\u3044\u307E\u3059\u3002`);
}
__name(inspectFacility, "inspectFacility");
var cellSlots2 = [[0, 1], [2, 3], [6, 7], [4, 5]];
function inspectHand(state2) {
  const groups = state2.shippingGroups.map((cells, index) => {
    const slots2 = cells.flatMap((i) => cellSlots2[i]);
    const count4 = slots2.filter((i) => state2.hand[i] != null).length;
    return { index, cells, slots: slots2, count: count4, capacity: slots2.length, full: count4 === slots2.length };
  });
  const count3 = state2.hand.filter((x) => x != null).length;
  return { count: count3, capacity: state2.hand.length, full: count3 === state2.hand.length, groups };
}
__name(inspectHand, "inspectHand");
function createFactoryDiagnostics() {
  const transport = createTransportDiagnostics();
  let alerts = [];
  let history = /* @__PURE__ */ new Map(), current2 = /* @__PURE__ */ new Map(), last = -Infinity, session2 = null;
  function reset3() {
    transport.reset();
    alerts = [];
    history.clear();
    current2.clear();
    last = -Infinity;
    session2 = null;
  }
  __name(reset3, "reset");
  function sample(state2) {
    if (session2 !== state2.zoneSeed || state2.tick < last) {
      reset3();
      session2 = state2.zoneSeed;
    }
    if (state2.tick - last < DIAGNOSTICS.sampleSeconds) return current2;
    last = state2.tick;
    const next = /* @__PURE__ */ new Map(), seen = /* @__PURE__ */ new Map(), beltMap = new Map(state2.belts.map((b) => [`${b.x},${b.y}`, b]));
    for (const b of state2.buildings) {
      const value = inspectFacility(b, beltMap), identity = `${b.kind}:${b.x}:${b.y}:${b.rotation}:${b.recipe}:${b.mode}:${b.warehouseMode}:${b.warehouseFilter}`;
      const old = history.get(b.id), since = old?.code === value.code && old.identity === identity ? old.since : state2.tick;
      seen.set(b.id, { code: value.code, identity, since });
      next.set(b.id, { ...value, visible: !!value.level && state2.tick - since + 1e-8 >= value.delay });
    }
    history = seen;
    alerts = transport.sample(state2, inspectHand(state2), next, outputBelts);
    current2 = next;
    return current2;
  }
  __name(sample, "sample");
  return { sample, reset: reset3, alerts: /* @__PURE__ */ __name(() => alerts, "alerts") };
}
__name(createFactoryDiagnostics, "createFactoryDiagnostics");

// src/advanced-training-setup.js
function requireSetup(course, error) {
  if (error) throw Error(course + ": " + error);
}
__name(requireSetup, "requireSetup");
function placeTrainingBuildings(factory2, course, buildings2) {
  for (const [kind, x, y, rotation = 0, recipe2] of buildings2) {
    requireSetup(course, place(factory2, kind, x, y, rotation));
    if (recipe2) requireSetup(course, selectRecipe(factory2, factory2.buildings.at(-1).id, recipe2));
  }
}
__name(placeTrainingBuildings, "placeTrainingBuildings");
function placeTrainingRoutes(factory2, course, routes) {
  for (const [from, to] of routes) requireSetup(course, beltLine(factory2, ...from, ...to));
}
__name(placeTrainingRoutes, "placeTrainingRoutes");
function warmTrainingFactory(factory2, maxTicks, until = () => false) {
  for (let i = 0; i < maxTicks && !until(); i++) step(factory2, 0.05);
}
__name(warmTrainingFactory, "warmTrainingFactory");

// src/battle-visual-events.js
var streams = /* @__PURE__ */ new WeakMap();
var LIMIT = 128;
function clearBattleVisualEvents(battle3) {
  streams.delete(battle3);
}
__name(clearBattleVisualEvents, "clearBattleVisualEvents");
function readBattleVisualEvents(battle3) {
  return streams.get(battle3)?.events ?? [];
}
__name(readBattleVisualEvents, "readBattleVisualEvents");
function recordBattleImpact(battle3, target3, kind, amount) {
  if (!Number.isFinite(amount) || amount <= 0) return;
  let stream = streams.get(battle3);
  if (!stream) streams.set(battle3, stream = { next: 1, events: [] });
  stream.events.push({
    seq: stream.next++,
    time: battle3.time,
    kind,
    amount,
    team: target3.team,
    column: target3.column ?? null,
    row: target3.row ?? null,
    unitId: target3.id ?? null
  });
  if (stream.events.length > LIMIT) stream.events.splice(0, stream.events.length - LIMIT);
}
__name(recordBattleImpact, "recordBattleImpact");

// src/balance-config.js
var SUPPORT_BALANCE = Object.freeze({
  materialGrants: Object.freeze({ "\u8CC7\u6750\u8ABF\u9054": 25, "\u7DCA\u6025\u8CC7\u6750\u8ABF\u9054": 18, "\u5927\u898F\u6A21\u8ABF\u9054": 55 }),
  emergencyMaterialsDurationSeconds: 5,
  productionBoostSeconds: 12,
  productionBoostRate: 0.5,
  firstAidHeal: 50,
  artilleryDamage: 60,
  antiArmor: Object.freeze({ vehicle: 120, other: 20 }),
  antiInfantry: Object.freeze({ infantry: 80, other: 15 }),
  suppressSeconds: 5,
  suppressReloadPenalty: 0.4,
  empSeconds: 4,
  smokeSeconds: 6,
  smokeDamageReduction: 0.3
});
var UNIT_BALANCE = Object.freeze({
  medicPulseSeconds: 2,
  medicHeal: 12,
  repairPulseSeconds: 1,
  repairHeal: 6,
  enhancement: Object.freeze({ attack: 0.2, hp: 0.2, reload: 0.2 }),
  supplySquadReloadBonus: 0.2,
  electronicWarfareReloadPenalty: 0.35,
  fieldCommanderAttackBonus: 0.15,
  defensiveCommandVehicleReduction: 0.12,
  heavyTankReduction: 0.15,
  antiTankVehicleAttackBonus: 2.5,
  machineGunInfantryAttackBonus: 0.25,
  sniperSupportAttackBonus: 0.5,
  antiInfantryTurretInfantryAttackBonus: 1,
  antiInfantryTurretVehicleAttackPenalty: 0.6,
  assaultKillReloadBonus: 1,
  assaultKillDurationSeconds: 3,
  flamethrowerAdjacentDamageMultiplier: 0.5
});

// src/battle.js
var list = Object.values(recipes).flat();
var cards = new Map(list.map((r) => [r.name, r]));
var materialNames = /* @__PURE__ */ new Set(["\u9244\u9271\u77F3", "\u9285\u9271\u77F3", "\u539F\u6CB9", "\u5316\u5B66\u8CC7\u6E90", ...Object.values(recipes).flat().filter((r) => !r.cardType).map((r) => r.name)]);
var positions = /* @__PURE__ */ __name(() => Array.from({ length: BATTLE_RULES.columns }, () => [null, null]), "positions");
function createBattle(factory2) {
  const battle3 = {
    time: 0,
    ready: BATTLE_RULES.preparationSeconds,
    health: [BATTLE_RULES.headquartersHP, BATTLE_RULES.headquartersHP],
    maxHealth: BATTLE_RULES.headquartersHP,
    units: [positions(), positions()],
    victor: null,
    cpuCountdown: 0,
    cpuIndex: 0,
    events: [],
    nextId: 1,
    stats: {},
    factory: factory2
  };
  return battle3;
}
__name(createBattle, "createBattle");
async function loadBattleStats(b) {
  try {
    const response = await fetch("./data/unit-stats.json");
    if (response.ok) b.stats = await response.json();
  } catch (err) {
    console.warn("Battle unit data unavailable", err);
  }
}
__name(loadBattleStats, "loadBattleStats");
function isUnit2(name) {
  return cards.get(name)?.cardType === "\u30E6\u30CB\u30C3\u30C8";
}
__name(isUnit2, "isUnit");
function makeUnit(b, item, team, column, row) {
  const name = itemName(item), s4 = b.stats[name];
  if (!s4) return null;
  const mods2 = itemMods(item), maxHP = Math.floor(s4.hp * (mods2.includes("hp") ? 1 + UNIT_BALANCE.enhancement.hp : 1));
  return {
    id: b.nextId++,
    name,
    team,
    column,
    row,
    hp: maxHP,
    maxHP,
    baseAttack: s4.attack ?? 0,
    interval: s4.interval ?? null,
    mods: mods2,
    tags: (cards.get(name)?.tags || "").split(",").map((t) => t.trim()),
    remaining: (s4.interval || 0) * 100,
    deadUntil: null,
    buffs: [],
    pulse: 0
  };
}
__name(makeUnit, "makeUnit");
function deploy(b, team, item, column, row) {
  if (b.victor || column < 0 || column >= 5 || row < 0 || row > 1) return false;
  const current2 = b.units[team][column][row];
  if (current2) return false;
  const unit3 = makeUnit(b, item, team, column, row);
  if (!unit3) return false;
  b.units[team][column][row] = unit3;
  b.events.unshift(`${team === 0 ? "\u5473\u65B9" : "\u6575"}\uFF1A${unit3.name} \u914D\u7F6E`);
  return true;
}
__name(deploy, "deploy");
function selfDestruct(b, column, row, team = 0) {
  if (b.victor || !Number.isInteger(column) || column < 0 || column >= 5 || ![0, 1].includes(row)) return false;
  const u = b.units[team]?.[column]?.[row];
  if (!active(u)) return false;
  u.hp = 0;
  u.deadUntil = b.time + BATTLE_RULES.debrisSeconds;
  u.buffs = [];
  b.events.unshift(`${u.name} \u81EA\u58CA\uFF08\u64A4\u53BB\u307E\u306710\u79D2\uFF09`);
  b.events = b.events.slice(0, 5);
  return true;
}
__name(selfDestruct, "selfDestruct");
function deployFromHand(b, index, column, row, team = 0) {
  const factory2 = b.factories?.[team] ?? b.factory;
  const item = factory2.hand[index];
  if (!item || !isUnit2(itemName(item))) return false;
  if (!deploy(b, team, item, column, row)) return false;
  useHand(factory2, index);
  return true;
}
__name(deployFromHand, "deployFromHand");
function active(u) {
  return u && u.hp > 0;
}
__name(active, "active");
function target(b, u) {
  const team = 1 - u.team;
  const enemy3 = b.units[team][u.column];
  const rearFirst = u.name === "\u6F5C\u5165\u73ED";
  const a8 = rearFirst ? [1, 0] : [0, 1];
  return a8.map((i) => enemy3[i]).find(active) || null;
}
__name(target, "target");
function inRange(a8, b) {
  return Math.abs(a8.column - b.column) + Math.abs(a8.row - b.row) === 1;
}
__name(inRange, "inRange");
function currentRate(b, u) {
  let n = u.mods.includes("reload") ? UNIT_BALANCE.enhancement.reload : 0;
  if (u.buffs.some((x) => x.id === "charge")) n += UNIT_BALANCE.assaultKillReloadBonus;
  for (const otherColumn of b.units[u.team]) for (const v of otherColumn) {
    if (!active(v) || v === u) continue;
    if (v.name === "\u88DC\u7D66\u73ED" && v.column === u.column) n += UNIT_BALANCE.supplySquadReloadBonus;
  }
  for (const v of b.units[1 - u.team][u.column]) if (active(v) && v.name === "\u96FB\u5B50\u6226\u8ECA\u4E21" && (u.tags.includes("\u6A5F\u68B0") || u.tags.includes("\u8ECA\u4E21"))) n -= UNIT_BALANCE.electronicWarfareReloadPenalty;
  for (const effect of u.buffs) {
    if (effect.id === "suppress") n -= SUPPORT_BALANCE.suppressReloadPenalty;
    if (effect.id === "emp") return 0;
  }
  return Math.max(0, 100 * (1 + n));
}
__name(currentRate, "currentRate");
function attackPower(b, u, v, scale = 1) {
  let buff = u.mods.includes("attack") ? UNIT_BALANCE.enhancement.attack : 0;
  for (const column of b.units[u.team]) for (const t of column) {
    if (!active(t) || t === u) continue;
    if (t.name === "\u91CE\u6226\u6307\u63EE\u5B98" && inRange(t, u)) buff += UNIT_BALANCE.fieldCommanderAttackBonus;
  }
  const tags = v?.tags || [];
  if (u.name === "\u5BFE\u6226\u8ECA\u73ED" && tags.includes("\u8ECA\u4E21")) buff += UNIT_BALANCE.antiTankVehicleAttackBonus;
  if (u.name === "\u6A5F\u95A2\u9283\u73ED" && tags.includes("\u6B69\u5175")) buff += UNIT_BALANCE.machineGunInfantryAttackBonus;
  if (u.name === "\u72D9\u6483\u73ED" && tags.includes("\u652F\u63F4")) buff += UNIT_BALANCE.sniperSupportAttackBonus;
  if (u.name === "\u5BFE\u6B69\u5175\u9283\u5EA7") {
    if (tags.includes("\u6B69\u5175")) buff += UNIT_BALANCE.antiInfantryTurretInfantryAttackBonus;
    if (tags.includes("\u8ECA\u4E21")) buff -= UNIT_BALANCE.antiInfantryTurretVehicleAttackPenalty;
  }
  let reduce = v?.name === "\u91CD\u6226\u8ECA" ? UNIT_BALANCE.heavyTankReduction : 0;
  if (v?.buffs.some((x) => x.id === "smoke")) reduce += SUPPORT_BALANCE.smokeDamageReduction;
  if (v) for (const col of b.units[v.team]) for (const t of col) {
    if (active(t) && t !== v && t.name === "\u9632\u885B\u6307\u63EE\u8ECA" && inRange(t, v)) reduce += UNIT_BALANCE.defensiveCommandVehicleReduction;
  }
  return Math.max(0, Math.floor(u.baseAttack * scale * (1 + buff - reduce)));
}
__name(attackPower, "attackPower");
function healTick(b, u, dt, events) {
  if (u.name !== "\u885B\u751F\u5175" && u.name !== "\u6574\u5099\u8ECA\u4E21") return;
  u.pulse += dt;
  const interval = u.name === "\u885B\u751F\u5175" ? UNIT_BALANCE.medicPulseSeconds : UNIT_BALANCE.repairPulseSeconds;
  if (u.pulse < interval) return;
  u.pulse -= interval;
  let targets = b.units[u.team].flat().filter((v) => active(v) && v !== u && inRange(u, v) && v.hp < v.maxHP);
  if (u.name === "\u6574\u5099\u8ECA\u4E21") targets = targets.filter((v) => v.tags.includes("\u8ECA\u4E21"));
  if (!targets.length) return;
  if (u.name === "\u885B\u751F\u5175") {
    const lowest = Math.min(...targets.map((t) => t.hp));
    const tied = targets.filter((t) => t.hp === lowest);
    targets = [tied[randomIndex(b.factory, tied.length)]];
  }
  for (const t of targets) events.push({ kind: "heal", target: t, value: u.name === "\u885B\u751F\u5175" ? UNIT_BALANCE.medicHeal : UNIT_BALANCE.repairHeal });
}
__name(healTick, "healTick");
function cpuStep(b, dt) {
  b.cpuCountdown -= dt;
  if (b.cpuCountdown > 0) return;
  b.cpuCountdown = 8;
  const choices = ["\u6B69\u5175\u5206\u968A", "\u8EFD\u88C5\u6B69\u5175", "\u6A5F\u95A2\u9283\u73ED", "\u91CD\u88C5\u6B69\u5175", "\u5BFE\u6226\u8ECA\u73ED"];
  const name = choices[Math.floor(b.cpuIndex / 2) % choices.length];
  const col = b.cpuIndex % 5;
  const row = b.units[1][col][0] ? 1 : 0;
  b.cpuIndex++;
  if (!b.units[1][col][row]) deploy(b, 1, { name, mods: [] }, col, row);
}
__name(cpuStep, "cpuStep");
function advanceBattle(b, dt, onEffect = null) {
  if (b.victor) return;
  const old = b.time;
  b.time += dt;
  for (const team of b.multiplayer ? [0, 1] : [0]) {
    const until = b.materialBuffUntilByTeam?.[team] ?? (team === 0 ? b.materialBuffUntil : 0);
    if (until > old) (b.factories?.[team] ?? b.factory).money += 0.2 * Math.min(dt, until - old);
  }
  for (const team of [0, 1]) for (let c = 0; c < 5; c++) for (let r = 0; r < 2; r++) {
    const u = b.units[team][c][r];
    if (u && u.hp <= 0 && u.deadUntil !== null && b.time >= u.deadUntil) b.units[team][c][r] = null;
  }
  if (b.time < b.ready) return;
  const run = old < b.ready ? Math.max(0, b.time - b.ready) : dt;
  if (old < b.ready) b.events.unshift("\u958B\u6226\uFF01");
  if (!b.multiplayer && !b.scriptedOpponents) cpuStep(b, run);
  const effects = [];
  for (const team of [0, 1]) for (const column of b.units[team]) for (const u of column) {
    if (!active(u)) {
      if (u && u.deadUntil !== null && b.time >= u.deadUntil) b.units[u.team][u.column][u.row] = null;
      continue;
    }
    u.buffs = u.buffs.filter((x) => x.until > b.time);
    healTick(b, u, run, effects);
    if (!u.interval || u.baseAttack <= 0) continue;
    u.remaining -= currentRate(b, u) * run;
    let guard = 0;
    while (u.remaining <= 0 && guard++ < 3) {
      u.remaining += u.interval * 100;
      let victims = [];
      const normal2 = target(b, u);
      if (u.name === "\u81EA\u8D70\u7832") {
        victims = b.units[1 - team][u.column].filter(active);
      } else if (u.name === "\u706B\u708E\u653E\u5C04\u73ED" && normal2) {
        victims = [normal2];
        for (const shift of [-1, 1]) {
          const c = u.column + shift;
          if (c >= 0 && c < 5) {
            const near2 = b.units[1 - team][c][normal2.row];
            if (active(near2)) victims.push(near2);
          }
        }
      } else if (normal2) victims = [normal2];
      if (!victims.length) {
        effects.push({ kind: "core", team: 1 - team, damage: attackPower(b, u, null) });
      } else for (const enemy3 of victims) {
        effects.push({
          kind: "damage",
          source: u,
          target: enemy3,
          value: attackPower(b, u, enemy3, u.name === "\u706B\u708E\u653E\u5C04\u73ED" && enemy3 !== normal2 ? UNIT_BALANCE.flamethrowerAdjacentDamageMultiplier : 1)
        });
      }
    }
  }
  if (onEffect) for (const effect of effects) onEffect(effect);
  const hpBefore = new Map(b.units.flat(2).filter(active).map((u) => [u.id, u.hp]));
  const totals = /* @__PURE__ */ new Map();
  for (const effect of effects) {
    if (effect.kind === "core") {
      const before = b.health[effect.team];
      b.health[effect.team] = Math.max(0, before - effect.damage);
      recordBattleImpact(b, { team: effect.team }, "damage", before - b.health[effect.team]);
      continue;
    }
    const id = effect.target.id;
    const data = totals.get(id) || { unit: effect.target, damage: 0, heal: 0 };
    data[effect.kind] += effect.value;
    totals.set(id, data);
  }
  for (const { unit: unit3, damage, heal } of totals.values()) {
    const before = unit3.hp;
    unit3.hp = Math.min(unit3.maxHP, Math.max(0, before + heal - damage));
    const effectiveHeal = Math.min(heal, Math.max(0, unit3.maxHP - before + damage));
    const effectiveDamage = Math.min(damage, before + effectiveHeal);
    recordBattleImpact(b, unit3, "damage", effectiveDamage);
    recordBattleImpact(b, unit3, "heal", effectiveHeal);
    if (unit3.hp === 0) {
      unit3.deadUntil = b.time + 10;
      b.events.unshift(`${unit3.name} \u6483\u7834`);
    }
  }
  for (const effect of effects) {
    if (effect.kind === "damage" && effect.target.hp === 0 && hpBefore.has(effect.target.id) && effect.source.name === "\u7A81\u6483\u73ED" && effect.target.row === 0 && effect.value >= hpBefore.get(effect.target.id) && effects.filter((e2) => e2.kind === "damage" && e2.target === effect.target).length === 1) {
      const buffs = effect.source.buffs;
      const old2 = buffs.find((x) => x.id === "charge");
      if (old2) old2.until = b.time + UNIT_BALANCE.assaultKillDurationSeconds;
      else buffs.push({ id: "charge", until: b.time + UNIT_BALANCE.assaultKillDurationSeconds });
    }
  }
  if (b.health[0] <= 0 || b.health[1] <= 0) b.victor = b.health[0] <= 0 && b.health[1] <= 0 ? "draw" : b.health[0] <= 0 ? b.multiplayer ? "team1" : "cpu" : b.multiplayer ? "team0" : "player";
  b.events = b.events.slice(0, 5);
}
__name(advanceBattle, "advanceBattle");
var TARGETED = {
  "\u751F\u7523\u52A0\u901F": "facility",
  "\u7DCA\u6025\u642C\u9001": "warehouse",
  "\u5FDC\u6025\u51E6\u7F6E": "ally",
  "\u96C6\u4E2D\u7832\u6483": "foe",
  "\u5236\u5727\u5C04\u6483": "foe",
  "\u7159\u5E55": "column",
  "\u518D\u914D\u7F6E\u547D\u4EE4": "ally",
  "\u524D\u7DDA\u4EA4\u4EE3": "column",
  "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8": "foe",
  "\u5BFE\u6B69\u5175\u7206\u6483": "foe",
  "\u8EFD\u5EA6EMP": "foe"
};
function refreshBuff(u, id, until) {
  const b = u.buffs.find((x) => x.id === id);
  if (b) b.until = until;
  else u.buffs.push({ id, until });
}
__name(refreshBuff, "refreshBuff");
function commitSupport(b, index, name, message, team = 0) {
  useHand(b.factories?.[team] ?? b.factory, index);
  b.events.unshift(`${name}\uFF1A${message}`);
  b.events = b.events.slice(0, 5);
  return { ok: true, message: `${name}\uFF1A${message}` };
}
__name(commitSupport, "commitSupport");
function supportTargetType(name) {
  return TARGETED[name] || null;
}
__name(supportTargetType, "supportTargetType");
function activateSupportFromHand(b, index, targetSpec = null, actor = 0) {
  const factory2 = b.factories?.[actor] ?? b.factory;
  const commit = /* @__PURE__ */ __name((...args) => commitSupport(...args, actor), "commit");
  const item = factory2.hand[index];
  if (!item) return { ok: false, message: "\u624B\u672D\u304C\u3042\u308A\u307E\u305B\u3093" };
  const name = itemName(item);
  if (isUnit2(name)) return { ok: false, message: "\u30E6\u30CB\u30C3\u30C8\u306F\u5473\u65B9\u306E\u7A7A\u304D\u30DE\u30B9\u3078\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044" };
  if (b.victor) return { ok: false, message: "\u8A66\u5408\u7D42\u4E86\u5F8C\u306F\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093" };
  const type = cards.get(name)?.cardType;
  if (materialNames.has(name)) return commit(b, index, name, "\u52B9\u679C\u306A\u3057\u3067\u6D88\u8CBB");
  const enemyInterference = /* @__PURE__ */ new Set(["\u96C6\u4E2D\u7832\u6483", "\u5236\u5727\u5C04\u6483", "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8", "\u5BFE\u6B69\u5175\u7206\u6483", "\u8EFD\u5EA6EMP"]);
  if (b.time < b.ready && enemyInterference.has(name)) return { ok: false, message: "\u6E96\u5099\u6642\u9593\u4E2D\u306F\u6575\u3078\u306E\u59A8\u5BB3\u30AB\u30FC\u30C9\u3092\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093" };
  const material = SUPPORT_BALANCE.materialGrants;
  if (Object.hasOwn(material, name)) {
    factory2.money += material[name];
    if (name === "\u7DCA\u6025\u8CC7\u6750\u8ABF\u9054") {
      b.materialBuffUntilByTeam ??= [0, 0];
      b.materialBuffUntilByTeam[actor] = b.time + SUPPORT_BALANCE.emergencyMaterialsDurationSeconds;
      if (actor === 0) b.materialBuffUntil = b.materialBuffUntilByTeam[0];
    }
    return commit(b, index, name, `\u5EFA\u7BC9\u8CC7\u6750 +${material[name]}`);
  }
  if (name === "\u7A81\u8CAB\u5DE5\u4E8B") {
    factory2.rapidBuild = true;
    return commit(b, index, name, "\u6B21\u306E\u5EFA\u8A2D\u30B3\u30B9\u30C8-25%");
  }
  const targetType = supportTargetType(name);
  if (targetType && !targetSpec) return { ok: false, needsTarget: true, targetType, message: `${name}\uFF1A\u5BFE\u8C61\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044` };
  const { team, column, row } = targetSpec || {};
  if (targetType && !["warehouse", "facility"].includes(targetType) && (!Number.isInteger(column) || column < 0 || column > 4)) return { ok: false, message: "\u5217\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044" };
  if (!["column", "facility", "warehouse"].includes(targetType) && targetType && (!Number.isInteger(row) || row < 0 || row > 1)) return { ok: false, message: "\u5BFE\u8C61\u30E6\u30CB\u30C3\u30C8\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044" };
  if (targetType === "ally" && team !== actor || targetType === "foe" && team !== 1 - actor) return { ok: false, message: "\u5BFE\u8C61\u306E\u9663\u55B6\u304C\u9055\u3044\u307E\u3059" };
  const u = ["column", "facility", "warehouse"].includes(targetType) ? null : targetType ? b.units[team][column][row] : null;
  if (targetType && !["column", "facility", "warehouse"].includes(targetType) && !active(u)) return { ok: false, message: "\u751F\u5B58\u4E2D\u306E\u5BFE\u8C61\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044" };
  if (name === "\u751F\u7523\u52A0\u901F") {
    const building = factory2.buildings.find((x) => x.id === targetSpec?.buildingId);
    if (!building || catalog[building.kind]?.resource || building.kind.startsWith("warehouse") || !recipes[building.kind] && !catalog[building.kind]?.module) return { ok: false, message: "\u5BFE\u8C61\u306F\u52A0\u5DE5\u30FB\u30AB\u30FC\u30C9\u88FD\u9020\u30FB\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044" };
    building.fastUntil = Math.max(building.fastUntil || 0, factory2.tick + SUPPORT_BALANCE.productionBoostSeconds);
    return commit(b, index, name, `${catalog[building.kind].name}\u306E\u751F\u7523\u901F\u5EA6+50%\uFF0812\u79D2\uFF09`);
  }
  if (name === "\u7DCA\u6025\u642C\u9001") {
    if (factory2.hand.every((x) => x !== null)) return { ok: false, message: "\u624B\u672D8\u67A0\u304C\u6E80\u676F\u3067\u3059" };
    const building = factory2.buildings.find((x) => x.id === targetSpec?.buildingId);
    if (!building || !building.kind.startsWith("warehouse")) return { ok: false, message: "\u5009\u5EAB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044" };
    const stock5 = warehouseStock(building).find((x) => x.key === targetSpec?.itemKey && x.count > 0);
    if (!stock5) return { ok: false, message: "\u9078\u629E\u3057\u305F\u30AB\u30FC\u30C9\u304C\u5009\u5EAB\u306B\u3042\u308A\u307E\u305B\u3093" };
    useHand(factory2, index);
    const inserted = handReceive(factory2, stock5.item);
    if (!inserted) {
      factory2.hand[index] = item;
      return { ok: false, message: "\u624B\u672D\u306E\u7A7A\u304D\u304C\u3042\u308A\u307E\u305B\u3093" };
    }
    building.inventory[stock5.key]--;
    const message = `${name}\uFF1A${stock5.item.name}\u3092\u624B\u672D\u3078\u642C\u9001`;
    b.events.unshift(message);
    b.events = b.events.slice(0, 5);
    return { ok: true, message };
  }
  if (name === "\u5FDC\u6025\u51E6\u7F6E") {
    const before = u.hp;
    u.hp = Math.min(u.maxHP, before + SUPPORT_BALANCE.firstAidHeal);
    recordBattleImpact(b, u, "heal", u.hp - before);
    return commit(b, index, name, `${u.name}\u3092\u56DE\u5FA9`);
  }
  if (["\u96C6\u4E2D\u7832\u6483", "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8", "\u5BFE\u6B69\u5175\u7206\u6483"].includes(name)) {
    let damage = name === "\u96C6\u4E2D\u7832\u6483" ? SUPPORT_BALANCE.artilleryDamage : name === "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8" ? u.tags.includes("\u8ECA\u4E21") ? SUPPORT_BALANCE.antiArmor.vehicle : SUPPORT_BALANCE.antiArmor.other : u.tags.includes("\u6B69\u5175") ? SUPPORT_BALANCE.antiInfantry.infantry : SUPPORT_BALANCE.antiInfantry.other;
    const before = u.hp;
    u.hp = Math.max(0, before - damage);
    recordBattleImpact(b, u, "damage", before - u.hp);
    if (u.hp === 0) u.deadUntil = b.time + BATTLE_RULES.debrisSeconds;
    return commit(b, index, name, `${u.name}\u3078${damage}\u78BA\u5B9A\u30C0\u30E1\u30FC\u30B8`);
  }
  if (name === "\u5236\u5727\u5C04\u6483") {
    refreshBuff(u, "suppress", b.time + SUPPORT_BALANCE.suppressSeconds);
    return commit(b, index, name, `${u.name}\u306E\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6-40%\uFF085\u79D2\uFF09`);
  }
  if (name === "\u8EFD\u5EA6EMP") {
    if (!u.tags.includes("\u6A5F\u68B0") && !u.tags.includes("\u8ECA\u4E21")) return { ok: false, message: "\u6A5F\u68B0\u30FB\u8ECA\u4E21\u30BF\u30B0\u304C\u5FC5\u8981\u3067\u3059" };
    refreshBuff(u, "emp", b.time + SUPPORT_BALANCE.empSeconds);
    return commit(b, index, name, `${u.name}\u306E\u901A\u5E38\u653B\u6483\u30924\u79D2\u505C\u6B62`);
  }
  if (name === "\u7159\u5E55") {
    const allies = b.units[actor][column].filter(active);
    if (!allies.length) return { ok: false, message: "\u305D\u306E\u5217\u306B\u5473\u65B9\u304C\u3044\u307E\u305B\u3093" };
    for (const ally4 of allies) refreshBuff(ally4, "smoke", b.time + SUPPORT_BALANCE.smokeSeconds);
    return commit(b, index, name, `${column + 1}\u5217\u306E\u5473\u65B9\u306B\u88AB\u30C0\u30E1\u30FC\u30B8\u8EFD\u6E1B30%\uFF086\u79D2\uFF09`);
  }
  if (name === "\u524D\u7DDA\u4EA4\u4EE3") {
    const front4 = b.units[actor][column][0], back = b.units[actor][column][1];
    if (!active(front4) || !active(back)) return { ok: false, message: "\u540C\u3058\u5217\u306E\u524D\u885B\u30FB\u5F8C\u885B\u306E\u4E21\u65B9\u304C\u5FC5\u8981\u3067\u3059" };
    b.units[actor][column][0] = back;
    b.units[actor][column][1] = front4;
    back.row = 0;
    front4.row = 1;
    return commit(b, index, name, `${column + 1}\u5217\u306E\u524D\u5F8C\u3092\u4EA4\u4EE3`);
  }
  if (name === "\u518D\u914D\u7F6E\u547D\u4EE4") {
    const destination = targetSpec?.destination;
    if (!destination) return { ok: false, needsDestination: true, message: "\u79FB\u52D5\u5148\u306E\u5473\u65B9\u7A7A\u304D\u30DE\u30B9\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044" };
    const c = destination.column, r = destination.row;
    if (!Number.isInteger(c) || c < 0 || c > 4 || ![0, 1].includes(r) || b.units[actor][c][r]) return { ok: false, message: "\u79FB\u52D5\u5148\u306B\u306F\u7A7A\u304D\u30DE\u30B9\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044" };
    b.units[actor][column][row] = null;
    b.units[actor][c][r] = u;
    u.column = c;
    u.row = r;
    u.remaining = (u.interval || 0) * 100;
    return commit(b, index, name, `${u.name}\u3092\u79FB\u52D5\u3001\u30EA\u30ED\u30FC\u30C9\u3092\u30EA\u30BB\u30C3\u30C8`);
  }
  return { ok: false, message: `${name}\uFF1A\u3053\u306E\u52B9\u679C\u306F\u672A\u5B9F\u88C5\u3067\u3059\u3002\u30AB\u30FC\u30C9\u306F\u6D88\u8CBB\u3057\u307E\u305B\u3093` };
}
__name(activateSupportFromHand, "activateSupportFromHand");
function localBattleCommand(b, type, payload) {
  switch (type) {
    case "DEPLOY_UNIT":
      return { ok: deployFromHand(b, payload.slot, payload.column, payload.row) };
    case "SELF_DESTRUCT":
      return { ok: selfDestruct(b, payload.column, payload.row) };
    case "PLAY_CARD":
      return activateSupportFromHand(b, payload.slot, payload.target ?? null);
    default:
      return { ok: false, error: "Unknown battle command" };
  }
}
__name(localBattleCommand, "localBattleCommand");

// src/tutorial-step-model.js
var S = /* @__PURE__ */ __name((id, chapter, text, focus2, kind = "next", check = null, hints = []) => ({ id, chapter, text, focus: focus2, kind, check, hints }), "S");
var ui = /* @__PURE__ */ __name((selector) => ({ type: "ui", selector }), "ui");
var cell = /* @__PURE__ */ __name((x, y, w = 1, h = 1) => ({ type: "cell", x, y, w, h }), "cell");
var battle = /* @__PURE__ */ __name((col, row, team = 0) => ({ type: "battle", col, row, team }), "battle");
var path = /* @__PURE__ */ __name((coords) => ({ type: "cells", coords }), "path");
var panel = /* @__PURE__ */ __name(() => ({ type: "ui", selector: "#modalPanel" }), "panel");

// src/advanced-training-state.js
var trainingCard = /* @__PURE__ */ __name((name, mods2 = []) => ({ name, mods: mods2 }), "trainingCard");
var stepNumber = /* @__PURE__ */ __name((step2) => Number.parseInt(step2.id.split("-").at(-1), 10), "stepNumber");
function courseStep(course, namespace, index, text, focus2, kind, check) {
  const id = course + "-" + String(index).padStart(2, "0");
  return S(id, 1, text, focus2, kind, check && `advanced:${namespace}:${check}`);
}
__name(courseStep, "courseStep");
var livingUnit = /* @__PURE__ */ __name((unit3) => !!unit3 && unit3.hp > 0, "livingUnit");
function hasCardMods(value, name, mods2 = []) {
  return itemName(value) === name && mods2.every((mod) => itemMods(value).includes(mod));
}
__name(hasCardMods, "hasCardMods");
function exactCard(value, name, mods2 = []) {
  return hasCardMods(value, name, mods2) && itemMods(value).length === mods2.length;
}
__name(exactCard, "exactCard");
function detailMatches(view, name, mods2 = []) {
  return view.detailVisible && exactCard(view.detailItem, name, mods2);
}
__name(detailMatches, "detailMatches");
var taskChild = /* @__PURE__ */ __name((label, done) => ({ label, done: !!done }), "taskChild");
var taskGroup = /* @__PURE__ */ __name((name, children) => ({ name, done: children.every((child) => child.done), children }), "taskGroup");
var tasksFromRows = /* @__PURE__ */ __name((rows) => rows.map(([name, entries2]) => taskGroup(name, entries2.map(([label, done]) => taskChild(label, done)))), "tasksFromRows");

// src/advanced-adaptation-plan.js
var N = { heavy: "\u91CD\u88C5\u6B69\u5175", turret: "\u5BFE\u6B69\u5175\u9283\u5EA7", mg: "\u6A5F\u95A2\u9283\u73ED", at: "\u5BFE\u6226\u8ECA\u73ED", bomb: "\u5BFE\u6B69\u5175\u7206\u6483", rocket: "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8" };
var IDS = { turret: "card_13_infantry", mg: "card_4_infantry", at: "card_12_infantry", bomb: "card_14_support", rocket: "card_13_support" };
var ZONES = [{ kind: "iron", x: 1, y: 9 }, { kind: "chem", x: 1, y: 15 }, { kind: "chem", x: 21, y: 9 }, { kind: "oil", x: 11, y: 21 }, { kind: "copper", x: 1, y: 20 }];
var BUILDINGS = [["iron", 1, 9, 0], ["chem", 1, 15, 0], ["chem", 21, 9, 0], ["oil", 11, 21, 0], ["smelter", 4, 10, 0, "iron_bar"], ["smelter", 4, 15, 0, "gunpowder"], ["smelter", 19, 12, 2, "gunpowder"], ["infantry", 7, 10, 0, "card_3_infantry"], ["support", 15, 12, 2, "card_8_support"]];
var ROUTES = [[[2, 10], [4, 10]], [[4, 10], [7, 10]], [[2, 15], [4, 15]], [[4, 15], [6, 15]], [[6, 15], [6, 11]], [[6, 11], [7, 11]], [[21, 9], [20, 9]], [[20, 9], [20, 12]], [[20, 12], [19, 12]], [[19, 12], [17, 12]], [[9, 11], [10, 11]], [[15, 12], [13, 12]], [[12, 22], [18, 22]], [[18, 22], [18, 13]], [[18, 13], [17, 13]]];
var FUEL = { kind: "smelter", x: 15, y: 22, rotation: 0, w: 1, h: 1, label: "\u71C3\u6599" };
var FUEL_ROUTES = [[[14, 22], [15, 22]], [[15, 22], [16, 22]], [[16, 22], [16, 19]], [[16, 19], [6, 19]], [[6, 19], [6, 15]]];
var must = /* @__PURE__ */ __name((error) => requireSetup("D-04", error), "must");
var FIRST = [["\u8EFD\u88C5\u6B69\u5175", 1, 0], ["\u7A81\u6483\u73ED", 2, 0], ["\u8EFD\u88C5\u6B69\u5175", 2, 1], ["\u8EFD\u88C5\u6B69\u5175", 3, 0]];
var SECOND = [["\u8EFD\u6226\u8ECA", 1, 0], [N.heavy, 2, 0], ["\u81EA\u8D70\u7832", 2, 1], ["\u8EFD\u6226\u8ECA", 3, 0]];
function spawnWave(b, list2) {
  for (const [name, c, r] of list2) if (!deploy(b, 1, trainingCard(name), c, r)) throw Error("D-04: \u6575\u914D\u7F6E\u5931\u6557 " + name);
}
__name(spawnWave, "spawnWave");
function prepareAdaptation(f, b) {
  f.zones = ZONES.map((v) => ({ ...v }));
  f.money = 2e3;
  placeTrainingBuildings(f, "D-04", BUILDINGS);
  placeTrainingRoutes(f, "D-04", ROUTES);
  must(setShippingGroups(f, [[0, 1], [2, 3]]));
  f.money = 250;
  b.scriptedOpponents = true;
  spawnWave(b, FIRST);
  if (!deploy(b, 0, trainingCard(N.heavy, ["hp"]), 2, 0)) throw Error("D-04: \u5473\u65B9\u914D\u7F6E\u5931\u6557");
}
__name(prepareAdaptation, "prepareAdaptation");

// src/advanced-training-guidance.js
var guidance = /* @__PURE__ */ __name((focus2, instruction) => ({ focus: focus2, instruction }), "guidance");
var guidanceForStep = /* @__PURE__ */ __name((step2) => (focus2, instruction = step2.text) => guidance(focus2, instruction), "guidanceForStep");
var multipleFocus = /* @__PURE__ */ __name((...targets) => ({ type: "multiple", targets }), "multipleFocus");
function handFocus(slot2, { fallback = false } = {}) {
  return fallback && slot2 < 0 ? ui("#combatHand") : ui(`#combatHand [data-hand-slot="${slot2}"]`);
}
__name(handFocus, "handFocus");
var cardHandFocus = /* @__PURE__ */ __name((factory2, name, options) => handFocus(factory2.hand.findIndex((value) => itemName(value) === name), options), "cardHandFocus");

// src/match-state-replacement.js
function replaceState(target3, fresh) {
  for (const key4 of Object.keys(target3)) {
    if (!Object.hasOwn(fresh, key4)) delete target3[key4];
  }
  Object.assign(target3, fresh);
}
__name(replaceState, "replaceState");
function applyOnlineMatchView(factory2, battle3, view) {
  const { factory: ignoredFactory, factories: ignoredFactories, stats: ignoredStats, ...remoteBattle } = view.battle;
  const rotation = factory2.rotation;
  const stats = battle3.stats;
  replaceState(factory2, { ...view.factory, rotation });
  replaceState(battle3, { ...remoteBattle, factory: factory2, stats });
}
__name(applyOnlineMatchView, "applyOnlineMatchView");

// src/advanced-training-battle.js
function resetScriptedBattle(battle3) {
  const factory2 = battle3.factory, stats = battle3.stats;
  replaceState(battle3, { ...createBattle(factory2), stats, scriptedOpponents: true });
  factory2.hand.fill(null);
}
__name(resetScriptedBattle, "resetScriptedBattle");
function clearPausedDebris(factory2, battle3, deadlines, { teams = [0], includes = /* @__PURE__ */ __name(() => true, "includes") } = {}) {
  for (const team of teams) {
    for (const [column, rows] of battle3.units[team].entries()) {
      for (const [row, unit3] of rows.entries()) {
        if (!includes(team, column, row) || !unit3 || unit3.hp > 0) continue;
        const deadline = deadlines[unit3.id] ?? (deadlines[unit3.id] = factory2.tick + Math.max(0, (unit3.deadUntil ?? battle3.time) - battle3.time));
        if (factory2.tick >= deadline) {
          rows[row] = null;
          delete deadlines[unit3.id];
        }
      }
    }
  }
}
__name(clearPausedDebris, "clearPausedDebris");
function clearScheduledDebris(factory2, battle3, deadlines, team = 0) {
  for (const [id, deadline] of Object.entries(deadlines)) {
    if (factory2.tick < deadline) continue;
    for (const rows of battle3.units[team]) {
      for (const [row, unit3] of rows.entries()) {
        if (unit3?.id === Number(id) && unit3.hp <= 0) rows[row] = null;
      }
    }
    delete deadlines[id];
  }
}
__name(clearScheduledDebris, "clearScheduledDebris");

// src/advanced-training-conveyor.js
var DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
var groupKey = /* @__PURE__ */ __name((g) => [...g].sort().join(","), "groupKey");
var warehouse = /* @__PURE__ */ __name((b) => !!b?.kind.startsWith("warehouse"), "warehouse");
function outputBelts2(f, source2) {
  const [w, h] = footprint(source2.kind, source2.rotation);
  const directions2 = catalog[source2.kind].resource ? DIR : [DIR[source2.rotation]];
  return directions2.flatMap(([dx, dy]) => Array.from({ length: dx ? h : w }, (_, i) => beltAt(
    f,
    dx === 1 ? source2.x + w : dx === -1 ? source2.x - 1 : source2.x + i,
    dy === 1 ? source2.y + h : dy === -1 ? source2.y - 1 : source2.y + i
  ))).filter(Boolean);
}
__name(outputBelts2, "outputBelts");
function terminalDestinations(f, bt) {
  const shipping = DIR.map(([dx, dy]) => [bt.x + dx, bt.y + dy]).find(([x, y]) => x >= SHIP_X && x <= SHIP_X + 1 && y >= SHIP_Y && y <= SHIP_Y + 1);
  if (shipping) {
    const c = (shipping[1] - SHIP_Y) * 2 + shipping[0] - SHIP_X;
    return ["g:" + groupKey(f.shippingGroups.find((g) => g.includes(c)))];
  }
  const result2 = [];
  for (const [dx, dy] of DIR) {
    const z = buildingAt(f, bt.x + dx, bt.y + dy);
    if (!z || catalog[z.kind].resource) continue;
    const [vx, vy] = DIR[z.rotation];
    if (warehouse(z) ? dx === -vx && dy === -vy : dx !== vx || dy !== vy) continue;
    result2.push("b:" + z.id);
    if (!warehouse(z)) break;
  }
  return result2.length ? result2 : ["blocked"];
}
__name(terminalDestinations, "terminalDestinations");
function destinations(f, source2) {
  const byId4 = new Map(f.belts.map((v) => [v.id, v])), visiting = /* @__PURE__ */ new Set(), seen = /* @__PURE__ */ new Set(), out = /* @__PURE__ */ new Set();
  function walk(bt) {
    if (!bt) {
      out.add("blocked");
      return;
    }
    if (visiting.has(bt.id)) {
      out.add("cycle");
      return;
    }
    if (seen.has(bt.id)) return;
    visiting.add(bt.id);
    if (bt.next.length) bt.next.forEach((id) => walk(byId4.get(id)));
    else terminalDestinations(f, bt).forEach((key4) => out.add(key4));
    visiting.delete(bt.id);
    seen.add(bt.id);
  }
  __name(walk, "walk");
  outputBelts2(f, source2).forEach(walk);
  return out;
}
__name(destinations, "destinations");
function referenceRouteConnected(factory2, from, to, { skipFacilities = "endpoints" } = {}) {
  const dx = Math.sign(to[0] - from[0]), dy = Math.sign(to[1] - from[1]);
  if (dx && dy) return false;
  const distance2 = Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1]);
  let points = Array.from({ length: distance2 + 1 }, (_, i) => [from[0] + i * dx, from[1] + i * dy]);
  if (skipFacilities === "all") {
    points = points.filter(([x, y]) => !buildingAt(factory2, x, y));
  } else {
    const first = buildingAt(factory2, ...from), last = buildingAt(factory2, ...to);
    if (first) while (points.length && buildingAt(factory2, ...points[0]) === first) points.shift();
    if (last) while (points.length && buildingAt(factory2, ...points.at(-1)) === last) points.pop();
  }
  const belts = points.map((point) => beltAt(factory2, ...point));
  return belts.length > 0 && belts.every(Boolean) && belts.slice(0, -1).every((belt, i) => belt.next.includes(belts[i + 1].id));
}
__name(referenceRouteConnected, "referenceRouteConnected");

// src/advanced-adaptation-training.js
var s = /* @__PURE__ */ __name((i, text, check = null, target3 = null, kind = check ? "observe" : "next") => courseStep("D-04", "adaptation", i, text, target3, kind, check), "s");
var all = /* @__PURE__ */ __name((b, team) => b.units[team].flat().filter(livingUnit), "all");
var counters = [N.turret, N.mg];
var count = /* @__PURE__ */ __name((vs, names3) => vs.filter((v) => names3.includes(itemName(v))).length, "count");
var hand = /* @__PURE__ */ __name((f, name) => f.hand.findIndex((v) => itemName(v) === name), "hand");
var chosen = /* @__PURE__ */ __name((f, kind, ids) => f.buildings.filter((v) => v.kind === kind && ids.includes(v.recipe) && v.mode === "manual"), "chosen");
var plants = /* @__PURE__ */ __name((f, kind) => f.buildings.filter((v) => v.kind === kind), "plants");
var fuelPlants = /* @__PURE__ */ __name((f) => plants(f, "smelter").filter((v) => v.recipe === "fuel"), "fuelPlants");
var at = /* @__PURE__ */ __name((b, c, r, t = 0) => b.units[t][c][r], "at");
var screen = /* @__PURE__ */ __name((u, battle3) => u.inBattle === battle3 && !u.detailVisible && u.facilityId == null && !u.removalOpen && !u.shippingOpen, "screen");
var firstRecipe = /* @__PURE__ */ __name((f) => chosen(f, "infantry", [IDS.turret, IDS.mg]), "firstRecipe");
var firstSupport = /* @__PURE__ */ __name((f) => chosen(f, "support", [IDS.bomb]), "firstSupport");
var secondRecipe = /* @__PURE__ */ __name((f) => chosen(f, "infantry", [IDS.at]), "secondRecipe");
var secondSupport = /* @__PURE__ */ __name((f) => chosen(f, "support", [IDS.rocket]), "secondSupport");
var shipped = /* @__PURE__ */ __name((f, q, names3, phase = 1) => count(f.shipped.slice(phase === 2 ? q.secondStart : 0), names3), "shipped");
function reaches(f, source2, id, seen = /* @__PURE__ */ new Set()) {
  if (seen.has(source2.id)) return false;
  const next = new Set(seen);
  next.add(source2.id);
  for (const key4 of destinations(f, source2)) {
    if (key4 === `b:${id}`) return true;
    if (!key4.startsWith("b:")) continue;
    const b = f.buildings.find((v) => v.id === Number(key4.slice(2)));
    if (b?.kind.startsWith("warehouse") && warehouseMatches(trainingCard("\u71C3\u6599"), b.warehouseMode, b.warehouseFilter) && reaches(f, b, id, next)) return true;
  }
  return false;
}
__name(reaches, "reaches");
function fuelTargets(f, q) {
  const destinationsFor = /* @__PURE__ */ __name((kind) => {
    const selected2 = kind === "infantry" ? secondRecipe(f) : secondSupport(f);
    return selected2.length ? selected2 : plants(f, kind);
  }, "destinationsFor");
  const has2 = /* @__PURE__ */ __name((kind) => destinationsFor(kind).some((dst) => fuelPlants(f).some((src) => reaches(f, src, dst.id)) && (q.fuelReceived.includes(dst.id) || inventoryCount(dst, "\u71C3\u6599") > 0)), "has");
  return { production: fuelPlants(f).length > 0 && q.fuelMade, infantry: has2("infantry"), support: has2("support") };
}
__name(fuelTargets, "fuelTargets");
var ADAPTATION_STEPS = [
  s(1, "\u5FDC\u7528\u6F14\u7FD2\u306E\u6700\u5F8C\u3067\u3059\u3002\u6575\u306E\u7DE8\u6210\u3092\u8AAD\u307F\u3001\u5DE5\u5834\u3068\u6226\u95D8\u3092\u7D44\u307F\u5408\u308F\u305B\u3066\u6709\u5229\u306B\u6226\u3044\u307E\u3057\u3087\u3046\u3002"),
  s(2, "\u6575\u306F2\u30FB3\u30FB4\u5217\u76EE\u306B\u6B69\u5175\u3092\u914D\u7F6E\u3057\u3066\u3044\u307E\u3059\u3002\u4E2D\u592E\u306F2\u4F53\u3001\u4E21\u96A3\u306F1\u4F53\u305A\u3064\u3067\u3059\u3002", null, { type: "multiple", targets: [battle(1, 0, 1), battle(2, 0, 1), battle(2, 1, 1), battle(3, 0, 1)] }),
  s(3, "\u6575\u306E\u7A81\u6483\u73ED\u306E\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u958B\u304D\u3001\u6B69\u5175\u30BF\u30B0\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u4F55\u3092\u88FD\u9020\u3059\u308C\u3070\u6709\u5229\u3067\u3057\u3087\u3046\u304B\u3002", "enemyDetail", battle(2, 0, 1)),
  s(4, "\u8A73\u7D30\u3092\u9589\u3058\u3001\u5DE5\u696D\u753B\u9762\u3078\u79FB\u52D5\u3057\u307E\u3057\u3087\u3046\u3002", "factoryView", ui("#battleButton"), "act"),
  s(5, "\u9244\u6750\u30FB\u706B\u85AC\u30FB\u539F\u6CB9\u306E\u4F9B\u7D66\u3068\u3001\u4E0A\u4E0B4\u67A0\u305A\u3064\u306E\u51FA\u8377\u533A\u753B\u3092\u7528\u610F\u3057\u3066\u3044\u307E\u3059\u3002\u521D\u671F\u30EC\u30B7\u30D4\u306F\u5FC5\u8981\u7D20\u6750\u304C\u306A\u304F\u505C\u6B62\u3057\u3066\u3044\u307E\u3059\u3002"),
  s(6, "\u6B69\u5175\u306B\u6709\u52B9\u306A\u30E6\u30CB\u30C3\u30C8\u3068\u88DC\u52A9\u30AB\u30FC\u30C9\u3092\u9078\u3073\u3001\u30EC\u30B7\u30D4\u3092\u5909\u66F4\u3057\u307E\u3057\u3087\u3046\u3002\u6A5F\u95A2\u9283\u73ED\u307E\u305F\u306F\u5BFE\u6B69\u5175\u9283\u5EA7\u3001\u5BFE\u6B69\u5175\u7206\u6483\u304C\u4F7F\u3048\u307E\u3059\u3002\u5404\u30AB\u30FC\u30C9\u3092\u9078\u3073\u300C\u3053\u306E\u30EC\u30B7\u30D4\u3092\u78BA\u5B9A\u3059\u308B\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "firstRecipes"),
  s(7, "\u5B9F\u969B\u306B\u30AB\u30FC\u30C9\u304C\u5C4A\u304F\u306E\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u30E6\u30CB\u30C3\u30C83\u679A\u3068\u5BFE\u6B69\u5175\u7206\u64831\u679A\u4EE5\u4E0A\u3092\u4F9B\u7D66\u3057\u307E\u3059\u3002\u65E7\u30AB\u30FC\u30C9\u3067\u67A0\u304C\u8A70\u307E\u3063\u305F\u3089\u6226\u95D8\u753B\u9762\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "firstSupply"),
  s(8, "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u307E\u3057\u3087\u3046\u3002", "battleView", ui("#battleButton"), "act"),
  s(9, "\u4E2D\u592E\u306B\u306F\u8010\u4E45\u5F37\u5316\u6E08\u307F\u91CD\u88C5\u6B69\u5175\u304C\u3044\u307E\u3059\u3002\u5BFE\u6B69\u5175\u30E6\u30CB\u30C3\u30C8\u30923\u4F53\u4EE5\u4E0A\u914D\u7F6E\u3057\u3001\u6575\u306E\u3044\u308B2\u30FB3\u30FB4\u5217\u76EE\u3092\u5B88\u308A\u307E\u3057\u3087\u3046\u3002\u914D\u7F6E\u306F\u81EA\u7531\u3067\u3059\u3002", "firstFormation"),
  s(10, "\u7B2C1\u6226\u3092\u958B\u59CB\u3057\u307E\u3059\u3002\u6700\u521D\u306E\u88DC\u52A9\u30AB\u30FC\u30C9\u4F7F\u7528\u307E\u3067\u6226\u95D8\u6642\u9593\u306F\u505C\u6B62\u3057\u307E\u3059\u3002", "firstStart"),
  s(11, "\u5BFE\u6B69\u5175\u7206\u6483\u3092\u6575\u6B69\u5175\u30781\u56DE\u4EE5\u4E0A\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002\u5BFE\u8C61\u306F\u81EA\u7531\u3067\u3059\u3002", "firstUse", null, "act"),
  s(12, "\u6B69\u5175\u90E8\u968A\u3092\u6483\u7834\u3057\u307E\u3057\u3087\u3046\u3002\u5DE5\u5834\u306F\u7A3C\u50CD\u3092\u7D9A\u3051\u307E\u3059\u3002\u8FFD\u52A0\u306E\u30AB\u30FC\u30C9\u3082\u81EA\u7531\u306B\u4F7F\u3048\u307E\u3059\u3002", "firstWin"),
  s(13, "\u6575\u304C\u8ECA\u4E21\u4E2D\u5FC3\u306E\u7DE8\u6210\u3078\u5909\u66F4\u3057\u307E\u3057\u305F\u3002\u751F\u304D\u6B8B\u3063\u305F\u5473\u65B9\u3001HP\u3001\u624B\u672D\u3001\u5DE5\u5834\u306F\u5F15\u304D\u7D99\u304E\u307E\u3059\u3002\u6226\u95D8\u6642\u9593\u306F\u505C\u6B62\u3057\u3001\u8010\u4E45\u5F79\u306E\u4E88\u5099\u3068\u3057\u3066\u8010\u4E45\u5F37\u5316\u6E08\u307F\u91CD\u88C5\u6B69\u51752\u679A\u3092\u7A7A\u3044\u305F\u30E6\u30CB\u30C3\u30C8\u67A0\u3078\u9806\u306B\u88DC\u7D66\u3057\u307E\u3059\u3002"),
  s(14, "\u8EFD\u6226\u8ECA\u30FB\u81EA\u8D70\u7832\u306F\u8ECA\u4E21\u30BF\u30B0\u3092\u6301\u3063\u3066\u3044\u307E\u3059\u3002\u5BFE\u6B69\u5175\u7279\u52B9\u3060\u3051\u3067\u306F\u4E0D\u5341\u5206\u3067\u3059\u3002\u4E2D\u592E\u306B\u306F\u6575\u91CD\u88C5\u6B69\u5175\u3082\u3044\u308B\u306E\u3067\u3001\u65E7\u30AB\u30FC\u30C9\u306B\u3082\u4F7F\u3044\u9053\u304C\u3042\u308A\u307E\u3059\u3002"),
  s(15, "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u3001\u5BFE\u7B56\u30AB\u30FC\u30C9\u3092\u8ABF\u3079\u307E\u3057\u3087\u3046\u3002", "factoryView", ui("#battleButton"), "act"),
  s(16, "\u6B69\u5175\u5DE5\u5834\u306E\u5BFE\u6226\u8ECA\u73ED\u3001\u88DC\u52A9\u5DE5\u5834\u306E\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u306E\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u4E21\u65B9\u958B\u304D\u3001\u5FC5\u8981\u7D20\u6750\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", "research"),
  s(17, "\u539F\u6CB9\u3092\u71C3\u6599\u3078\u52A0\u5DE5\u3057\u30012\u3064\u306E\u5DE5\u5834\u3078\u4F9B\u7D66\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u52A0\u5DE5\u7089\u306F\u81EA\u52D5\u751F\u7523\u3067\u3082\u69CB\u3044\u307E\u305B\u3093\u3002\u65E2\u5B58\u306E\u9244\u6750\u30FB\u706B\u85AC\u30E9\u30A4\u30F3\u306F\u518D\u5229\u7528\u3067\u304D\u307E\u3059\u3002\u30EC\u30B7\u30D4\u5909\u66F4\u3092\u5148\u306B\u3057\u3066\u3082\u69CB\u3044\u307E\u305B\u3093\u3002", "conversion"),
  s(18, "\u5BFE\u6226\u8ECA\u73ED\u3068\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u3092\u9078\u3073\u3001\u305D\u308C\u305E\u308C\u300C\u3053\u306E\u30EC\u30B7\u30D4\u3092\u78BA\u5B9A\u3059\u308B\u300D\u3092\u62BC\u3057\u307E\u3057\u3087\u3046\u3002\u30D7\u30EC\u30D3\u30E5\u30FC\u3084\u81EA\u52D5\u751F\u7523\u3060\u3051\u3067\u306F\u9054\u6210\u306B\u306A\u308A\u307E\u305B\u3093\u3002", "secondRecipes"),
  s(19, "\u65B0\u3057\u3044\u30AB\u30FC\u30C9\u3092\u5B9F\u969B\u306B\u51FA\u8377\u3057\u307E\u3057\u3087\u3046\u3002\u65E7\u88DC\u52A9\u30AB\u30FC\u30C9\u3067\u67A0\u304C\u57CB\u307E\u3063\u305F\u3089\u3001\u6226\u95D8\u753B\u9762\u3067\u6575\u3078\u4F7F\u3048\u307E\u3059\uFF08\u6226\u95D8\u6642\u9593\u306F\u505C\u6B62\u4E2D\uFF09\u3002\u65E7\u30E6\u30CB\u30C3\u30C8\u306F\u914D\u7F6E\u30FB\u81EA\u58CA\u3067\u6574\u7406\u3067\u304D\u307E\u3059\u3002", "secondSupply"),
  s(20, "\u6226\u95D8\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002", "battleView", ui("#battleButton"), "act"),
  s(21, "\u5BFE\u6226\u8ECA\u73ED2\u4F53\u4EE5\u4E0A\u3092\u914D\u7F6E\u3057\u3001\u6575\u306E\u3044\u308B2\u30FB3\u30FB4\u5217\u76EE\u3092\u5B88\u308A\u307E\u3057\u3087\u3046\u3002\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u30821\u679A\u4EE5\u4E0A\u78BA\u4FDD\u3057\u307E\u3059\u3002\u65E2\u5B58\u90E8\u968A\u3068\u4E88\u5099\u306E\u91CD\u88C5\u6B69\u5175\u3092\u6D3B\u7528\u3057\u3001\u914D\u7F6E\u306F\u81EA\u7531\u3067\u3059\u3002", "secondFormation"),
  s(22, "\u6700\u7D42\u6226\u95D8\u3092\u958B\u59CB\u3057\u307E\u3059\u3002\u6700\u521D\u306E\u30ED\u30B1\u30C3\u30C8\u4F7F\u7528\u307E\u3067\u6226\u95D8\u6642\u9593\u306F\u505C\u6B62\u3057\u307E\u3059\u3002", "secondStart"),
  s(23, "\u65B0\u3057\u304F\u88FD\u9020\u3057\u305F\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u3092\u8ECA\u4E21\u30781\u56DE\u4EE5\u4E0A\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002\u524D\u885B\u3092\u7121\u8996\u3057\u3066\u81EA\u8D70\u7832\u3092\u72D9\u3046\u3053\u3068\u3082\u3067\u304D\u307E\u3059\u3002", "secondUse", null, "act"),
  s(24, "\u65B0\u65E7\u306E\u6226\u529B\u3092\u6D3B\u7528\u3057\u3066\u6575\u90E8\u968A\u3092\u6483\u7834\u3057\u307E\u3057\u3087\u3046\u3002\u6226\u95D8\u4E2D\u3082\u5DE5\u5834\u6539\u9020\u30FB\u8FFD\u52A0\u751F\u7523\u30FB\u30AB\u30FC\u30C9\u4F7F\u7528\u304C\u53EF\u80FD\u3067\u3059\u3002", "secondWin"),
  s(25, "\u6226\u6CC1\u3092\u898B\u3066\u5FC5\u8981\u306A\u30AB\u30FC\u30C9\u3092\u8003\u3048\u3001\u5DE5\u5834\u3092\u5909\u5316\u3055\u305B\u308B\u3053\u3068\u3082\u6226\u8853\u3067\u3059\u3002\u5DE5\u5834\u306E\u751F\u7523\u529B\u3068\u6226\u5834\u3067\u306E\u5224\u65AD\u3092\u7D44\u307F\u5408\u308F\u305B\u307E\u3057\u3087\u3046\u3002"),
  s(26, "\u6700\u7D42\u6F14\u7FD2\u30AF\u30EA\u30A2\uFF01 \u751F\u7523\u30FB\u4F9B\u7D66\u30FB\u5F37\u5316\u30FB\u914D\u7F6E\u30FB\u76F8\u6027\u3092\u6D3B\u7528\u3057\u3066\u3001\u81EA\u5206\u3060\u3051\u306E\u5DE5\u5834\u3068\u6226\u8853\u3067\u6226\u3044\u307E\u3057\u3087\u3046\u3002")
];
var createAdaptationSession = /* @__PURE__ */ __name(() => ({ stage: 1, secondStart: 0, firstUsed: false, secondUsed: false, firstWon: false, secondWon: false, failed: false, seen: [], fuelMade: false, fuelReceived: [], reserve: 0, cleanup: {} }), "createAdaptationSession");
var snapshotAdaptation = /* @__PURE__ */ __name((q) => JSON.parse(JSON.stringify(q)), "snapshotAdaptation");
var restoreAdaptation = /* @__PURE__ */ __name((q) => ({ ...snapshotAdaptation(q), failed: false }), "restoreAdaptation");
function adaptationEnter(st, b, q) {
  const i = stepNumber(st), f = b.factory;
  if (i === 11 || i === 23) b.time = Math.max(b.time, b.ready);
  if (i === 13 && q.stage === 1) {
    q.stage = 2;
    q.secondStart = f.shipped.length;
    q.reserve = 2;
    b.units[1] = Array.from({ length: 5 }, () => [null, null]);
    spawnWave(b, SECOND);
  }
  return i !== 12 && i !== 24;
}
__name(adaptationEnter, "adaptationEnter");
function adaptationPulse(f, b, u, q) {
  const name = itemName(u.detailItem) || u.detailPath?.at(-1);
  if (q.stage === 2 && u.detailVisible && [N.at, N.rocket].includes(name) && !q.seen.includes(name)) q.seen.push(name);
  if (q.stage === 2) {
    if (fuelPlants(f).some((v) => itemName(v.output) === "\u71C3\u6599") || f.belts.some((v) => itemName(v.item) === "\u71C3\u6599")) q.fuelMade = true;
    for (const dst of [...plants(f, "infantry"), ...plants(f, "support")]) if (inventoryCount(dst, "\u71C3\u6599") > 0) {
      q.fuelMade = true;
      if (!q.fuelReceived.includes(dst.id)) q.fuelReceived.push(dst.id);
    }
    while (q.reserve > 0) {
      const slot2 = f.hand.slice(0, 4).findIndex((v) => !v);
      if (slot2 < 0) break;
      f.hand[slot2] = trainingCard(N.heavy, ["hp"]);
      q.reserve--;
    }
  }
  clearPausedDebris(f, b, q.cleanup);
}
__name(adaptationPulse, "adaptationPulse");
function adaptationTasks(st, f, q, b, u) {
  const i = stepNumber(st), fuel = fuelTargets(f, q);
  if (i === 6 || i === 7) return [taskGroup("\u5BFE\u6B69\u5175\u30E6\u30CB\u30C3\u30C8", [taskChild("\u6A5F\u95A2\u9283\u73ED\u307E\u305F\u306F\u5BFE\u6B69\u5175\u9283\u5EA7\u306E\u30EC\u30B7\u30D4\u3092\u624B\u52D5\u78BA\u5B9A", firstRecipe(f).length), ...i === 7 ? [taskChild("\u5BFE\u6B69\u5175\u30E6\u30CB\u30C3\u30C8\u30923\u679A\u4EE5\u4E0A\u51FA\u8377", shipped(f, q, counters) >= 3), taskChild("\u624B\u672D\u307E\u305F\u306F\u6226\u5834\u306B3\u4F53\u4EE5\u4E0A\u78BA\u4FDD", count(f.hand, counters) + count(all(b, 0), counters) >= 3)] : []]), taskGroup("\u5BFE\u6B69\u5175\u88DC\u52A9\u30AB\u30FC\u30C9", [taskChild("\u5BFE\u6B69\u5175\u7206\u6483\u306E\u30EC\u30B7\u30D4\u3092\u624B\u52D5\u78BA\u5B9A", firstSupport(f).length), ...i === 7 ? [taskChild("\u5BFE\u6B69\u5175\u7206\u6483\u3092\u51FA\u8377", shipped(f, q, [N.bomb]) > 0), taskChild("\u5BFE\u6B69\u5175\u7206\u6483\u3092\u624B\u672D\u306B\u78BA\u4FDD", hand(f, N.bomb) >= 0)] : []])];
  if (i === 9 || i === 10) return [taskGroup("\u5473\u65B9\u7DE8\u6210", [taskChild("\u5BFE\u6B69\u5175\u30E6\u30CB\u30C3\u30C83\u4F53\u4EE5\u4E0A\u3092\u914D\u7F6E", count(all(b, 0), counters) >= 3), ...[1, 2, 3].map((c) => taskChild(`${c + 1}\u5217\u76EE\u306B\u751F\u5B58\u4E2D\u306E\u5473\u65B9`, b.units[0][c].some(livingUnit)))]), taskGroup("\u6226\u95D8\u6E96\u5099", [taskChild("\u5BFE\u6B69\u5175\u7206\u6483\u30921\u679A\u4EE5\u4E0A\u78BA\u4FDD", hand(f, N.bomb) >= 0), taskChild("\u6226\u95D8\u753B\u9762\u3067\u8A73\u7D30\u3092\u9589\u3058\u308B", screen(u, true))])];
  if (i === 16) return [taskGroup("\u88FD\u9020\u30EC\u30B7\u30D4\u306E\u8ABF\u67FB", [taskChild("\u5BFE\u6226\u8ECA\u73ED\u306E\u8A73\u7D30\u3092\u78BA\u8A8D", q.seen.includes(N.at)), taskChild("\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u306E\u8A73\u7D30\u3092\u78BA\u8A8D", q.seen.includes(N.rocket))])];
  if ([17, 18, 19].includes(i)) {
    const tasks = [];
    if (i !== 18) tasks.push(taskGroup("\u71C3\u6599\u306E\u751F\u7523\u30FB\u4F9B\u7D66", [taskChild("\u71C3\u6599\u3092\u5B9F\u969B\u306B\u88FD\u9020", fuel.production), taskChild("\u6B69\u5175\u5DE5\u5834\u3078\u306E\u7D4C\u8DEF\u3068\u642C\u5165\u5B9F\u7E3E", fuel.infantry), taskChild("\u88DC\u52A9\u5DE5\u5834\u3078\u306E\u7D4C\u8DEF\u3068\u642C\u5165\u5B9F\u7E3E", fuel.support)]));
    if (i !== 17) tasks.push(taskGroup("\u5BFE\u8ECA\u4E21\u30E6\u30CB\u30C3\u30C8", [taskChild("\u5BFE\u6226\u8ECA\u73ED\u306E\u30EC\u30B7\u30D4\u3092\u624B\u52D5\u78BA\u5B9A", secondRecipe(f).length), ...i === 19 ? [taskChild("\u8EE2\u63DB\u5F8C\u306B\u5BFE\u6226\u8ECA\u73ED\u30922\u679A\u4EE5\u4E0A\u51FA\u8377", shipped(f, q, [N.at], 2) >= 2), taskChild("\u624B\u672D\u307E\u305F\u306F\u6226\u5834\u306B2\u4F53\u4EE5\u4E0A\u78BA\u4FDD", count(f.hand, [N.at]) + count(all(b, 0), [N.at]) >= 2)] : []]), taskGroup("\u5BFE\u8ECA\u4E21\u88DC\u52A9\u30AB\u30FC\u30C9", [taskChild("\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u306E\u30EC\u30B7\u30D4\u3092\u624B\u52D5\u78BA\u5B9A", secondSupport(f).length), ...i === 19 ? [taskChild("\u8EE2\u63DB\u5F8C\u306B\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u3092\u51FA\u8377", shipped(f, q, [N.rocket], 2) > 0), taskChild("\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u3092\u624B\u672D\u306B\u78BA\u4FDD", hand(f, N.rocket) >= 0)] : []]));
    return tasks;
  }
  if (i === 21 || i === 22) return [taskGroup("\u5473\u65B9\u7DE8\u6210", [taskChild("\u5BFE\u6226\u8ECA\u73ED2\u4F53\u4EE5\u4E0A\u3092\u914D\u7F6E", count(all(b, 0), [N.at]) >= 2), ...[1, 2, 3].map((c) => taskChild(`${c + 1}\u5217\u76EE\u306B\u751F\u5B58\u4E2D\u306E\u5473\u65B9`, b.units[0][c].some(livingUnit)))]), taskGroup("\u6226\u95D8\u6E96\u5099", [taskChild("\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u30921\u679A\u4EE5\u4E0A\u78BA\u4FDD", hand(f, N.rocket) >= 0), taskChild("\u6226\u95D8\u753B\u9762\u3067\u8A73\u7D30\u3092\u9589\u3058\u308B", screen(u, true))])];
  return [];
}
__name(adaptationTasks, "adaptationTasks");
function adaptationReady(f, check, u, b, q) {
  const k = check.split(":")[2];
  switch (k) {
    case "enemyDetail":
      return u.inBattle && u.detailVisible && itemName(u.detailItem) === "\u7A81\u6483\u73ED";
    case "factoryView":
      return screen(u, false);
    case "battleView":
      return screen(u, true);
    case "firstUse":
      return q.firstUsed;
    case "secondUse":
      return q.secondUsed;
    case "firstWin":
      return q.firstWon;
    case "secondWin":
      return q.secondWon;
    default: {
      const st = ADAPTATION_STEPS.find((v) => v.check === check), tasks = st ? adaptationTasks(st, f, q, b, u) : [];
      return tasks.length > 0 && tasks.every((t) => t.done);
    }
  }
}
__name(adaptationReady, "adaptationReady");
var fail = /* @__PURE__ */ __name((message) => ({ hold: true, failed: true, retryLabel: "\u30C1\u30A7\u30C3\u30AF\u30DD\u30A4\u30F3\u30C8\u304B\u3089\u518D\u6311\u6226", message }), "fail");
function adaptationControl(st, f, b, q) {
  const i = stepNumber(st);
  if (q.failed) return fail("\u30C1\u30A7\u30C3\u30AF\u30DD\u30A4\u30F3\u30C8\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
  if (i === 12 || i === 24) {
    if (!all(b, 1).length) {
      if (i === 12 && q.firstUsed) q.firstWon = true;
      else if (i === 24 && q.secondUsed) q.secondWon = true;
      else return fail("\u5FC5\u8981\u306A\u5BFE\u7B56\u30AB\u30FC\u30C9\u3092\u4F7F\u7528\u3057\u3066\u304B\u3089\u6575\u3092\u6483\u7834\u3057\u307E\u3057\u3087\u3046\u3002");
      return { hold: true };
    }
    if (b.victor || !all(b, 0).length && f.hand.every((v) => !v)) return fail("\u6226\u7DDA\u304C\u5D29\u308C\u307E\u3057\u305F\u3002\u30C1\u30A7\u30C3\u30AF\u30DD\u30A4\u30F3\u30C8\u304B\u3089\u518D\u6311\u6226\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  if (i < 11 && !all(b, 1).some((v) => v.tags.includes("\u6B69\u5175"))) return fail("\u6B69\u5175\u3092\u3059\u3079\u3066\u6483\u7834\u3059\u308B\u524D\u306B\u3001\u7B2C1\u6226\u306E\u6E96\u5099\u3092\u3057\u307E\u3057\u3087\u3046\u3002");
  if (i >= 13 && i < 23 && !all(b, 1).some((v) => v.tags.includes("\u8ECA\u4E21"))) return fail("\u8ECA\u4E21\u3092\u3059\u3079\u3066\u6483\u7834\u3059\u308B\u524D\u306B\u3001\u65B0\u3057\u3044\u5BFE\u7B56\u30AB\u30FC\u30C9\u306E\u6E96\u5099\u3092\u3057\u307E\u3057\u3087\u3046\u3002");
  return null;
}
__name(adaptationControl, "adaptationControl");
function adaptationCommand(st, type, p, f, b) {
  const i = stepNumber(st), name = itemName(f.hand[p.slot]);
  if (["BUILD_FACILITY", "REMOVE_AT", "PLACE_BELT", "SELECT_RECIPE", "SET_WAREHOUSE", "SET_SHIPPING_GROUPS"].includes(type)) return i >= 6 && i <= 24 ? null : "\u5DE5\u5834\u64CD\u4F5C\u306F\u751F\u7523\u8AB2\u984C\u3067\u884C\u3044\u307E\u3057\u3087\u3046\u3002";
  if (type === "DEPLOY_UNIT" || type === "SELF_DESTRUCT") return i >= 6 && i <= 24 ? null : "\u914D\u7F6E\u306F\u6226\u95D8\u6E96\u5099\u3067\u884C\u3044\u307E\u3057\u3087\u3046\u3002";
  if (type === "PLAY_CARD") {
    if (i < 6 || i > 24) return "\u30AB\u30FC\u30C9\u306E\u4F7F\u7528\u306F\u5B9F\u6226\u8AB2\u984C\u3067\u884C\u3044\u307E\u3057\u3087\u3046\u3002";
    if (i < 11 && name === N.bomb) return "\u5BFE\u6B69\u5175\u7206\u6483\u306F\u7B2C1\u6226\u958B\u59CB\u6642\u306B\u4F7F\u7528\u3057\u307E\u3059\u3002";
    if (i >= 13 && i < 23 && name === N.rocket) return "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u306F\u6700\u7D42\u6226\u95D8\u958B\u59CB\u6642\u306B\u4F7F\u7528\u3057\u307E\u3059\u3002\u65E7\u30AB\u30FC\u30C9\u306F\u4ECA\u3082\u4F7F\u7528\u3067\u304D\u307E\u3059\u3002";
    if (i === 11 && name === N.bomb && p.target && !(p.target.team === 1 && at(b, p.target.column, p.target.row, 1)?.tags.includes("\u6B69\u5175"))) return "\u6B69\u5175\u30BF\u30B0\u306E\u6575\u3078\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002";
    if (i === 23 && name === N.rocket && p.target && !(p.target.team === 1 && at(b, p.target.column, p.target.row, 1)?.tags.includes("\u8ECA\u4E21"))) return "\u8ECA\u4E21\u30BF\u30B0\u306E\u6575\u3078\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002";
    return null;
  }
  return null;
}
__name(adaptationCommand, "adaptationCommand");
function adaptationAfter(type, name, result2, f, b, q, p) {
  if (!result2.ok || type !== "PLAY_CARD" || !p.target) return;
  const t = p.target, v = at(b, t.column, t.row, t.team);
  if (t.team !== 1) return;
  if (q.stage === 1 && name === N.bomb && v?.tags.includes("\u6B69\u5175")) q.firstUsed = true;
  if (q.stage === 2 && name === N.rocket && v?.tags.includes("\u8ECA\u4E21")) q.secondUsed = true;
}
__name(adaptationAfter, "adaptationAfter");
var adaptationGhosts = /* @__PURE__ */ __name(() => ({ buildings: [FUEL], routes: FUEL_ROUTES }), "adaptationGhosts");
var close = /* @__PURE__ */ __name(() => guidance(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "close");
var closeModal = /* @__PURE__ */ __name(() => guidance(ui("#modalPanel .modal-heading button"), "\u65BD\u8A2D\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "closeModal");
var handFocus2 = /* @__PURE__ */ __name((f, name) => cardHandFocus(f, name, { fallback: true }), "handFocus");
function recipeGuide(f, u, kind, id, detail2 = false) {
  const b = plants(f, kind).find((v) => kind === "smelter" ? v.x === FUEL.x && v.y === FUEL.y : true);
  if (!b) return guidance(null, "\u5FC5\u8981\u306A\u5DE5\u5834\u3092\u5EFA\u8A2D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  if (u.detailVisible) return close();
  if (u.facilityId != null && u.facilityId !== b.id) return closeModal();
  if (u.facilityId === b.id) {
    const sel = `[data-recipe-id="${id}"]`;
    return guidance(ui(detail2 ? sel + " .fcg-card" : globalThis.document?.querySelector?.(sel + ".selected") ? ".recipe-confirm" : sel), detail2 ? "\u30AB\u30FC\u30C9\u3092\u9577\u62BC\u3057\u3057\u3066\u8A73\u7D30\u3092\u958B\u304D\u3001\u5FC5\u8981\u7D20\u6750\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002" : "\u30AB\u30FC\u30C9\u3092\u9078\u629E\u3057\u300C\u3053\u306E\u30EC\u30B7\u30D4\u3092\u78BA\u5B9A\u3059\u308B\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  if (u.tool === "belt") return guidance(ui("#belts"), "\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u3057\u307E\u3057\u3087\u3046\u3002");
  if (u.pending) return guidance(ui("#floatingActions button:last-child"), "\u4EEE\u914D\u7F6E\u3092\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  if (u.tool === "build") return guidance(ui("#belts"), "\u30D9\u30EB\u30C8\u30DC\u30BF\u30F3\u3092\u62BC\u3057\u3001\u3082\u3046\u4E00\u5EA6\u62BC\u3057\u3066\u901A\u5E38\u30E2\u30FC\u30C9\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
  return guidance(cell(b.x, b.y), "\u65BD\u8A2D\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002");
}
__name(recipeGuide, "recipeGuide");
var segment = /* @__PURE__ */ __name((f, a8, z) => referenceRouteConnected(f, a8, z, { skipFacilities: "all" }), "segment");
function fuelGuide(f, u, q) {
  const target3 = buildingAt(f, FUEL.x, FUEL.y), fuel = fuelTargets(f, q);
  if (fuel.production && fuel.infantry && fuel.support) return null;
  if (u.detailVisible) return close();
  if (u.removalOpen) return guidance(ui("#modalPanel .modal-actions .danger"), "\u64A4\u53BB\u3092\u78BA\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002");
  if (u.facilityId != null && !(target3 && u.facilityId === target3.id && target3.kind === "smelter" && target3.recipe !== "fuel" && !(target3.mode === "auto" && !target3.recipe))) return closeModal();
  if (!target3 && !fuelPlants(f).length) {
    if (beltAt(f, FUEL.x, FUEL.y)) {
      if (u.tool === "belt" || u.tool === "build") return guidance(ui("#belts"), "\u30D9\u30EB\u30C8\u30DC\u30BF\u30F3\u3092\u4F7F\u3063\u3066\u901A\u5E38\u30E2\u30FC\u30C9\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
      return guidance(u.removalOpen ? ui("#modalPanel .modal-actions .danger") : cell(FUEL.x, FUEL.y), "\u6307\u5B9A\u306E\u30D9\u30EB\u30C8\u3092\u30C0\u30D6\u30EB\u30BF\u30C3\u30D7\u3057\u3066\u64A4\u53BB\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    if (u.pending) return guidance(ui(u.rotation !== 0 ? "#floatingActions button:nth-child(2)" : "#floatingActions button:first-child"), "\u52A0\u5DE5\u7089\u3092\u53F3\u5411\u304D\u306B\u3057\u3066\u5EFA\u7BC9\u3092\u78BA\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002");
    if (u.tool !== "build" || u.kind !== "smelter") return u.category !== "process" ? guidance(ui('.tab[data-category="process"]'), "\u52A0\u5DE5\u30BF\u30D6\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002") : guidance(ui('#buildingCards [data-kind="smelter"]'), "\u52A0\u5DE5\u7089\u3092\u9078\u629E\u3057\u307E\u3057\u3087\u3046\u3002");
    return guidance(cell(FUEL.x, FUEL.y), "\u52A0\u5DE5\u7089\u3092\u4EEE\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  if (target3?.kind === "smelter" && target3.recipe !== "fuel" && !(target3.mode === "auto" && !target3.recipe)) return recipeGuide(f, u, "smelter", "fuel");
  if (target3?.kind === "smelter" && target3.rotation === 0) {
    const route = FUEL_ROUTES.find(([a8, z]) => !segment(f, a8, z));
    if (route) {
      if (u.tool !== "belt") return guidance(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u3092\u9078\u629E\u3057\u307E\u3057\u3087\u3046\u3002");
      const [a8, z] = route;
      if (u.beltStart && (u.beltStart.x !== a8[0] || u.beltStart.y !== a8[1])) return guidance(ui("#belts"), "\u59CB\u70B9\u3092\u9078\u3073\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
      return guidance(cell(...u.beltStart ? z : a8), u.beltStart ? "\u7D42\u70B9\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002" : "\u59CB\u70B9\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002");
    }
  }
  return guidance(null, "\u71C3\u6599\u304C\u4E21\u5DE5\u5834\u306B\u5C4A\u304F\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002\u72EC\u81EA\u306E\u914D\u7F6E\u3067\u306F\u52A0\u5DE5\u7089\u306E\u51FA\u53E3\u3068\u5404\u5DE5\u5834\u306E\u5165\u53E3\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
}
__name(fuelGuide, "fuelGuide");
function adaptationGuidance({ step: st, ui: u, factory: f, battle: b, session: q, level }) {
  const i = stepNumber(st), k = st.check?.split(":")[2], text = st.text;
  if (i === 3) return u.detailVisible ? guidance(ui("#cardDetailPanel [data-card-tags]"), text) : guidance(battle(2, 0, 1), text);
  if (["factoryView", "battleView"].includes(k)) {
    if (u.detailVisible) return close();
    if (u.facilityId != null || u.removalOpen || u.shippingOpen) return closeModal();
    return guidance(ui("#battleButton"), text);
  }
  if (i === 16) {
    if (!level) return guidance(null, text);
    const name = !q.seen.includes(N.at) ? N.at : !q.seen.includes(N.rocket) ? N.rocket : null;
    if (!name) return guidance(null, "\u4E21\u65B9\u306E\u5FC5\u8981\u7D20\u6750\u3092\u78BA\u8A8D\u3057\u307E\u3057\u305F\u3002");
    return recipeGuide(f, u, name === N.at ? "infantry" : "support", name === N.at ? IDS.at : IDS.rocket, true);
  }
  if (i === 11 || i === 23) {
    const name = i === 11 ? N.bomb : N.rocket, tag = i === 11 ? "\u6B69\u5175" : "\u8ECA\u4E21";
    if (!u.inBattle) return guidance(ui("#battleButton"), "\u6226\u95D8\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (u.detailVisible) return close();
    return u.supportPending ? guidance({ type: "multiple", targets: all(b, 1).filter((v) => v.tags.includes(tag)).map((v) => battle(v.column, v.row, 1)) }, `${tag}\u30BF\u30B0\u306E\u6575\u3092\u9078\u629E\u3057\u307E\u3057\u3087\u3046\u3002`) : guidance(handFocus2(f, name), `${name}\u3092\u6226\u5834\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u307E\u3057\u3087\u3046\u3002`);
  }
  if ([6, 7, 17, 18, 19].includes(i)) {
    const newPhase = i >= 17, unitNames = newPhase ? [N.at] : counters, supportName = newPhase ? N.rocket : N.bomb;
    const wrongUnit = f.hand.slice(0, 4).every(Boolean) && count(f.hand, unitNames) + count(all(b, 0), unitNames) < (newPhase ? 2 : 3);
    const wrongSupport = f.hand.slice(4).every(Boolean) && hand(f, supportName) < 0;
    if ([7, 19].includes(i) && (wrongUnit || wrongSupport)) {
      if (u.detailVisible) return close();
      if (u.facilityId != null) return closeModal();
      if (!u.inBattle) return guidance(ui("#battleButton"), "\u624B\u672D\u304C\u6E80\u676F\u3067\u3059\u3002\u6226\u95D8\u753B\u9762\u3067\u65E7\u30AB\u30FC\u30C9\u3092\u4F7F\u7528\u30FB\u914D\u7F6E\u3057\u3066\u7A7A\u304D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002");
      return guidance(ui("#combatHand"), wrongSupport ? "\u65E7\u88DC\u52A9\u30AB\u30FC\u30C9\u3092\u4F7F\u7528\u3057\u3066\u7A7A\u304D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002" : "\u65E7\u30E6\u30CB\u30C3\u30C8\u3092\u7A7A\u304D\u30DE\u30B9\u3078\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u7A7A\u304D\u304C\u306A\u3051\u308C\u3070\u4E0D\u8981\u306A\u30E6\u30CB\u30C3\u30C8\u3092\u81EA\u58CA\u3057\u300110\u79D2\u5F8C\u306B\u914D\u7F6E\u3067\u304D\u307E\u3059\u3002");
    }
    if (!level) return guidance(null, text);
    if (u.inBattle) return guidance(ui("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if ([17, 19].includes(i)) {
      const a8 = fuelGuide(f, u, q);
      if (a8) return a8;
    }
    if ([6, 7, 18, 19].includes(i)) {
      if (!(newPhase ? secondRecipe(f) : firstRecipe(f)).length) return recipeGuide(f, u, "infantry", newPhase ? IDS.at : IDS.turret);
      if (!(newPhase ? secondSupport(f) : firstSupport(f)).length) return recipeGuide(f, u, "support", newPhase ? IDS.rocket : IDS.bomb);
    }
    return guidance(null, "\u30AB\u30FC\u30C9\u306E\u642C\u9001\u3068\u51FA\u8377\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  if ([9, 10, 21, 22].includes(i) && level) {
    if (!u.inBattle) return guidance(ui("#battleButton"), "\u6226\u95D8\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (u.detailVisible) return close();
    const names3 = i <= 10 ? counters : [N.at];
    for (const c of [1, 2, 3]) {
      if (i >= 21 && c !== 2 && !at(b, c, 0) && hand(f, N.heavy) >= 0) return guidance({ type: "multiple", targets: [handFocus2(f, N.heavy), battle(c, 0)] }, "\u4E88\u5099\u306E\u91CD\u88C5\u6B69\u5175\u3092\u524D\u885B\u306B\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
      const slot2 = f.hand.findIndex((v) => names3.includes(itemName(v)));
      if (slot2 < 0) break;
      const r = !at(b, c, 0) ? 0 : !at(b, c, 1) ? 1 : -1;
      if (r >= 0 && (i <= 10 ? !b.units[0][c].some((v) => livingUnit(v) && names3.includes(v.name)) : c !== 2 && !b.units[0][c].some((v) => livingUnit(v) && v.name === N.at))) return guidance({ type: "multiple", targets: [ui(`#combatHand [data-hand-slot="${slot2}"]`), battle(c, r)] }, "\u5BFE\u7B56\u30E6\u30CB\u30C3\u30C8\u3092\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    return guidance(null, text);
  }
  return guidance(st.focus, text);
}
__name(adaptationGuidance, "adaptationGuidance");

// src/advanced-meta-training.js
var H = "\u91CD\u88C5\u6B69\u5175";
var T = "\u8EFD\u6226\u8ECA";
var A = "\u81EA\u8D70\u7832";
var I = "\u7A81\u6483\u73ED";
var R = "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8";
var B = "\u5BFE\u6B69\u5175\u7206\u6483";
var E = "\u8EFD\u5EA6EMP";
var K = "\u5BFE\u6226\u8ECA\u73ED";
var G = "\u5BFE\u6B69\u5175\u9283\u5EA7";
var at2 = /* @__PURE__ */ __name((b, c, r, t = 1) => b.units[t][c][r], "at");
var s2 = /* @__PURE__ */ __name((i, text, target3 = null, check = null, kind = check ? "observe" : "next") => courseStep("D-03", "meta", i, text, target3, kind, check), "s");
var enemy = /* @__PURE__ */ __name((c, r = 0) => battle(c, r, 1), "enemy");
var META_STEPS = [
  s2(1, "\u4ECA\u56DE\u306F\u6575\u306E\u30BF\u30B0\u3084\u7279\u6B8A\u52B9\u679C\u306B\u5FDC\u3058\u3066\u3001\u6709\u52B9\u306A\u5BFE\u7B56\u30AB\u30FC\u30C9\u3092\u9078\u3076\u65B9\u6CD5\u3092\u5B66\u3073\u307E\u3057\u3087\u3046\u3002"),
  s2(2, "\u8EFD\u6226\u8ECA\u306E\u8A73\u7D30\u3092\u958B\u304D\u3001\u8ECA\u4E21\u30FB\u6A5F\u68B0\u30FB\u88C5\u7532\u30BF\u30B0\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", enemy(1), "tankDetail"),
  s2(3, "\u91CD\u88C5\u6B69\u5175\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u88C5\u7532\u30BF\u30B0\u306F\u3042\u308A\u307E\u3059\u304C\u8ECA\u4E21\u30BF\u30B0\u306F\u3042\u308A\u307E\u305B\u3093\u3002", enemy(2), "heavyDetail"),
  s2(4, "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u8ECA\u4E21\u306B\u306F120\u3001\u305D\u308C\u4EE5\u5916\u306B\u306F20\u78BA\u5B9A\u30C0\u30E1\u30FC\u30B8\u3092\u4E0E\u3048\u307E\u3059\u3002", null, "rocketDetail"),
  s2(5, "\u88DC\u52A9\u30AB\u30FC\u30C9\u4F7F\u7528\u5B9F\u9A13\u3092\u958B\u59CB\u3057\u307E\u3059\u3002\u6E96\u5099\u6642\u9593\u3092\u7D42\u4E86\u3057\u3001\u6226\u95D8\u3092\u505C\u6B62\u3057\u305F\u307E\u307E\u6575\u3092\u5BFE\u8C61\u306B\u30AB\u30FC\u30C9\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002", null, "start"),
  s2(6, "\u307E\u305A\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u3092\u91CD\u88C5\u6B69\u5175\u306B\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002\u30AB\u30FC\u30C9\u3092\u6226\u5834\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3001\u65753\u5217\u76EE\u306E\u524D\u885B\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002", enemy(2), "heavyHit", "act"),
  s2(7, "\u91CD\u88C5\u6B69\u5175\u306B\u306F20\u30C0\u30E1\u30FC\u30B8\u3067\u3057\u305F\u3002\u4ECA\u5EA6\u306F\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8\u3092\u540C\u3058\u5217\u306E\u5F8C\u885B\u306E\u81EA\u8D70\u7832\u3078\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002", enemy(2, 1), "artHit", "act"),
  s2(8, "\u81EA\u8D70\u7832\u306B\u306F120\u30C0\u30E1\u30FC\u30B8\uFF01 \u8ECA\u4E21\u7279\u52B9\u306F6\u500D\u3067\u3001\u524D\u885B\u3082\u7121\u8996\u3067\u304D\u307E\u3059\u3002\u6B21\u306B\u5BFE\u6B69\u5175\u7206\u6483\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002", null, "bombDetail"),
  s2(9, "\u5BFE\u6B69\u5175\u7206\u6483\u30924\u5217\u76EE\u306E\u6575\u7A81\u6483\u73ED\u306B\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002\u6B69\u5175\u306B\u306F80\u3001\u305D\u308C\u4EE5\u5916\u306B\u306F15\u78BA\u5B9A\u30C0\u30E1\u30FC\u30B8\u3067\u3059\u3002", enemy(3), "bombHit", "act"),
  s2(10, "\u7A81\u6483\u73ED\u306B80\u30C0\u30E1\u30FC\u30B8\u3092\u4E0E\u3048\u307E\u3057\u305F\u3002\u8EFD\u5EA6EMP\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u6A5F\u68B0\u307E\u305F\u306F\u8ECA\u4E21\u306E\u901A\u5E38\u653B\u6483\u306E\u88C5\u586B\u30924\u79D2\u505C\u6B62\u3057\u307E\u3059\u3002\u652F\u63F4\u52B9\u679C\u306F\u505C\u6B62\u3057\u307E\u305B\u3093\u3002", null, "empDetail"),
  s2(11, "\u8EFD\u5EA6EMP\u3092\u65753\u5217\u76EE\u5F8C\u885B\u306E\u81EA\u8D70\u7832\u3078\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002\u5BFE\u8C61\u5916\u306B\u306F\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093\u3002", enemy(2, 1), "empHit", "act"),
  s2(12, "\u88C5\u586B\u505C\u6B62\u3092\u89B3\u5BDF\u3057\u307E\u3059\u30023\u79D2\u7D4C\u904E\u6642\u306B\u505C\u6B62\u3057\u3001\u6B21\u3078\u9032\u3080\u3068\u6B8B\u308A2\u79D2\u3092\u89B3\u5BDF\u3057\u307E\u3059\u3002", enemy(2, 1), "empObservation"),
  s2(13, "\u6B8B\u308A2\u79D2\u3092\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002EMP\u304C\u89E3\u9664\u3055\u308C\u308B\u3068\u88C5\u586B\u304C\u518D\u958B\u3057\u307E\u3059\u3002", null, "empEnd"),
  s2(14, "\u6BD4\u8F03\u5B9F\u9A13\u3092\u7D42\u4E86\u3057\u3001\u6F14\u7FD2\u5C02\u7528\u306E\u51E6\u7406\u3067\u76E4\u9762\u3068\u624B\u672D\u3092\u521D\u671F\u5316\u3057\u307E\u3057\u305F\u3002\u5BFE\u6226\u8ECA\u73ED\u3068\u5BFE\u6B69\u5175\u9283\u5EA7\u306E\u8A73\u7D30\u3092\u4E21\u65B9\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u5BFE\u6226\u8ECA\u73ED\u306F\u8ECA\u4E21\u306B\u7279\u52B9\u3001\u5BFE\u6B69\u5175\u9283\u5EA7\u306F\u6B69\u5175\u306B\u7279\u52B9\u3067\u3059\u304C\u8ECA\u4E21\u306B\u306F\u5F31\u304F\u306A\u308A\u307E\u3059\u3002", null, "counterDetails"),
  s2(15, "\u8EFD\u6226\u8ECA\u306E\u5217\u3092\u8010\u4E45\u5F37\u5316\u6E08\u307F\u91CD\u88C5\u6B69\u5175\u3067\u5B88\u308A\u3001\u305D\u306E\u5F8C\u308D\u306B\u5BFE\u6226\u8ECA\u73ED\u3092\u914D\u7F6E\u3002\u7A81\u6483\u73ED\u306E\u5217\u306B\u306F\u5BFE\u6B69\u5175\u9283\u5EA7\u3092\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002\u8AA4\u914D\u7F6E\u306F\u6F14\u7FD2\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u3084\u308A\u76F4\u305B\u307E\u3059\u3002", null, "formation"),
  s2(16, "\u76F8\u6027\u306B\u5FDC\u3058\u305F\u914D\u7F6E\u3067\u6226\u95D8\u3092\u958B\u59CB\u3057\u307E\u3057\u3087\u3046\u3002\u4ECA\u56DE\u306F\u88DC\u52A9\u30AB\u30FC\u30C9\u306A\u3057\u3067\u6226\u3044\u307E\u3059\u3002", null, "start"),
  s2(17, "\u5BFE\u7B56\u30E6\u30CB\u30C3\u30C8\u306E\u653B\u6483\u3067\u65752\u4F53\u3092\u6483\u7834\u3059\u308B\u307E\u3067\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", null, "win"),
  s2(18, "\u6A5F\u95A2\u9283\u73ED\u306F\u6B69\u5175\u3001\u72D9\u6483\u73ED\u306F\u652F\u63F4\u306B\u7279\u52B9\u3002\u96FB\u5B50\u6226\u8ECA\u4E21\u306F\u540C\u5217\u306E\u6A5F\u68B0\u30FB\u8ECA\u4E21\u306E\u88C5\u586B\u3092\u59A8\u5BB3\u3057\u307E\u3059\u3002\u5236\u5727\u5C04\u6483\u3084\u96C6\u4E2D\u7832\u6483\u306E\u3088\u3046\u306A\u6C4E\u7528\u88DC\u52A9\u3082\u3042\u308A\u307E\u3059\u3002"),
  s2(19, "\u5BFE\u6226\u8ECA\u73ED\u306F\u9244\u6750\u30FB\u706B\u85AC\u30FB\u71C3\u6599\u3001\u5BFE\u6B69\u5175\u9283\u5EA7\u306F\u9244\u6750\u30FB\u706B\u85AC\u3067\u88FD\u9020\u3067\u304D\u307E\u3059\u3002\u8EFD\u6226\u8ECA\u306F\u9244\u67502\u500B\u30FB\u88C5\u7532\u677F\u30FB\u71C3\u6599\u304C\u5FC5\u8981\u3067\u3059\u3002\u52A0\u5DE5\u5DE5\u7A0B\u3084\u4F9B\u7D66\u901F\u5EA6\u3082\u8003\u3048\u3001\u6575\u306B\u5FDC\u3058\u3066\u751F\u7523\u3092\u5909\u3048\u307E\u3057\u3087\u3046\u3002"),
  s2(20, "\u6F14\u7FD2\u30AF\u30EA\u30A2\uFF01 \u30BF\u30B0\u30FB\u7279\u6B8A\u52B9\u679C\u30FB\u88FD\u9020\u7D20\u6750\u3092\u78BA\u8A8D\u3057\u3066\u3001\u76F8\u624B\u306B\u9069\u3057\u305F\u30AB\u30FC\u30C9\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002", null, "start")
];
function reset(b, practice) {
  const f = b.factory;
  resetScriptedBattle(b);
  const list2 = practice ? [[T, 2, 0], [I, 3, 0]] : [[T, 1, 0], [H, 2, 0], [A, 2, 1], [I, 3, 0]];
  for (const [name, c, r] of list2) if (!deploy(b, 1, trainingCard(name), c, r)) throw Error("D-03: \u914D\u7F6E\u5931\u6557 " + name);
  (practice ? [trainingCard(H, ["hp"]), trainingCard(K), trainingCard(G)] : [trainingCard(R), trainingCard(R), trainingCard(B), trainingCard(E)]).forEach((v, i) => f.hand[i] = v);
}
__name(reset, "reset");
function prepareMeta(f, b) {
  reset(b, false);
}
__name(prepareMeta, "prepareMeta");
var createMetaSession = /* @__PURE__ */ __name(() => ({ hits: {}, empStart: null, empRemaining: null, empThree: null, empFive: null, prepared: false, seen: {}, win: false, failed: false }), "createMetaSession");
function metaEnter(st, b, q) {
  const i = stepNumber(st);
  if (i === 6) {
    b.time = b.ready;
    return true;
  }
  if (i === 12 || i === 13) return false;
  if (i === 14 && !q.prepared) {
    reset(b, true);
    q.prepared = true;
  }
  if (i === 17) {
    b.time = b.ready;
    return false;
  }
  return true;
}
__name(metaEnter, "metaEnter");
var fail2 = /* @__PURE__ */ __name((message) => ({ hold: true, failed: true, retryLabel: "\u6F14\u7FD2\u3092\u3084\u308A\u76F4\u3059", message }), "fail");
function metaControl(st, f, b, q) {
  const i = stepNumber(st);
  if (i === 6) return { hold: true };
  if (i === 12 || i === 13) {
    const u = at2(b, 2, 1);
    if (!livingUnit(u) || b.victor) return fail2("\u88DC\u52A9\u30AB\u30FC\u30C9\u5B9F\u9A13\u3092\u3084\u308A\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
    const elapsed = b.time - q.empStart;
    if (i === 12 && elapsed >= 3 - 1e-7) {
      q.empThree ??= u.remaining;
      return { hold: true };
    }
    if (i === 13 && elapsed >= 5 - 1e-7) {
      q.empFive ??= u.remaining;
      return { hold: true };
    }
  }
  if (i === 17) {
    if (b.victor || b.units[0].flat().filter(livingUnit).length !== 3) return fail2("\u5473\u65B9\u304C\u6483\u7834\u3055\u308C\u307E\u3057\u305F\u3002\u81EA\u7531\u914D\u7F6E\u304B\u3089\u518D\u6311\u6226\u3057\u307E\u3057\u3087\u3046\u3002");
    if (!b.units[1].flat().some(livingUnit)) {
      q.win = true;
      return { hold: true };
    }
  }
  return null;
}
__name(metaControl, "metaControl");
function metaPulse(f, b, u, q) {
  if (q.prepared && u.inBattle && u.detailVisible) {
    for (const name of [K, G]) if (detailMatches(u, name)) q.seen[name] = true;
  }
}
__name(metaPulse, "metaPulse");
function metaTasks(st, f, q, b, u) {
  if (stepNumber(st) !== 15) return [];
  return tasksFromRows([
    ["\u8EFD\u6226\u8ECA\u3078\u306E\u5BFE\u7B56", [["\u4E2D\u592E\u524D\u885B\u306B\u8010\u4E45\u5F37\u5316\u6E08\u307F\u91CD\u88C5\u6B69\u5175", livingUnit(at2(b, 2, 0, 0)) && exactCard(at2(b, 2, 0, 0), H, ["hp"])], ["\u4E2D\u592E\u5F8C\u885B\u306B\u5BFE\u6226\u8ECA\u73ED", livingUnit(at2(b, 2, 1, 0)) && exactCard(at2(b, 2, 1, 0), K)]]],
    ["\u7A81\u6483\u73ED\u3078\u306E\u5BFE\u7B56", [["4\u5217\u76EE\u306B\u5BFE\u6B69\u5175\u9283\u5EA7", [0, 1].some((r) => livingUnit(at2(b, 3, r, 0)) && exactCard(at2(b, 3, r, 0), G))]]],
    ["\u6226\u95D8\u6E96\u5099", [["\u6226\u95D8\u753B\u9762\u3067\u8A73\u7D30\u3092\u9589\u3058\u308B", u.inBattle && !u.detailVisible]]]
  ]);
}
__name(metaTasks, "metaTasks");
function metaReady(f, check, u, b, q) {
  if (!u.inBattle) return false;
  switch (check.split(":")[2]) {
    case "tankDetail":
      return detailMatches(u, T);
    case "heavyDetail":
      return detailMatches(u, H);
    case "rocketDetail":
      return detailMatches(u, R);
    case "bombDetail":
      return detailMatches(u, B);
    case "empDetail":
      return detailMatches(u, E);
    case "start":
      return !u.detailVisible;
    case "heavyHit":
      return !!q.hits[6];
    case "artHit":
      return !!q.hits[7];
    case "bombHit":
      return !!q.hits[9];
    case "empHit":
      return q.empStart !== null;
    case "empObservation":
      return q.empThree !== null && !u.detailVisible;
    case "empEnd":
      return q.empFive !== null && !u.detailVisible;
    case "counterDetails":
      return !!q.seen[K] && !!q.seen[G];
    case "formation":
      return metaTasks(META_STEPS[14], f, q, b, u).every((t) => t.done);
    case "win":
      return q.win && !u.detailVisible;
    default:
      return false;
  }
}
__name(metaReady, "metaReady");
var actions = { 6: [R, 2, 0], 7: [R, 2, 1], 9: [B, 3, 0], 11: [E, 2, 1] };
function metaCommand(st, type, p, f, b) {
  const i = stepNumber(st), a8 = actions[i];
  if (i === 15 && type === "DEPLOY_UNIT" && [H, K, G].includes(itemName(f.hand[p.slot]))) return null;
  if (type === "PLAY_CARD" && a8 && exactCard(f.hand[p.slot], a8[0])) {
    if (!p.target || p.target.team === 1 && p.target.column === a8[1] && p.target.row === a8[2]) return null;
    return "\u6307\u5B9A\u3055\u308C\u305F\u6575\u3092\u9078\u629E\u3057\u307E\u3057\u3087\u3046\u3002\u30AB\u30FC\u30C9\u306F\u6D88\u8CBB\u3055\u308C\u307E\u305B\u3093\u3002";
  }
  return "\u6F14\u7FD2\u4E2D\u306F\u6307\u5B9A\u3055\u308C\u305F\u30AB\u30FC\u30C9\u64CD\u4F5C\u306E\u307F\u884C\u3048\u307E\u3059\u3002";
}
__name(metaCommand, "metaCommand");
function metaAfter(type, name, result2, f, b, q, p) {
  if (type !== "PLAY_CARD" || !result2.ok || !p.target) return;
  const t = p.target, u = at2(b, t.column, t.row, t.team);
  for (const [i, [card, c, r]] of Object.entries(actions)) if (name === card && t.team === 1 && t.column === c && t.row === r) {
    if (name === E) {
      q.empStart = b.time;
      q.empRemaining = u.remaining;
    } else q.hits[i] = u.maxHP - u.hp;
  }
}
__name(metaAfter, "metaAfter");
var snapshotMeta = /* @__PURE__ */ __name((q) => ({ ...q, hits: { ...q.hits }, seen: { ...q.seen } }), "snapshotMeta");
var restoreMeta = /* @__PURE__ */ __name((q) => ({ ...snapshotMeta(q), failed: false }), "restoreMeta");
var META_BLUEPRINT = Object.freeze([{ col: 2, row: 0, label: H }, { col: 2, row: 1, label: K }, { col: 3, row: 0, label: G }]);
function metaGuidance({ step: st, ui: u, factory: f, battle: b, session: q, level }) {
  const i = stepNumber(st), g = guidanceForStep(st);
  const hand5 = /* @__PURE__ */ __name((name) => cardHandFocus(f, name, { fallback: true }), "hand"), close2 = /* @__PURE__ */ __name(() => g(ui("#cardDetailPanel .card-detail-actions button:nth-child(2)"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "close");
  if (!u.inBattle) return g(ui("#battleButton"), "\u6226\u95D8\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
  const ds = { 2: [T, enemy(1), "[data-card-tags]"], 3: [H, enemy(2), "[data-card-tags]"], 4: [R, hand5(R), ".card-detail-effect"], 8: [B, hand5(B), ".card-detail-effect"], 10: [E, hand5(E), ".card-detail-effect"] };
  if (ds[i]) {
    const [name, target3, selector] = ds[i];
    return u.detailVisible ? detailMatches(u, name) ? g(ui("#cardDetailPanel " + selector)) : close2() : g(target3);
  }
  if (i === 14) {
    const name = !q.seen[K] ? K : !q.seen[G] ? G : null;
    if (u.detailVisible) {
      if (!name) return g(ui("#cardDetailPanel .card-detail-effect"), "\u4E21\u65B9\u306E\u52B9\u679C\u3092\u78BA\u8A8D\u3057\u307E\u3057\u305F\u3002");
      if (detailMatches(u, K) || detailMatches(u, G)) return g(ui("#cardDetailPanel .card-detail-effect"), `\u7279\u6B8A\u52B9\u679C\u3092\u78BA\u8A8D\u3057\u305F\u3089\u8A73\u7D30\u3092\u9589\u3058\u3001${name}\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002`);
      return close2();
    }
    return name ? g(hand5(name)) : g(null, "\u4E21\u65B9\u306E\u8A73\u7D30\u3092\u78BA\u8A8D\u3057\u307E\u3057\u305F\u3002");
  }
  if (u.detailVisible) return close2();
  if (actions[i]) {
    const [name, c, r] = actions[i];
    return u.supportPending ? g(enemy(c, r), `${name}\u306E\u5BFE\u8C61\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002`) : g(hand5(name), `${name}\u3092\u6226\u5834\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u307E\u3057\u3087\u3046\u3002`);
  }
  if (i === 12 && q.empThree !== null) return g(enemy(2, 1), `3\u79D2\u7D4C\u904E\uFF1A\u88C5\u586B\u306F\u505C\u6B62\u3057\u305F\u307E\u307E\u3067\u3059\uFF08${Math.round(100 * (1 - q.empThree / 500))}%\uFF09\u3002\u6B21\u3078\u9032\u3080\u3068\u3055\u3089\u306B2\u79D2\u89B3\u5BDF\u3057\u307E\u3059\u3002`);
  if (i === 13 && q.empFive !== null) return g(enemy(2, 1), `5\u79D2\u7D4C\u904E\uFF1AEMP\u306F\u89E3\u9664\u3055\u308C\u3001\u88C5\u586B\u304C${Math.round(100 * (1 - q.empFive / 500))}%\u307E\u3067\u9032\u307F\u307E\u3057\u305F\u3002\u6B21\u3078\u9032\u3080\u3068\u5B9F\u6226\u7528\u306B\u76E4\u9762\u3092\u623B\u3057\u307E\u3059\u3002`);
  if (i === 15 && level) {
    for (const [name, c, r] of [[H, 2, 0], [K, 2, 1], [G, 3, 0]]) {
      if (name === G && [0, 1].some((row) => exactCard(at2(b, 3, row, 0), G))) continue;
      if (exactCard(at2(b, c, r, 0), name, name === H ? ["hp"] : [])) continue;
      const idx = f.hand.findIndex((v) => itemName(v) === name);
      if (idx < 0 || at2(b, c, r, 0)) return g(null, "\u914D\u7F6E\u3092\u4FEE\u6B63\u3059\u308B\u306B\u306F\u6F14\u7FD2\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u81EA\u7531\u914D\u7F6E\u3092\u3084\u308A\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
      return g(multipleFocus(hand5(name), battle(c, r)), `${name}\u3092\u6307\u5B9A\u306E\u5217\u306B\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002`);
    }
    return g(null, "\u6226\u95D8\u6E96\u5099\u304C\u6574\u3044\u307E\u3057\u305F\u3002");
  }
  if (i === 17 && q.win) return g(multipleFocus(battle(2, 0), battle(2, 1), battle(3, 0), battle(3, 1)), `\u65752\u4F53\u3092\u6483\u7834\u3057\u307E\u3057\u305F\uFF01 ${b.units[0].flat().filter(livingUnit).map((v) => `${v.name} HP${v.hp}`).join("\u3001")}\u3002\u76F8\u6027\u306B\u5408\u3063\u305F\u30E6\u30CB\u30C3\u30C8\u3067\u5168\u54E1\u751F\u5B58\u3067\u304D\u307E\u3057\u305F\u3002`);
  return g(st.focus);
}
__name(metaGuidance, "metaGuidance");

// src/advanced-lane-training.js
var LANE_RULES = Object.freeze({ seconds: 15, defense: 2, breakthrough: 3, reinforcement: 4, reinforcementLimit: 12 });
var R2 = LANE_RULES;
var H2 = "\u91CD\u88C5\u6B69\u5175";
var A2 = "\u7A81\u6483\u73ED";
var L = "\u8EFD\u88C5\u6B69\u5175";
var C = "\u91CE\u6226\u6307\u63EE\u5B98";
var M = "\u518D\u914D\u7F6E\u547D\u4EE4";
var F = "\u706B\u708E\u653E\u5C04\u73ED";
var unit = /* @__PURE__ */ __name((b, name) => b.units[0].flat().find((u) => livingUnit(u) && u.name === name), "unit");
var at3 = /* @__PURE__ */ __name((b, c, r, t = 0) => b.units[t][c][r], "at");
var is = /* @__PURE__ */ __name((u, name) => livingUnit(u) && u.name === name, "is");
var near = /* @__PURE__ */ __name((a8, b) => livingUnit(a8) && livingUnit(b) && Math.abs(a8.column - b.column) + Math.abs(a8.row - b.row) === 1, "near");
var s3 = /* @__PURE__ */ __name((i, text, target3 = null, check = null, kind = check ? "observe" : "next") => courseStep("D-02", "lane", i, text, target3, kind, check), "s");
var enemyFocus = multipleFocus(battle(2, 0, 1), battle(2, 1, 1), battle(3, 0, 1));
var LANE_STEPS = [
  s3(1, "\u4ECA\u56DE\u306F\u6226\u5834\u5168\u4F53\u3092\u898B\u6E21\u3057\u3001\u8907\u6570\u306E\u5217\u3092\u4F7F\u3063\u305F\u6226\u3044\u65B9\u3092\u5B66\u3073\u307E\u3057\u3087\u3046\u3002"),
  s3(2, "\u4E2D\u592E\u306E3\u5217\u76EE\u306B\u306F\u91CD\u88C5\u6B69\u5175\u304C2\u4F53\u3001\u96A3\u306E4\u5217\u76EE\u306B\u306F\u8EFD\u88C5\u6B69\u5175\u304C1\u4F53\u3044\u307E\u3059\u3002\u5217\u3054\u3068\u306B\u6575\u306E\u5F37\u3055\u306F\u7570\u306A\u308A\u307E\u3059\u3002", enemyFocus),
  s3(3, "\u91CE\u6226\u6307\u63EE\u5B98\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u81EA\u8EAB\u3067\u306F\u653B\u6483\u305B\u305A\u3001\u4E0A\u4E0B\u5DE6\u53F3\u306B\u96A3\u63A5\u3059\u308B\u5473\u65B9\u306E\u653B\u6483\u529B\u309215%\u4E0A\u3052\u307E\u3059\u3002", battle(3, 1), "commanderDetail"),
  s3(4, "\u652F\u63F4\u306F\u4E0A\u4E0B\u5DE6\u53F3\u306E1\u30DE\u30B9\u306B\u5C4A\u304D\u3001\u659C\u3081\u306B\u306F\u5C4A\u304D\u307E\u305B\u3093\u3002\u706B\u529B\u5F79\u306E\u8FD1\u304F\u306B\u7F6E\u304F\u3068\u52B9\u679C\u7684\u3067\u3059\u3002", multipleFocus(battle(3, 1), battle(2, 1), battle(4, 1), battle(3, 0))),
  s3(5, "\u4E2D\u592E\u306F\u91CD\u88C5\u6B69\u5175\u3068\u7A81\u6483\u73ED\u30014\u5217\u76EE\u306F\u8EFD\u88C5\u6B69\u5175\u3068\u91CE\u6226\u6307\u63EE\u5B98\u3067\u653B\u3081\u307E\u3059\u3002", multipleFocus(battle(2, 0), battle(2, 1), battle(3, 0), battle(3, 1))),
  s3(6, "\u73FE\u5728\u306E\u914D\u7F6E\u306715\u79D2\u9593\u6226\u3063\u3066\u307F\u307E\u3057\u3087\u3046\u3002", null, "start"),
  s3(7, "15\u79D2\u9593\u306E\u6226\u95D8\u7D50\u679C\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u6575\u3092\u5012\u3057\u5207\u3089\u306A\u304F\u3066\u3082\u3001\u6575\u304C\u3044\u306A\u3044\u5217\u304B\u3089\u6575\u672C\u4F53\u3092\u653B\u6483\u3067\u304D\u307E\u3059\u3002", ui("#combatEnemy"), "firstResult"),
  s3(8, "\u540C\u3058\u6761\u4EF6\u3067\u6BD4\u8F03\u3059\u308B\u305F\u3081\u3001\u53CC\u65B9\u306E\u672C\u4F53HP\u3068\u6575\u306E\u914D\u7F6E\u3092\u5FA9\u5143\u3057\u3001\u5473\u65B94\u4F53\u3092\u624B\u672D\u306B\u623B\u3057\u307E\u3059\u3002\u3053\u308C\u306F\u6F14\u7FD2\u5C02\u7528\u306E\u51E6\u7406\u3067\u3059\u3002"),
  s3(9, "\u4E2D\u592E\u524D\u885B\u3092\u91CD\u88C5\u6B69\u5175\u3067\u5B88\u308A\u30014\u5217\u76EE\u306B\u7A81\u6483\u73ED\u3068\u8EFD\u88C5\u6B69\u5175\u3092\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002\u6307\u63EE\u5B98\u306F\u706B\u529B\u5F79\u306B\u96A3\u63A5\u3055\u305B\u3001\u5897\u63F4\u306B\u5099\u3048\u30665\u5217\u76EE\u306E\u524D\u885B\u3092\u7A7A\u3051\u307E\u3059\u3002\u9593\u9055\u3048\u305F\u5834\u5408\u306F\u6F14\u7FD2\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u81EA\u7531\u914D\u7F6E\u3092\u3084\u308A\u76F4\u305B\u307E\u3059\u3002", null, "formation"),
  s3(10, "\u5F37\u3044\u5217\u3092\u9632\u304E\u306A\u304C\u3089\u3001\u5F31\u3044\u5217\u306B\u706B\u529B\u3092\u96C6\u4E2D\u3055\u305B\u307E\u3057\u3087\u3046\u3002", null, "start"),
  s3(11, "4\u5217\u76EE\u306E\u6575\u3092\u6483\u7834\u3059\u308B\u307E\u3067\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", battle(3, 0, 1), "breakthrough"),
  s3(12, "4\u5217\u76EE\u304B\u3089\u6575\u672C\u4F53\u3078\u653B\u6483\u3067\u304D\u307E\u3059\u3002\u4E2D\u592E\u306E\u6575\u3092\u91CD\u88C5\u6B69\u5175\u304C\u5F15\u304D\u53D7\u3051\u308B\u9593\u306B\u3001\u6226\u95D8\u3092\u7D9A\u3051\u307E\u3057\u3087\u3046\u3002", multipleFocus(battle(3, 0), battle(3, 1), ui("#combatEnemy")), "start"),
  s3(13, "\u540C\u305815\u79D2\u9593\u306E\u6226\u95D8\u7D50\u679C\u3092\u6BD4\u8F03\u3057\u307E\u3057\u3087\u3046\u3002\u6575\u3092\u3059\u3079\u3066\u5012\u3059\u5FC5\u8981\u306F\u3042\u308A\u307E\u305B\u3093\u3002", ui("#combatEnemy"), "secondResult"),
  s3(14, "\u518D\u914D\u7F6E\u547D\u4EE4\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u5473\u65B9\u3092\u7A7A\u304D\u30DE\u30B9\u3078\u79FB\u52D5\u3067\u304D\u307E\u3059\u3002HP\u306F\u7DAD\u6301\u3055\u308C\u307E\u3059\u304C\u88C5\u586B\u306F\u6700\u521D\u304B\u3089\u3067\u3059\u3002", null, "moveDetail"),
  s3(15, "5\u5217\u76EE\u306B\u6575\u306E\u8EFD\u88C5\u6B69\u5175\u304C\u5897\u63F4\u3068\u3057\u3066\u73FE\u308C\u307E\u3057\u305F\u3002\u524D\u885B\u304C\u7A7A\u3044\u3066\u3044\u308B\u305F\u3081\u3001\u5473\u65B9\u672C\u4F53\u3084\u5F8C\u885B\u3078\u306E\u653B\u6483\u3092\u9632\u3050\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059\u3002", battle(4, 0, 1)),
  s3(16, "\u518D\u914D\u7F6E\u547D\u4EE4\u3092\u6226\u5834\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u30014\u5217\u76EE\u306E\u7A81\u6483\u73ED\u3092\u9078\u629E\u3057\u3066\u304B\u30895\u5217\u76EE\u306E\u7A7A\u3044\u305F\u524D\u885B\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002", null, "relocated", "act"),
  s3(17, "\u7A81\u6483\u73ED\u3067\u5897\u63F4\u306B\u5BFE\u5FDC\u3057\u30014\u5217\u76EE\u306E\u8EFD\u88C5\u6B69\u5175\u3067\u6575\u672C\u4F53\u3078\u306E\u653B\u6483\u3092\u7D9A\u3051\u307E\u3057\u3087\u3046\u3002", multipleFocus(battle(4, 0), battle(4, 0, 1)), "reinforcement"),
  s3(18, "\u706B\u708E\u653E\u5C04\u73ED\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u540C\u5217\u306E\u653B\u6483\u5BFE\u8C61\u306B\u52A0\u3048\u3001\u305D\u306E\u5DE6\u53F3\u306E\u540C\u3058\u524D\u5F8C\u885B\u4F4D\u7F6E\u306E\u6575\u306B\u308250%\u306E\u30C0\u30E1\u30FC\u30B8\u3092\u4E0E\u3048\u307E\u3059\u3002", null, "flameDetail"),
  s3(19, "\u885B\u751F\u5175\u30FB\u6574\u5099\u8ECA\u4E21\u30FB\u9632\u885B\u6307\u63EE\u8ECA\u306F\u96A3\u63A5\u3059\u308B\u5473\u65B9\u3092\u652F\u63F4\u3057\u3001\u88DC\u7D66\u73ED\u306F\u540C\u3058\u5217\u3092\u652F\u63F4\u3057\u307E\u3059\u3002\u5BFE\u8C61\u3068\u306A\u308B\u30E6\u30CB\u30C3\u30C8\u3084\u52B9\u679C\u306F\u30AB\u30FC\u30C9\u8A73\u7D30\u3067\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002"),
  s3(20, "\u6F14\u7FD2\u30AF\u30EA\u30A2\uFF01 \u5F37\u3044\u5217\u3092\u8010\u4E45\u5F79\u3067\u9632\u304E\u3001\u5F31\u3044\u5217\u3092\u7A81\u7834\u3057\u3001\u6226\u6CC1\u306B\u5408\u308F\u305B\u3066\u914D\u7F6E\u3092\u5909\u3048\u307E\u3057\u3087\u3046\u3002", null, "start")
];
function reset2(b, first) {
  const f = b.factory;
  resetScriptedBattle(b);
  const list2 = [[1, H2, 2, 0, []], [1, H2, 2, 1, []], [1, L, 3, 0, []]];
  if (first) list2.push([0, H2, 2, 0, ["hp"]], [0, A2, 2, 1, []], [0, L, 3, 0, []], [0, C, 3, 1, []]);
  for (const [t, name, c, r, mods2] of list2) if (!deploy(b, t, trainingCard(name, mods2), c, r)) throw Error("D-02: \u914D\u7F6E\u5931\u6557 " + name);
  if (!first) [trainingCard(H2, ["hp"]), trainingCard(A2), trainingCard(L), trainingCard(C)].forEach((v, i) => f.hand[i] = v);
}
__name(reset2, "reset");
function prepareLane(f, b) {
  reset2(b, true);
}
__name(prepareLane, "prepareLane");
var createLaneSession = /* @__PURE__ */ __name(() => ({ first: null, second: null, prepared: false, broken: false, moveGiven: false, spawned: false, relocated: false, reinforcement: false, flameGiven: false, reinforcementStart: null, failed: false }), "createLaneSession");
function laneEnter(st, b, q) {
  const i = stepNumber(st);
  if (i === 9 && !q.prepared) {
    reset2(b, false);
    q.prepared = true;
  }
  if (i === 14 && !q.moveGiven) {
    b.factory.hand[0] = trainingCard(M);
    q.moveGiven = true;
  }
  if (i === 15 && !q.spawned) {
    if (!deploy(b, 1, trainingCard(L), 4, 0)) throw Error("D-02: \u5897\u63F4\u914D\u7F6E\u5931\u6557");
    q.spawned = true;
  }
  if (i === 18 && !q.flameGiven) {
    b.factory.hand[0] = trainingCard(F);
    q.flameGiven = true;
  }
  if (i === 7 || i === 11) {
    b.time = b.ready;
    return false;
  }
  if (i === 13) return false;
  if (i === 17) {
    q.reinforcementStart = b.time;
    return false;
  }
  return true;
}
__name(laneEnter, "laneEnter");
var result = /* @__PURE__ */ __name((b) => ({ damage: b.maxHealth - b.health[1], ownDamage: b.maxHealth - b.health[0], elapsed: b.time - b.ready }), "result");
var fail3 = /* @__PURE__ */ __name(() => ({ hold: true, failed: true, retryLabel: "\u81EA\u7531\u914D\u7F6E\u304B\u3089\u3084\u308A\u76F4\u3059", message: "\u7A81\u7834\u5F79\u307E\u305F\u306F\u9632\u885B\u5F79\u304C\u6483\u7834\u3055\u308C\u305F\u304B\u3001\u6226\u95D8\u76EE\u6A19\u3092\u9054\u6210\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u81EA\u7531\u914D\u7F6E\u304B\u3089\u518D\u6311\u6226\u3057\u307E\u3057\u3087\u3046\u3002" }), "fail");
function laneControl(st, f, b, q) {
  const i = stepNumber(st), elapsed = b.time - b.ready;
  if (i === 7 && elapsed >= R2.seconds - 1e-7) {
    q.first ??= result(b);
    return { hold: true };
  }
  if (i === 11 || i === 13 || i === 17) {
    if (!unit(b, H2) || !unit(b, A2) || !unit(b, L) || b.victor) return fail3();
  }
  if (i === 11) {
    if (!livingUnit(at3(b, 3, 0, 1))) {
      q.broken = true;
      return { hold: true };
    }
    if (elapsed >= R2.seconds) return fail3();
  }
  if (i === 13 && elapsed >= R2.seconds - 1e-7) {
    q.second ??= result(b);
    return { hold: true };
  }
  if (i === 17) {
    if (!livingUnit(at3(b, 4, 0, 1))) {
      q.reinforcement = true;
      return { hold: true };
    }
    if (b.time - q.reinforcementStart >= R2.reinforcementLimit) return fail3();
  }
  return null;
}
__name(laneControl, "laneControl");
function formationConditions(b, u) {
  const h = at3(b, 2, 0), a8 = unit(b, A2), l = unit(b, L), c = unit(b, C);
  return [
    ["\u4E2D\u592E\u306E\u9632\u885B", [["3\u5217\u76EE\u306E\u524D\u885B\u306B\u8010\u4E45\u5F37\u5316\u6E08\u307F\u91CD\u88C5\u6B69\u5175", is(h, H2) && itemMods(h).includes("hp")]]],
    ["4\u5217\u76EE\u306E\u7A81\u7834", [["\u7A81\u6483\u73ED\u30924\u5217\u76EE\u3078\u914D\u7F6E", a8?.column === 3], ["\u8EFD\u88C5\u6B69\u5175\u30924\u5217\u76EE\u3078\u914D\u7F6E", l?.column === 3]]],
    ["\u6307\u63EE\u5B98\u306E\u652F\u63F4", [["\u91CE\u6226\u6307\u63EE\u5B98\u3067\u706B\u529B\u5F79\u30921\u4F53\u4EE5\u4E0A\u652F\u63F4", near(c, a8) || near(c, l)]]],
    ["\u6226\u95D8\u6E96\u5099", [["4\u4F53\u3059\u3079\u3066\u751F\u5B58\u3057\u3066\u914D\u7F6E", [H2, A2, L, C].every((name) => unit(b, name))], ["5\u5217\u76EE\u306E\u524D\u885B\u3092\u7A7A\u3051\u308B", !at3(b, 4, 0)], ["\u6226\u95D8\u753B\u9762\u3067\u8A73\u7D30\u3092\u9589\u3058\u308B", u.inBattle && !u.detailVisible]]]
  ];
}
__name(formationConditions, "formationConditions");
function laneTasks(st, f, q, b, u) {
  return stepNumber(st) === 9 ? tasksFromRows(formationConditions(b, u)) : [];
}
__name(laneTasks, "laneTasks");
function laneReady(f, check, u, b, q) {
  if (!u.inBattle) return false;
  switch (check.split(":")[2]) {
    case "commanderDetail":
      return detailMatches(u, C);
    case "start":
      return !u.detailVisible;
    case "firstResult":
      return !!q.first && !u.detailVisible;
    case "formation":
      return laneTasks(LANE_STEPS[8], f, q, b, u).every((t) => t.done);
    case "breakthrough":
      return q.broken && !u.detailVisible;
    case "secondResult":
      return !!q.second && !u.detailVisible;
    case "moveDetail":
      return detailMatches(u, M);
    case "relocated":
      return q.relocated && is(at3(b, 4, 0), A2);
    case "reinforcement":
      return q.reinforcement && !u.detailVisible;
    case "flameDetail":
      return detailMatches(u, F);
    default:
      return false;
  }
}
__name(laneReady, "laneReady");
function laneCommand(st, type, p, f, b) {
  if (stepNumber(st) === 9 && type === "DEPLOY_UNIT" && [H2, A2, L, C].includes(itemName(f.hand[p.slot]))) return null;
  if (stepNumber(st) === 16 && type === "PLAY_CARD" && exactCard(f.hand[p.slot], M)) {
    if (!p.target) return null;
    const t = p.target, d = t.destination;
    if (t.team === 0 && t.column === 3 && is(at3(b, t.column, t.row), A2) && (!d || d.team === 0 && d.column === 4 && d.row === 0)) return null;
    return "4\u5217\u76EE\u306E\u7A81\u6483\u73ED\u3092\u9078\u3073\u30015\u5217\u76EE\u306E\u7A7A\u3044\u305F\u524D\u885B\u3078\u79FB\u52D5\u3057\u307E\u3057\u3087\u3046\u3002\u30AB\u30FC\u30C9\u306F\u6D88\u8CBB\u3055\u308C\u307E\u305B\u3093\u3002";
  }
  return "\u3053\u306E\u6F14\u7FD2\u3067\u306F\u6307\u5B9A\u3055\u308C\u305F\u914D\u7F6E\u30FB\u518D\u914D\u7F6E\u306E\u307F\u64CD\u4F5C\u3067\u304D\u307E\u3059\u3002";
}
__name(laneCommand, "laneCommand");
function laneAfter(type, name, result2, f, b, q) {
  if (type === "PLAY_CARD" && name === M && result2.ok && is(at3(b, 4, 0), A2)) q.relocated = true;
}
__name(laneAfter, "laneAfter");
var snapshotLane = /* @__PURE__ */ __name((q) => ({ ...q, first: q.first && { ...q.first }, second: q.second && { ...q.second } }), "snapshotLane");
var restoreLane = /* @__PURE__ */ __name((q) => ({ ...snapshotLane(q), failed: false }), "restoreLane");
var LANE_BLUEPRINT = Object.freeze([{ col: 2, row: 0, label: H2 }, { col: 3, row: 0, label: A2 }, { col: 3, row: 1, label: L }, { col: 2, row: 1, label: C }]);
function laneGuidance({ step: st, ui: u, factory: f, battle: b, session: q, level }) {
  const i = stepNumber(st), g = guidanceForStep(st);
  const hand5 = /* @__PURE__ */ __name((name) => cardHandFocus(f, name, { fallback: true }), "hand");
  const close2 = /* @__PURE__ */ __name(() => g(ui("#cardDetailPanel .card-detail-actions button:nth-child(2)"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "close");
  if (!u.inBattle) return g(ui("#battleButton"), "\u6226\u95D8\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
  const ds = { 3: [C, battle(3, 1)], 14: [M, hand5(M)], 18: [F, hand5(F)] };
  if (ds[i]) {
    const [name, target3] = ds[i];
    return u.detailVisible ? detailMatches(u, name) ? g(ui("#cardDetailPanel .card-detail-effect")) : close2() : g(target3);
  }
  if (u.detailVisible) return close2();
  if (i === 7 && q.first) return g(multipleFocus(ui("#combatEnemy"), battle(2, 0, 1), battle(2, 1, 1)), `\u7B2C1\u6226\uFF1A15\u79D2\u9593\u3067\u6575\u672C\u4F53\u3078${q.first.damage}\u30C0\u30E1\u30FC\u30B8\u3002\u6575\u306E\u3044\u306A\u3044\u5217\u304B\u3089\u306F\u672C\u4F53\u3092\u76F4\u63A5\u653B\u6483\u3067\u304D\u307E\u3059\u3002`);
  if (i === 9 && level) {
    const h = at3(b, 2, 0), a8 = unit(b, A2), l = unit(b, L), c = unit(b, C);
    if (!is(h, H2)) {
      if (unit(b, H2) || h) return g(null, "\u4E2D\u592E\u524D\u885B\u306E\u914D\u7F6E\u3092\u4FEE\u6B63\u3059\u308B\u306B\u306F\u3001\u81EA\u7531\u914D\u7F6E\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
      return g(multipleFocus(hand5(H2), battle(2, 0)), "\u91CD\u88C5\u6B69\u5175\u30923\u5217\u76EE\u306E\u524D\u885B\u306B\u30C9\u30E9\u30C3\u30B0\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    for (const [name, v, row] of [[A2, a8, 0], [L, l, 1]]) if (v?.column !== 3) {
      if (v || at3(b, 3, 0) && at3(b, 3, 1)) return g(null, "\u706B\u529B\u5F79\u306E\u914D\u7F6E\u3092\u4FEE\u6B63\u3059\u308B\u306B\u306F\u81EA\u7531\u914D\u7F6E\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
      const dest = !at3(b, 3, row) ? row : 1 - row;
      return g(multipleFocus(hand5(name), battle(3, dest)), `${name}\u30924\u5217\u76EE\u306E\u7A7A\u304D\u30DE\u30B9\u306B\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002`);
    }
    if (!c) {
      const dest = !at3(b, 2, 1) ? 2 : 4;
      return g(multipleFocus(hand5(C), battle(dest, 1)), "\u91CE\u6226\u6307\u63EE\u5B98\u3092\u706B\u529B\u5F79\u306B\u96A3\u63A5\u3059\u308B\u5F8C\u885B\u3078\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    if (!near(c, a8) && !near(c, l) || at3(b, 4, 0)) return g(null, "\u6307\u63EE\u5B98\u306E\u652F\u63F4\u7BC4\u56F2\u30685\u5217\u76EE\u306E\u524D\u885B\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u914D\u7F6E\u3092\u4FEE\u6B63\u3059\u308B\u306B\u306F\u81EA\u7531\u914D\u7F6E\u304B\u3089\u3084\u308A\u76F4\u305B\u307E\u3059\u3002");
    return g(null, "\u3059\u3079\u3066\u306E\u914D\u7F6E\u6761\u4EF6\u3092\u9054\u6210\u3057\u307E\u3057\u305F\u3002\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002");
  }
  if (i === 11 && q.broken) return g(multipleFocus(battle(3, 0), battle(3, 1), ui("#combatEnemy")), "4\u5217\u76EE\u306E\u6575\u3092\u6483\u7834\u3057\u307E\u3057\u305F\u3002\u6B21\u306E\u653B\u6483\u304B\u3089\u6575\u672C\u4F53\u3078\u30C0\u30E1\u30FC\u30B8\u304C\u5C4A\u304D\u307E\u3059\u3002");
  if (i === 13 && q.second) return g(ui("#combatEnemy"), `\u7B2C1\u6226 ${q.first.damage} \u2192 \u7B2C2\u6226 ${q.second.damage} \u30C0\u30E1\u30FC\u30B8\uFF08\u540415\u79D2\uFF09\u3002\u914D\u7F6E\u3092\u5909\u3048\u3066${q.second.damage - q.first.damage}\u30C0\u30E1\u30FC\u30B8\u5897\u52A0\u3057\u307E\u3057\u305F\u3002`);
  if (i === 16) {
    const a8 = unit(b, A2);
    return !u.supportPending ? g(hand5(M)) : u.supportPhase === "destination" ? g(battle(4, 0), "5\u5217\u76EE\u306E\u7A7A\u3044\u3066\u3044\u308B\u524D\u885B\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002") : g(battle(a8?.column ?? 3, a8?.row ?? 0), "4\u5217\u76EE\u306E\u7A81\u6483\u73ED\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  if (i === 17 && q.reinforcement) return g(multipleFocus(battle(4, 0), battle(3, 0), battle(3, 1), ui("#combatEnemy")), "\u5897\u63F4\u3092\u6483\u7834\u3057\u307E\u3057\u305F\uFF01 4\u5217\u76EE\u306E\u8EFD\u88C5\u6B69\u5175\u306F\u6575\u672C\u4F53\u3092\u653B\u6483\u3057\u7D9A\u3051\u3066\u3044\u307E\u3059\u3002");
  return g(st.focus);
}
__name(laneGuidance, "laneGuidance");

// src/advanced-position-training.js
var COLUMN = 2;
var ART = "\u81EA\u8D70\u7832";
var HEAVY = "\u91CD\u88C5\u6B69\u5175";
var ENEMY = "\u7A81\u6483\u73ED";
var SWAP = "\u524D\u7DDA\u4EA4\u4EE3";
var INFIL = "\u6F5C\u5165\u73ED";
var slot = /* @__PURE__ */ __name((b, row, team = 0) => b.units[team][COLUMN][row], "slot");
var focus = /* @__PURE__ */ __name((row, team = 0) => ({ type: "battle", team, col: COLUMN, row }), "focus");
var a = /* @__PURE__ */ __name((n, text, f = null, kind = "next", check = null) => courseStep("D-01", "position", n, text, f, kind, check), "a");
var POSITION_STEPS = [
  a(1, "\u4ECA\u56DE\u306F\u6226\u5834\u3067\u306E\u30E6\u30CB\u30C3\u30C8\u306E\u914D\u7F6E\u3092\u5B66\u3073\u307E\u3059\u3002\u540C\u3058\u30AB\u30FC\u30C9\u3067\u3082\u914D\u7F6E\u306B\u3088\u3063\u3066\u6226\u95D8\u7D50\u679C\u304C\u5909\u308F\u308A\u307E\u3059\u3002"),
  a(2, "\u4E2D\u592E\u5217\u306E\u524D\u885B\u306B\u306F\u81EA\u8D70\u7832\u3001\u5F8C\u885B\u306B\u306F\u8010\u4E45\u5F37\u5316\u6E08\u307F\u306E\u91CD\u88C5\u6B69\u5175\u304C\u3044\u307E\u3059\u3002\u305D\u308C\u305E\u308C\u306E\u6027\u80FD\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", { type: "multiple", targets: [focus(0), focus(1)] }),
  a(3, "\u81EA\u8D70\u7832\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u9AD8\u3044\u653B\u6483\u529B\u3092\u6301\u3061\u307E\u3059\u304C\u3001\u88C5\u586B\u306B\u6642\u9593\u304C\u304B\u304B\u308A\u307E\u3059\u3002", focus(0), "observe", "artDetail"),
  a(4, "\u91CD\u88C5\u6B69\u5175\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u8010\u4E45\u5F37\u5316\u3067\u6700\u5927HP\u304C220\u304B\u3089264\u306B\u5897\u52A0\u3057\u3066\u3044\u307E\u3059\u3002", focus(1), "observe", "heavyDetail"),
  a(5, "\u73FE\u5728\u306E\u914D\u7F6E\u306E\u307E\u307E\u6226\u95D8\u3092\u958B\u59CB\u3057\u307E\u3057\u3087\u3046\u3002", null, "observe", "start"),
  a(6, "\u6575\u306E\u901A\u5E38\u653B\u6483\u306F\u540C\u3058\u5217\u306E\u524D\u885B\u306B\u96C6\u4E2D\u3057\u307E\u3059\u3002\u81EA\u8D70\u7832\u306EHP\u304C\u6E1B\u3063\u3066\u3082\u3001\u5F8C\u885B\u306E\u91CD\u88C5\u6B69\u5175\u306F\u7121\u50B7\u3067\u3059\u3002", focus(0), "observe", "damage"),
  a(7, "\u3053\u306E\u307E\u307E\u6226\u95D8\u3092\u7D9A\u3051\u308B\u3068\u3069\u3046\u306A\u308B\u3067\u3057\u3087\u3046\u304B\u3002", focus(0), "observe", "start"),
  a(8, "\u81EA\u8D70\u7832\u304C\u5341\u5206\u306B\u653B\u6483\u3067\u304D\u305A\u6483\u7834\u3055\u308C\u3001\u91CD\u88C5\u6B69\u5175\u3060\u3051\u3067\u306F\u6575\u3092\u5012\u3057\u304D\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002", null, "observe", "loss"),
  a(9, "\u540C\u3058\u6761\u4EF6\u3067\u6BD4\u8F03\u3059\u308B\u305F\u3081\u3001\u6F14\u7FD2\u5C02\u7528\u306E\u51E6\u7406\u3067\u6226\u95D8\u958B\u59CB\u524D\u306E\u72B6\u614B\u306B\u623B\u3057\u307E\u3059\u3002\u901A\u5E38\u5BFE\u6226\u3067\u6483\u7834\u3055\u308C\u305F\u30E6\u30CB\u30C3\u30C8\u304C\u5FA9\u6D3B\u3059\u308B\u308F\u3051\u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002"),
  a(10, "\u524D\u7DDA\u4EA4\u4EE3\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u540C\u3058\u5217\u306E\u751F\u5B58\u4E2D\u306E\u524D\u885B\u3068\u5F8C\u885B\u3092\u3001HP\u3084\u88C5\u586B\u72B6\u6CC1\u3092\u7DAD\u6301\u3057\u305F\u307E\u307E\u4EA4\u63DB\u3057\u307E\u3059\u3002", null, "observe", "swapDetail"),
  a(11, "\u524D\u7DDA\u4EA4\u4EE3\u3092\u6226\u5834\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3001\u4E2D\u592E\u306E3\u5217\u76EE\u3092\u9078\u629E\u3057\u307E\u3057\u3087\u3046\u3002", null, "act", "swapped"),
  a(12, "\u91CD\u88C5\u6B69\u5175\u304C\u524D\u885B\u3001\u81EA\u8D70\u7832\u304C\u5F8C\u885B\u306B\u306A\u308A\u307E\u3057\u305F\u3002\u524D\u885B\u304C\u6575\u306E\u653B\u6483\u3092\u5F15\u304D\u53D7\u3051\u308B\u9593\u306B\u3001\u5F8C\u885B\u304C\u653B\u6483\u3067\u304D\u307E\u3059\u3002", { type: "multiple", targets: [focus(0), focus(1)] }),
  a(13, "\u5148\u307B\u3069\u3068\u540C\u3058\u6575\u3068\u6226\u3063\u3066\u307F\u307E\u3057\u3087\u3046\u3002", null, "observe", "start"),
  a(14, "\u65752\u4F53\u3092\u6483\u7834\u3059\u308B\u307E\u3067\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002\u914D\u7F6E\u3092\u5909\u3048\u305F\u3060\u3051\u3067\u3001\u91CD\u88C5\u6B69\u5175\u3068\u81EA\u8D70\u7832\u304C\u751F\u304D\u6B8B\u308A\u307E\u3057\u305F\u3002", null, "observe", "win"),
  a(15, "\u81EA\u8D70\u7832\u306E\u8A73\u7D30\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u540C\u3058\u5217\u306E\u524D\u885B\u30FB\u5F8C\u885B\u3092\u540C\u6642\u306B\u653B\u6483\u3067\u304D\u308B\u305F\u3081\u3001\u524D\u885B\u3060\u3051\u3067\u306F\u9632\u3052\u307E\u305B\u3093\u3002", focus(1), "observe", "artDetail"),
  a(16, "\u7D39\u4ECB\u7528\u306B\u914D\u5E03\u3057\u305F\u6F5C\u5165\u73ED\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u5F8C\u885B\u3092\u512A\u5148\u3057\u3066\u653B\u6483\u3059\u308B\u305F\u3081\u3001\u524D\u885B\u3092\u56FA\u3081\u308B\u3060\u3051\u3067\u306F\u9632\u3052\u307E\u305B\u3093\u3002", null, "observe", "infilDetail"),
  a(17, "\u6F14\u7FD2\u30AF\u30EA\u30A2\uFF01 \u9AD8\u8010\u4E45\u306E\u524D\u885B\u3067\u706B\u529B\u5F79\u3092\u5B88\u308A\u3001\u6575\u306E\u7279\u6B8A\u306A\u653B\u6483\u5BFE\u8C61\u306B\u3082\u6CE8\u610F\u3057\u307E\u3057\u3087\u3046\u3002\u8010\u4E45\u5F37\u5316\u306F\u524D\u885B\u3001\u653B\u6483\u30FB\u88C5\u586B\u5F37\u5316\u306F\u706B\u529B\u5F79\u306B\u6D3B\u7528\u3067\u304D\u307E\u3059\u3002", null, "observe", "start")
];
function resetComparison(b) {
  resetScriptedBattle(b);
  for (const [team, name, row, mods2] of [[0, ART, 0, []], [0, HEAVY, 1, ["hp"]], [1, ENEMY, 0, []], [1, ENEMY, 1, []]]) {
    if (!deploy(b, team, trainingCard(name, mods2), COLUMN, row)) throw Error("D-01: \u914D\u7F6E\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A" + name);
  }
}
__name(resetComparison, "resetComparison");
function preparePosition(f, b) {
  resetComparison(b);
}
__name(preparePosition, "preparePosition");
var createPositionSession = /* @__PURE__ */ __name(() => ({ damage: false, loss: false, swapped: false, win: false, secondPrepared: false, exampleGiven: false, failed: false }), "createPositionSession");
function positionEnter(st, b, s4) {
  const n = stepNumber(st);
  if (n === 10 && !s4.secondPrepared) {
    resetComparison(b);
    b.factory.hand[0] = trainingCard(SWAP);
    s4.secondPrepared = true;
  }
  if (n === 16 && !s4.exampleGiven) {
    b.factory.hand[0] = trainingCard(INFIL);
    s4.exampleGiven = true;
  }
  if (n === 6 || n === 14) {
    b.time = b.ready;
    return false;
  }
  return n !== 8;
}
__name(positionEnter, "positionEnter");
function positionControl(st, f, b, s4) {
  const n = stepNumber(st);
  if (n === 6 && slot(b, 0) && slot(b, 0).hp <= slot(b, 0).maxHP - 56) {
    s4.damage = true;
    return { hold: true };
  }
  if (n === 8 && b.units[0].flat().every((u) => !livingUnit(u))) {
    s4.loss = true;
    return { hold: true };
  }
  if (n === 14) {
    if (!livingUnit(slot(b, 0)) || !livingUnit(slot(b, 1))) return { hold: true, failed: true, message: "\u5473\u65B9\u304C\u6483\u7834\u3055\u308C\u307E\u3057\u305F\u3002\u524D\u7DDA\u4EA4\u4EE3\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3057\u3087\u3046\u3002" };
    if (b.units[1].flat().every((u) => !livingUnit(u))) {
      s4.win = true;
      return { hold: true };
    }
  }
  return null;
}
__name(positionControl, "positionControl");
function positionReady(f, check, u, b, s4) {
  switch (check.split(":")[2]) {
    case "artDetail":
      return u.inBattle && detailMatches(u, ART);
    case "heavyDetail":
      return u.inBattle && detailMatches(u, HEAVY, ["hp"]);
    case "swapDetail":
      return u.inBattle && detailMatches(u, SWAP);
    case "infilDetail":
      return u.inBattle && detailMatches(u, INFIL);
    case "start":
      return u.inBattle && !u.detailVisible;
    case "damage":
      return s4.damage && u.inBattle;
    case "loss":
      return s4.loss && u.inBattle;
    case "swapped":
      return s4.swapped && u.inBattle && exactCard(slot(b, 0), HEAVY, ["hp"]) && exactCard(slot(b, 1), ART);
    case "win":
      return s4.win && u.inBattle;
    default:
      return false;
  }
}
__name(positionReady, "positionReady");
function positionCommand(st, type, p, f, b) {
  if (type === "PLAY_CARD" && stepNumber(st) === 11 && exactCard(f.hand[p.slot], SWAP) && (!p.target || p.target.team === 0 && p.target.column === COLUMN)) return null;
  return "\u6BD4\u8F03\u6F14\u7FD2\u3067\u306F\u6307\u5B9A\u3055\u308C\u305F\u524D\u7DDA\u4EA4\u4EE3\u3060\u3051\u3092\u4F7F\u7528\u3067\u304D\u307E\u3059\u3002";
}
__name(positionCommand, "positionCommand");
function positionAfter(type, name, result2, f, b, s4, p) {
  if (type === "PLAY_CARD" && name === SWAP && result2.ok && p.target?.column === COLUMN) s4.swapped = true;
}
__name(positionAfter, "positionAfter");
var snapshotPosition = /* @__PURE__ */ __name((s4) => ({ ...s4 }), "snapshotPosition");
var restorePosition = /* @__PURE__ */ __name((s4) => ({ ...s4, failed: false }), "restorePosition");
function positionGuidance({ step: st, ui: u, factory: f, battle: b, session: s4 }) {
  const n = stepNumber(st), g = guidanceForStep(st);
  const hand5 = /* @__PURE__ */ __name((name) => cardHandFocus(f, name, { fallback: true }), "hand");
  const close2 = /* @__PURE__ */ __name(() => g(ui("#cardDetailPanel .card-detail-actions button:nth-child(2)"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "close");
  if (!u.inBattle) return g(ui("#battleButton"), "\u6226\u95D8\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
  const detailSteps = { 3: [ART, [], focus(0), '[data-stat="attack"]'], 4: [HEAVY, ["hp"], focus(1), '[data-stat="hp"]'], 10: [SWAP, [], hand5(SWAP), ".card-detail-effect"], 15: [ART, [], focus(1), ".card-detail-effect"], 16: [INFIL, [], hand5(INFIL), ".card-detail-effect"] };
  if (detailSteps[n]) {
    const [name, mods2, target3, selector] = detailSteps[n];
    return u.detailVisible ? detailMatches(u, name, mods2) ? g(ui("#cardDetailPanel " + selector)) : close2() : g(target3);
  }
  if (u.detailVisible) return close2();
  if (n === 11) return u.supportPending ? g({ type: "multiple", targets: [focus(0), focus(1)] }, "\u4E2D\u592E\u306E3\u5217\u76EE\u306E\u5473\u65B9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u524D\u7DDA\u4EA4\u4EE3\u3092\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002") : g(hand5(SWAP));
  if (n === 6) return s4.damage ? g(focus(0), `\u6575\u306E\u653B\u6483\u306F\u524D\u885B\u306B\u96C6\u4E2D\u3057\u307E\u3059\u3002\u81EA\u8D70\u7832\u306FHP${slot(b, 0).hp}\u3001\u5F8C\u885B\u306E\u91CD\u88C5\u6B69\u5175\u306FHP${slot(b, 1).hp}\u3067\u7121\u50B7\u3067\u3059\u3002`) : g(focus(0), "\u81EA\u8D70\u7832\u306B\u653B\u6483\u304C\u96C6\u4E2D\u3059\u308B\u3068\u3053\u308D\u3092\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002");
  if (n === 8 && !s4.loss) return g(focus(1), "\u6226\u95D8\u304C\u6C7A\u7740\u3059\u308B\u307E\u3067\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002");
  if (n === 14) return g({ type: "multiple", targets: [focus(0), focus(1)] }, s4.win ? `\u65752\u4F53\u3092\u6483\u7834\u3057\u307E\u3057\u305F\uFF01 \u91CD\u88C5\u6B69\u5175\u306FHP${slot(b, 0).hp}\u3001\u81EA\u8D70\u7832\u306FHP${slot(b, 1).hp}\u3067\u7121\u50B7\u3067\u3059\u3002\u540C\u3058\u30AB\u30FC\u30C9\u3067\u3082\u914D\u7F6E\u3067\u7D50\u679C\u304C\u5909\u308F\u308A\u307E\u3059\u3002` : "\u91CD\u88C5\u6B69\u5175\u304C\u524D\u885B\u3067\u653B\u6483\u3092\u53D7\u3051\u3001\u81EA\u8D70\u7832\u304C\u5F8C\u885B\u304B\u3089\u653B\u6483\u3057\u307E\u3059\u3002");
  return g(st.focus);
}
__name(positionGuidance, "positionGuidance");

// src/advanced-assembly-plan.js
var ASSEMBLY_ZONES = [{ kind: "copper", x: 2, y: 1 }, { kind: "iron", x: 2, y: 4 }, { kind: "chem", x: 2, y: 7 }, { kind: "oil", x: 20, y: 4 }];
var PLAN_BUILDINGS = [["copper", 2, 1, 0], ["iron", 2, 4, 0], ["chem", 2, 7, 0], ["oil", 20, 4, 0], ["smelter", 5, 1, 0, "wire"], ["smelter", 5, 4, 0, "iron_bar"], ["smelter", 5, 7, 0, "gunpowder"], ["smelter", 17, 4, 2, "fuel"], ["assembler", 8, 2, 0, "precision"], ["assembler", 8, 5, 0, "ammo"], ["vehicle", 11, 7, 1, "card_4_vehicle"]];
var PLAN_ROUTES = [[[3, 1], [5, 1]], [[3, 4], [5, 4]], [[3, 7], [5, 7]], [[20, 4], [17, 4]], [[5, 1], [7, 1]], [[5, 4], [6, 4]], [[6, 4], [6, 3]], [[6, 3], [8, 3]], [[6, 4], [6, 5]], [[6, 5], [8, 5]], [[5, 7], [7, 7]], [[7, 7], [7, 6]], [[7, 6], [8, 6]], [[9, 2], [12, 2]], [[9, 5], [11, 5]], [[11, 5], [11, 6]], [[17, 4], [14, 4]], [[14, 4], [14, 6]], [[14, 6], [13, 6]], [[11, 9], [11, 10]], [[7, 1], [7, 2]], [[12, 2], [12, 6]]];

// src/advanced-combination-plan.js
var EXP_FIRST = [12, 16];
var EXP_SECOND = [14, 16];
var EXP_WAREHOUSE = [16, 15];
var EXTRA_BUILDINGS = [["iron", 1, 16, 0], ["chem", 1, 21, 0], ["infantry", 7, 16, 0, "card_2_infantry"], ["smelter", 4, 20, 0, "armor"], ["smelter", 4, 21, 0, "gunpowder"], ["infantry", 7, 21, 0, "card_3_infantry"], ["warehouseSmall", ...EXP_WAREHOUSE, 0], ["moduleAttack", ...EXP_FIRST, 0]];
var EXTRA_ROUTES = [[[2, 16], [7, 16]], [[3, 16], [3, 20]], [[3, 20], [4, 20]], [[2, 21], [4, 21]], [[4, 20], [5, 20]], [[5, 20], [6, 20]], [[6, 20], [6, 21]], [[4, 21], [6, 21]], [[6, 21], [7, 21]], [[9, 16], [12, 16]], [[12, 16], [16, 16]], [[16, 16], [16, 15]], [[9, 22], [10, 22]]];
var FIXED_ROUTES = [...PLAN_ROUTES, ...EXTRA_ROUTES];
var PLAN_MODULES = [{ kind: "moduleAttack", x: 14, y: 10, rotation: 0, label: "\u653B\u6483" }, { kind: "moduleReload", x: 16, y: 10, rotation: 0, label: "\u88C5\u586B" }, { kind: "moduleAttack", x: 13, y: 22, rotation: 0, label: "\u653B\u6483" }, { kind: "moduleHP", x: 16, y: 22, rotation: 0, label: "\u8010\u4E45" }];
var COMBINATION_ROUTES = [[[13, 10], [14, 10]], [[14, 10], [16, 10]], [[16, 10], [18, 10]], [[18, 10], [18, 11]], [[18, 11], [13, 11]], [[10, 22], [13, 22]], [[13, 22], [16, 22]], [[16, 22], [19, 22]], [[19, 22], [19, 13]], [[19, 13], [12, 13]]];
var must2 = /* @__PURE__ */ __name((error) => requireSetup("C-02", error), "must");
function prepareCombination(f, b) {
  f.zones = [...ASSEMBLY_ZONES.map((z) => ({ ...z })), { kind: "iron", x: 1, y: 16 }, { kind: "chem", x: 1, y: 21 }];
  f.money = 2e3;
  placeTrainingBuildings(f, "C-02", [...PLAN_BUILDINGS, ...EXTRA_BUILDINGS]);
  must2(setWarehouseMode(f, buildingAt(f, ...EXP_WAREHOUSE).id, "paused"));
  placeTrainingRoutes(f, "C-02", FIXED_ROUTES);
  must2(setShippingGroups(f, [[0, 1], [2, 3]]));
  must2(beltLine(f, 11, 10, 12, 10));
  must2(beltLine(f, 12, 10, 13, 10));
  warmTrainingFactory(f, 4e3, () => warehouseStock(buildingAt(f, ...EXP_WAREHOUSE)).some((v) => itemName(v.item) === "\u8EFD\u88C5\u6B69\u5175" && itemMods(v.item).includes("attack")));
  if (!warehouseStock(buildingAt(f, ...EXP_WAREHOUSE)).length) throw Error("C-02: \u5B9F\u9A13\u7528\u30AB\u30FC\u30C9\u672A\u5230\u7740");
  f.money = 350;
  if (!deploy(b, 1, { name: "\u91CD\u88C5\u6B69\u5175", mods: [] }, 2, 0) || !deploy(b, 1, { name: "\u81EA\u8D70\u7832", mods: [] }, 2, 1)) throw Error("C-02: \u6575\u30C7\u30FC\u30BF\u306A\u3057");
}
__name(prepareCombination, "prepareCombination");

// src/advanced-combination-training.js
var LIGHT = "\u8EFD\u88C5\u6B69\u5175";
var HEAVY2 = "\u91CD\u88C5\u6B69\u5175";
var ART2 = "\u81EA\u8D70\u7832";
var need = { [HEAVY2]: ["attack", "hp"], [ART2]: ["attack", "reload"] };
var names = { attack: "\u653B\u6483", hp: "\u8010\u4E45", reload: "\u88C5\u586B" };
var exact = /* @__PURE__ */ __name((v, mods2) => exactCard(v, LIGHT, mods2), "exact");
var wh = /* @__PURE__ */ __name((f) => buildingAt(f, ...EXP_WAREHOUSE), "wh");
var second = /* @__PURE__ */ __name((f) => buildingAt(f, ...EXP_SECOND), "second");
var stock = /* @__PURE__ */ __name((f, mods2) => warehouseStock(wh(f)).some((v) => exact(v.item, mods2)), "stock");
var hand2 = /* @__PURE__ */ __name((f, name) => f.hand.findIndex((v) => hasCardMods(v, name, need[name])), "hand");
var a2 = /* @__PURE__ */ __name((i, text, focus2 = null, kind = "next", check = null) => courseStep("C-02", "combination", i, text, focus2, kind, check), "a");
var ally = /* @__PURE__ */ __name((row) => ({ type: "battle", team: 0, col: 2, row }), "ally");
var COMBINATION_STEPS = [
  a2(1, "\u653B\u6483\u306F\u5A01\u529B\u3001\u8010\u4E45\u306F\u6700\u5927HP\u3001\u88C5\u586B\u306F\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6\u3092\u5F37\u5316\u3057\u307E\u3059\u3002\u4ECA\u56DE\u306F\u8907\u6570\u306E\u5F37\u5316\u3092\u7D44\u307F\u5408\u308F\u305B\u307E\u3057\u3087\u3046\u3002"),
  a2(2, "\u5009\u5EAB\u306B\u3042\u308B\u653B\u6483\u5F37\u5316\u6E08\u307F\u8EFD\u88C5\u6B69\u5175\u306E\u8A73\u7D30\u3092\u958B\u304D\u3001\u653B\u6483\u529B8\u21929\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", cell(...EXP_WAREHOUSE), "observe", "singleDetail"),
  a2(3, "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3001\u6307\u5B9A\u30D9\u30EB\u30C8\u3092\u64A4\u53BB\u3057\u30662\u3064\u76EE\u306E\u653B\u6483\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u53F3\u5411\u304D\u306B\u8A2D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002", cell(...EXP_SECOND), "act", "duplicateBuild"),
  a2(4, "2\u3064\u76EE\u306E\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u958B\u304D\u3001\u653B\u6483\u5F37\u5316\u6E08\u307F\u306E\u30AB\u30FC\u30C9\u304C\u3082\u3046\u4E00\u5EA6\u51E6\u7406\u3055\u308C\u308B\u3068\u3053\u308D\u3092\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", cell(...EXP_SECOND), "observe", "duplicateProcess"),
  a2(5, "2\u56DE\u901A\u904E\u3057\u3066\u3082\u653B\u6483\u529B\u306F9\u306E\u307E\u307E\u3067\u3059\u3002\u540C\u3058\u5F37\u5316\u306F\u91CD\u8907\u3057\u307E\u305B\u3093\u3002\u5009\u5EAB\u306E\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", cell(...EXP_WAREHOUSE), "observe", "duplicateDetail"),
  a2(6, "2\u3064\u76EE\u306E\u653B\u6483\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u64A4\u53BB\u3057\u3001\u53F3\u5411\u304D\u306E\u8010\u4E45\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3078\u4EA4\u63DB\u3057\u307E\u3057\u3087\u3046\u3002", cell(...EXP_SECOND), "act", "mixedBuild"),
  a2(7, "\u653B\u6483\u3068\u8010\u4E45\u306E\u4E21\u65B9\u3092\u6301\u3064\u8EFD\u88C5\u6B69\u5175\u304C\u5009\u5EAB\u306B\u5C4A\u304F\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002", cell(...EXP_WAREHOUSE), "observe", "mixedStock"),
  a2(8, "\u8907\u6570\u5F37\u5316\u6E08\u307F\u306E\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u653B\u6483\u529B9\u3001\u6700\u5927HP84\u306B\u306A\u3063\u3066\u3044\u307E\u3059\u3002", cell(...EXP_WAREHOUSE), "observe", "mixedDetail"),
  a2(9, "\u7570\u306A\u308B\u7A2E\u985E\u306E\u5F37\u5316\u306F\u4F75\u7528\u3067\u304D\u307E\u3059\u3002\u5F37\u5316\u3092\u4ED8\u4E0E\u3059\u308B\u9806\u756A\u306F\u81EA\u7531\u3067\u3059\u3002"),
  a2(10, "\u5B9F\u8DF5\u7528\u306E\u91CD\u88C5\u6B69\u5175\u3068\u81EA\u8D70\u7832\u306E\u751F\u7523\u30E9\u30A4\u30F3\u3092\u7528\u610F\u3057\u3066\u3044\u307E\u3059\u3002\u539F\u6599\u30FB\u52A0\u5DE5\u5DE5\u7A0B\u306F\u5B8C\u6210\u6E08\u307F\u3067\u3059\u3002", cell(11, 7, 3, 3)),
  a2(11, "\u91CD\u88C5\u6B69\u5175\u306B\u306F\u653B\u6483\uFF0B\u8010\u4E45\u3001\u81EA\u8D70\u7832\u306B\u306F\u653B\u6483\uFF0B\u88C5\u586B\u3092\u4ED8\u4E0E\u3057\u307E\u3059\u3002\u51FA\u8377\u533A\u753B\u306F\u4E0A\u4E0B4\u67A0\u305A\u3064\u306B\u5206\u5272\u6E08\u307F\u3067\u3059\u3002"),
  a2(12, "\u5F37\u5316\u30E9\u30A4\u30F3\u3092\u81EA\u7531\u306B\u5EFA\u7BC9\u3057\u307E\u3057\u3087\u3046\u3002\u540C\u3058\u30AB\u30FC\u30C9\u304C\u5FC5\u8981\u306A\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u3059\u3079\u3066\u901A\u308B\u7D4C\u8DEF\u3092\u4F5C\u308A\u3001\u624B\u672D\u3078\u51FA\u8377\u3057\u3066\u304F\u3060\u3055\u3044\u30023\u7A2E\u985E\u306E\u5F37\u5316\u306F\u4EFB\u610F\u3067\u3059\u3002", null, "observe", "comboBuild"),
  a2(13, "\u4E21\u65B9\u306E\u5F37\u5316\u30AB\u30FC\u30C9\u304C\u624B\u672D\u306B\u5C4A\u304D\u307E\u3057\u305F\u3002\u4F9B\u7D66\u3092\u78BA\u8A8D\u3057\u3066\u304B\u3089\u9032\u307F\u307E\u3057\u3087\u3046\u3002", null, "observe", "both"),
  a2(14, "3\u7A2E\u985E\u3059\u3079\u3066\u3092\u4F75\u7528\u3059\u308B\u3053\u3068\u3082\u3067\u304D\u307E\u3059\u3002\u6307\u5B9A\u4EE5\u5916\u306E\u5F37\u5316\u3092\u8FFD\u52A0\u3057\u3066\u3082\u69CB\u3044\u307E\u305B\u3093\u3002"),
  a2(15, "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u307E\u3057\u3087\u3046\u3002\u624B\u672D\u6574\u7406\u7528\u306B\u914D\u7F6E\u3057\u305F\u30E6\u30CB\u30C3\u30C8\u306F\u3001\u6BD4\u8F03\u6761\u4EF6\u3092\u305D\u308D\u3048\u308B\u305F\u3081\u64A4\u53CE\u3057\u307E\u3059\u3002", ui("#battleButton"), "act", "battle"),
  a2(16, "\u653B\u6483\u30FB\u8010\u4E45\u5F37\u5316\u6E08\u307F\u306E\u91CD\u88C5\u6B69\u5175\u3092\u4E2D\u592E\u524D\u885B\u3078\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002", ally(0), "act", "heavyDeploy"),
  a2(17, "\u653B\u6483\u30FB\u88C5\u586B\u5F37\u5316\u6E08\u307F\u306E\u81EA\u8D70\u7832\u3092\u4E2D\u592E\u5F8C\u885B\u3078\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002", ally(1), "act", "artDeploy"),
  a2(18, "\u6575\u3082\u91CD\u88C5\u6B69\u5175\u3068\u81EA\u8D70\u7832\u3067\u3059\u304C\u3001\u5F37\u5316\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002\u6226\u95D8\u3092\u958B\u59CB\u3057\u307E\u3057\u3087\u3046\u3002"),
  a2(19, "\u8907\u6570\u5F37\u5316\u306B\u3088\u308B\u6027\u80FD\u5DEE\u3092\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", null, "observe", "win"),
  a2(20, "\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u7DE8\u30AF\u30EA\u30A2\uFF01 \u540C\u7A2E\u306E\u52B9\u679C\u306F\u91CD\u8907\u305B\u305A\u3001\u7570\u306A\u308B\u5F37\u5316\u3092\u7D44\u307F\u5408\u308F\u305B\u308B\u3053\u3068\u3067\u6226\u8853\u306B\u5408\u308F\u305B\u305F\u30AB\u30FC\u30C9\u3092\u4F5C\u308C\u307E\u3059\u3002")
];
var createCombinationSession = /* @__PURE__ */ __name(() => ({ duplicate: false, duplicateObserved: false, won: false, failed: false, cleanup: {}, failure: null }), "createCombinationSession");
function combinationPulse(f, b, u, s4) {
  const m = second(f);
  if (m?.kind === "moduleAttack" && exact(m.moduleInput, ["attack"]) && exact(m.output, ["attack"])) {
    s4.duplicate = true;
    if (u.facilityId === m.id && !u.detailVisible) s4.duplicateObserved = true;
  }
  clearPausedDebris(f, b, s4.cleanup);
}
__name(combinationPulse, "combinationPulse");
function combinationEnter(st, b, s4) {
  if (stepNumber(st) === 3) {
    s4.duplicate = false;
    s4.duplicateObserved = false;
  }
  if (stepNumber(st) === 16) {
    for (let c = 0; c < 5; c++) if (c !== 2) for (let r = 0; r < 2; r++) b.units[0][c][r] = null;
  }
  if (stepNumber(st) === 19) {
    b.time = Math.max(b.time, b.ready);
    return false;
  }
  return true;
}
__name(combinationEnter, "combinationEnter");
function paths(f, source2, mods2 = [], seen = /* @__PURE__ */ new Set()) {
  if (!source2 || seen.has(source2.id)) return [];
  const next = new Set(seen);
  next.add(source2.id);
  const tags = catalog[source2.kind].module ? [.../* @__PURE__ */ new Set([...mods2, catalog[source2.kind].module])] : mods2;
  return [...destinations(f, source2)].flatMap((k) => k.startsWith("g:") ? [{ group: k, mods: tags }] : k.startsWith("b:") ? (() => {
    const z = f.buildings.find((b) => b.id === Number(k.slice(2)));
    return z && (catalog[z.kind].module || z.kind.startsWith("warehouse")) ? paths(f, z, tags, next) : [];
  })() : []);
}
__name(paths, "paths");
var recipe = { [HEAVY2]: "card_3_infantry", [ART2]: "card_4_vehicle" };
function plan(f, name) {
  return paths(f, f.buildings.find((b) => b.recipe === recipe[name]));
}
__name(plan, "plan");
function valid(f, name) {
  return plan(f, name).some((p) => need[name].every((m) => p.mods.includes(m)));
}
__name(valid, "valid");
var living = /* @__PURE__ */ __name((b, team, row) => b.units[team][2][row]?.hp > 0, "living");
function combinationReady(f, check, u, b, s4) {
  switch (check.split(":")[2]) {
    case "singleDetail":
    case "duplicateDetail":
      return u.detailVisible && exact(u.detailItem, ["attack"]);
    case "duplicateBuild":
      return second(f)?.kind === "moduleAttack" && second(f)?.rotation === 0;
    case "duplicateProcess":
      return s4.duplicateObserved;
    case "mixedBuild":
      return second(f)?.kind === "moduleHP" && second(f)?.rotation === 0;
    case "mixedStock":
      return stock(f, ["attack", "hp"]);
    case "mixedDetail":
      return u.detailVisible && exact(u.detailItem, ["attack", "hp"]);
    case "comboBuild":
    case "both":
      return combinationTasks({ id: "C-02-12" }, f).filter((t) => !t.optional).every((t) => t.done);
    case "battle":
      return u.inBattle;
    case "heavyDeploy":
      return living(b, 0, 0) && hasCardMods(b.units[0][2][0], HEAVY2, need[HEAVY2]);
    case "artDeploy":
      return living(b, 0, 1) && hasCardMods(b.units[0][2][1], ART2, need[ART2]);
    case "win":
      return s4.won;
    default:
      return false;
  }
}
__name(combinationReady, "combinationReady");
function combinationControl(st, f, b, s4) {
  const i = stepNumber(st);
  if (s4.failure) return s4.failure;
  if (i <= 8 && warehouseStock(wh(f)).reduce((a8, v) => a8 + v.count, 0) >= FACTORY_ECONOMY.warehouseCapacity[wh(f).kind] && (i <= 4 && !s4.duplicateObserved || i >= 6 && !stock(f, ["attack", "hp"]))) return s4.failure = { hold: true, failed: true, message: "\u5B9F\u9A13\u7528\u5009\u5EAB\u304C\u6E80\u676F\u3067\u3059\u3002\u6700\u521D\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3057\u3087\u3046\u3002", retryLabel: "\u5B9F\u9A13\u3092\u3084\u308A\u76F4\u3059" };
  if (i === 19) {
    if (!living(b, 1, 0) && !living(b, 1, 1) && living(b, 0, 0) && living(b, 0, 1)) {
      s4.won = true;
      return { hold: true };
    }
    if (!living(b, 0, 0) || !living(b, 0, 1)) return s4.failure = { hold: true, failed: true, message: "\u5473\u65B9\u304C\u6483\u7834\u3055\u308C\u307E\u3057\u305F\u3002\u958B\u6226\u524D\u304B\u3089\u518D\u6311\u6226\u3057\u307E\u3057\u3087\u3046\u3002" };
  }
  return null;
}
__name(combinationControl, "combinationControl");
var experimentCell = /* @__PURE__ */ __name((x, y) => y === 16 && x >= 10 && x <= 16 || x === 16 && y === 15, "experimentCell");
var downstream = /* @__PURE__ */ __name((x, y) => x >= 13 && y >= 9 || y >= 18 && x >= 10 || x === 12 && y === 13, "downstream");
function combinationCommand(st, type, p, f, b) {
  const i = stepNumber(st), at5 = p.x === EXP_SECOND[0] && p.y === EXP_SECOND[1];
  if (type === "REMOVE_AT") {
    if ((i === 3 || i === 6) && at5) return null;
    if (i === 12 && downstream(p.x, p.y) && !experimentCell(p.x, p.y) && (!buildingAt(f, p.x, p.y) || catalog[buildingAt(f, p.x, p.y).kind].module || buildingAt(f, p.x, p.y).kind.startsWith("warehouse"))) return null;
    return "\u6F14\u7FD2\u3067\u4F7F\u7528\u3059\u308B\u751F\u7523\u8A2D\u5099\u3068\u5B9F\u9A13\u30E9\u30A4\u30F3\u306F\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
  }
  if (type === "BUILD_FACILITY") {
    if (at5 && (i === 3 && p.kind === "moduleAttack" || i === 6 && p.kind === "moduleHP") && (p.rotation ?? 0) === 0) return null;
    if (i === 12 && (catalog[p.kind]?.module || p.kind.startsWith("warehouse"))) {
      const [w, h] = footprint(p.kind, p.rotation ?? 0);
      if (Array.from({ length: w * h }, (_, k) => [p.x + k % w, p.y + Math.floor(k / w)]).every(([x, y]) => downstream(x, y) && !experimentCell(x, y))) return null;
    }
    return "\u6307\u5B9A\u306E\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3001\u307E\u305F\u306F\u81EA\u7531\u8AB2\u984C\u7528\u306E\u65BD\u8A2D\u3092\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
  }
  if (type === "PLACE_BELT") {
    if (i !== 12) return "\u642C\u9001\u7D4C\u8DEF\u306E\u5909\u66F4\u306F\u81EA\u7531\u5EFA\u7BC9\u3067\u884C\u3044\u307E\u3059\u3002";
    const dx = Math.sign(p.x2 - p.x1), dy = Math.sign(p.y2 - p.y1), len = Math.abs(p.x2 - p.x1) + Math.abs(p.y2 - p.y1);
    if (p.x1 !== p.x2 && p.y1 !== p.y2) return "\u76F4\u7DDA\u3067\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
    for (let j = 0; j <= len; j++) {
      const x = p.x1 + j * dx, y = p.y1 + j * dy;
      if (experimentCell(x, y) || !downstream(x, y)) return "\u5B9F\u9A13\u30E9\u30A4\u30F3\u3068\u4E0A\u6D41\u306E\u751F\u7523\u8A2D\u5099\u306F\u305D\u306E\u307E\u307E\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
    }
  }
  if (["SELECT_RECIPE", "SET_SHIPPING_GROUPS"].includes(type)) return "\u521D\u671F\u306E\u30EC\u30B7\u30D4\u3068\u51FA\u8377\u533A\u753B\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002";
  if (type === "SET_WAREHOUSE" && (i !== 12 || p.buildingId === wh(f)?.id)) return "\u5B9F\u9A13\u7528\u5009\u5EAB\u306F\u51FA\u8377\u505C\u6B62\u306E\u307E\u307E\u306B\u3057\u307E\u3059\u3002";
  if (type === "DEPLOY_UNIT") {
    if (i === 12 && p.column !== 2) return null;
    if (i === 16 && p.column === 2 && p.row === 0 && hasCardMods(f.hand[p.slot], HEAVY2, need[HEAVY2])) return null;
    if (i === 17 && p.column === 2 && p.row === 1 && hasCardMods(f.hand[p.slot], ART2, need[ART2])) return null;
    return "\u6307\u5B9A\u3055\u308C\u305F\u5F37\u5316\u6E08\u307F\u30E6\u30CB\u30C3\u30C8\u3092\u6307\u5B9A\u4F4D\u7F6E\u306B\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
  }
  if (type === "SELF_DESTRUCT" && i === 12 && p.column !== 2) return null;
  if (["SELF_DESTRUCT", "PLAY_CARD"].includes(type)) return "\u3053\u306E\u6F14\u7FD2\u3067\u306F\u6307\u5B9A\u306E\u30E6\u30CB\u30C3\u30C8\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002";
  return null;
}
__name(combinationCommand, "combinationCommand");
function combinationTasks(st, f) {
  if (stepNumber(st) !== 12) return [];
  return [...[HEAVY2, ART2].map((name) => taskGroup(name + "\u306E\u5F37\u5316\u30E9\u30A4\u30F3", [...need[name].map((m) => ({ label: names[m] + "\u5F37\u5316", done: plan(f, name).some((p) => p.mods.includes(m)) })), { label: "\u540C\u3058\u30AB\u30FC\u30C9\u304C\u5FC5\u8981\u306A\u5F37\u5316\u3092\u3059\u3079\u3066\u901A\u308B\u7D4C\u8DEF", done: valid(f, name) }, { label: "\u5FC5\u8981\u306A\u5F37\u5316\u3092\u6301\u3064\u30AB\u30FC\u30C9\u3092\u51FA\u8377", done: hand2(f, name) >= 0 }])), { ...taskGroup("\u8FFD\u52A0\u8AB2\u984C\uFF08\u4EFB\u610F\uFF09", [{ label: "3\u7A2E\u985E\u306E\u5F37\u5316\u3092\u6301\u3064\u30AB\u30FC\u30C9\u3092\u51FA\u8377", done: f.shipped.some((v) => [HEAVY2, ART2].includes(itemName(v)) && ["attack", "hp", "reload"].every((m) => itemMods(v).includes(m))) }]), optional: true }];
}
__name(combinationTasks, "combinationTasks");
function combinationGhosts() {
  return { buildings: PLAN_MODULES.map((m) => ({ ...m, w: 1, h: 1 })), routes: COMBINATION_ROUTES };
}
__name(combinationGhosts, "combinationGhosts");
var blockedHand = /* @__PURE__ */ __name((f) => [HEAVY2, ART2].some((name) => hand2(f, name) < 0) && [f.hand.slice(0, 4), f.hand.slice(4)].some((group2) => group2.every(Boolean)), "blockedHand");
function combinationFeedback(f, st, ready) {
  if (stepNumber(st) === 12 && !ready && blockedHand(f)) return "\u4F9B\u7D66\u67A0\u304C\u6E80\u676F\u3067\u3059\u3002\u7D4C\u8DEF\u3092\u4FEE\u6B63\u5F8C\u3001\u6226\u95D8\u753B\u9762\u3067\u4E0D\u8981\u306A\u30AB\u30FC\u30C9\u3092\u4E2D\u592E\u5217\u4EE5\u5916\u306B\u914D\u7F6E\u3057\u3066\u7A7A\u304D\u3092\u4F5C\u308C\u307E\u3059\u3002\u5FC5\u8981\u306A\u3089\u81EA\u7531\u5EFA\u7BC9\u304B\u3089\u3084\u308A\u76F4\u305B\u307E\u3059\u3002";
  return "";
}
__name(combinationFeedback, "combinationFeedback");
var snapshotCombination = /* @__PURE__ */ __name((s4) => JSON.parse(JSON.stringify(s4)), "snapshotCombination");
var restoreCombination = /* @__PURE__ */ __name((s4) => ({ ...snapshotCombination(s4), failed: false, failure: null }), "restoreCombination");
var segmentExists = referenceRouteConnected;
function combinationGuidance({ step: st, ui: u, factory: f, modalVisible, level, selectedGoal }) {
  const i = stepNumber(st), g = guidanceForStep(st);
  const close2 = /* @__PURE__ */ __name(() => g(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "close");
  const closeModal2 = /* @__PURE__ */ __name(() => g(ui(".modal-heading button"), "\u65BD\u8A2D\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "closeModal");
  if ([2, 5, 8].includes(i)) {
    const mods2 = i === 8 ? ["attack", "hp"] : ["attack"];
    if (u.detailVisible) return exact(u.detailItem, mods2) ? g(ui(i === 8 ? "#cardDetailPanel .card-detail-right .card-detail-side:first-child" : '#cardDetailPanel .card-detail-stat[data-stat="attack"]')) : close2();
    if (u.inBattle) return g(ui("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (u.facilityId !== wh(f)?.id) return modalVisible ? closeModal2() : g(cell(...EXP_WAREHOUSE), "\u5009\u5EAB\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002");
    return g(ui(`.warehouse-stock-item[data-warehouse-mods="${mods2.join(",")}"]`));
  }
  if (i === 4) {
    if (u.detailVisible) return close2();
    if (u.inBattle) return g(ui("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (u.facilityId === second(f)?.id && modalVisible) return g(ui(".facility-right .materials"));
    return modalVisible ? closeModal2() : g(cell(...EXP_SECOND), "2\u3064\u76EE\u306E\u653B\u6483\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002");
  }
  if ([3, 6].includes(i)) {
    if (u.detailVisible) return close2();
    if (u.inBattle) return g(ui("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    const kind = i === 3 ? "moduleAttack" : "moduleHP", m = second(f);
    if (m || beltAt(f, ...EXP_SECOND)) {
      if (u.removalOpen) return g(ui(".modal-actions .danger"), "\u64A4\u53BB\u3092\u78BA\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002");
      if (m && modalVisible && u.facilityId === m.id) return g(ui(".facility-footer .danger"), "\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u64A4\u53BB\u3057\u307E\u3057\u3087\u3046\u3002");
      if (modalVisible) return closeModal2();
      if (u.tool !== "inspect") return g(ui("#belts"), "\u5EFA\u7BC9\u30FB\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      return g(cell(...EXP_SECOND), m ? "\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u958B\u3044\u3066\u64A4\u53BB\u3057\u307E\u3057\u3087\u3046\u3002" : "\u30D9\u30EB\u30C8\u3092\u30C0\u30D6\u30EB\u30BF\u30C3\u30D7\u3057\u3066\u64A4\u53BB\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    if (modalVisible) return closeModal2();
    if (u.tool !== "build" || u.kind !== kind) return g(ui(`#buildingCards [data-kind="${kind}"]`));
    if (u.pending?.x === EXP_SECOND[0] && u.pending?.y === EXP_SECOND[1]) return g(ui(u.rotation === 0 ? '#floatingActions [aria-label="\u5EFA\u7BC9\u78BA\u5B9A"]' : '#floatingActions [aria-label="90\u5EA6\u56DE\u8EE2"]'));
    return g(cell(...EXP_SECOND));
  }
  if (i === 12) {
    if (!level) return g(null);
    if (u.detailVisible) return close2();
    if (modalVisible) return closeModal2();
    if (u.inBattle) return blockedHand(f) ? g(ui("#combatHand"), "\u4E0D\u8981\u306A\u30AB\u30FC\u30C9\u3092\u4E2D\u592E\u5217\u4EE5\u5916\u306B\u914D\u7F6E\u3057\u3066\u7A7A\u304D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002") : g(ui("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (selectedGoal?.startsWith("\u8FFD\u52A0\u8AB2\u984C")) return g(null, "\u3069\u3061\u3089\u304B\u306E\u30E9\u30A4\u30F3\u306B\u6B8B\u308A1\u7A2E\u985E\u306E\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u76F4\u5217\u306B\u8FFD\u52A0\u3057\u307E\u3057\u3087\u3046\u3002\u65E2\u5B58\u306E\u624B\u672D\u306F\u5909\u5316\u3057\u306A\u3044\u306E\u3067\u3001\u5FC5\u8981\u306A\u3089\u901A\u5E38\u306E\u914D\u7F6E\u3067\u6574\u7406\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    const name = selectedGoal?.startsWith(ART2) ? ART2 : HEAVY2, art = name === ART2;
    if (valid(f, name)) return hand2(f, name) >= 0 ? g(null, `${name}\u306F\u9054\u6210\u6E08\u307F\u3067\u3059\u3002\u6B21\u306E\u76EE\u6A19\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002`) : blockedHand(f) ? g(ui("#battleButton"), "\u7D4C\u8DEF\u306F\u5B8C\u6210\u3057\u3066\u3044\u307E\u3059\u3002\u4E0D\u8981\u306A\u624B\u672D\u3092\u6574\u7406\u3057\u307E\u3057\u3087\u3046\u3002") : g(cell(11, 11, 2, 2), "\u5F37\u5316\u6E08\u307F\u30AB\u30FC\u30C9\u304C\u5B9F\u969B\u306B\u5C4A\u304F\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
    if (need[name].every((m) => plan(f, name).some((p) => p.mods.includes(m)))) return g(null, "\u5F37\u5316\u304C\u5225\u3005\u306E\u7D4C\u8DEF\u306B\u3042\u308A\u307E\u3059\u3002\u540C\u3058\u30AB\u30FC\u30C9\u304C\u5FC5\u8981\u306A\u5F37\u5316\u3092\u3059\u3079\u3066\u901A\u308B\u3088\u3046\u306B\u63A5\u7D9A\u3057\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
    const recommended = PLAN_MODULES.slice(art ? 0 : 2, art ? 2 : 4), routes = COMBINATION_ROUTES.slice(art ? 0 : 5, art ? 5 : 10);
    const compatible = recommended.every((m) => {
      const z = buildingAt(f, m.x, m.y);
      return !z || z.kind === m.kind && z.rotation === m.rotation;
    });
    const alternative = f.buildings.some((z) => catalog[z.kind].module && !experimentCell(z.x, z.y) && !PLAN_MODULES.some((m) => m.x === z.x && m.y === z.y) && (art && z.y < 15 || !art && z.y >= 18));
    if (compatible && !alternative) {
      const missing = recommended.find((m) => !buildingAt(f, m.x, m.y));
      if (missing) {
        if (beltAt(f, missing.x, missing.y)) return g(cell(missing.x, missing.y), "\u63A8\u5968\u4F4D\u7F6E\u306E\u30D9\u30EB\u30C8\u3092\u64A4\u53BB\u3057\u3066\u304B\u3089\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u8A2D\u7F6E\u3067\u304D\u307E\u3059\u3002");
        if (u.tool !== "build" || u.kind !== missing.kind) return g(ui(`#buildingCards [data-kind="${missing.kind}"]`), "\u5FC5\u8981\u306A\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u9078\u629E\u3057\u307E\u3057\u3087\u3046\u3002");
        if (u.pending?.x === missing.x && u.pending?.y === missing.y) return g(ui(u.rotation === missing.rotation ? '#floatingActions [aria-label="\u5EFA\u7BC9\u78BA\u5B9A"]' : '#floatingActions [aria-label="90\u5EA6\u56DE\u8EE2"]'), "\u53F3\u5411\u304D\u3067\u8A2D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
        return g(cell(missing.x, missing.y), "\u63A8\u5968\u4F4D\u7F6E\u306B\u8A2D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
      }
      const route = routes.find(([p, q]) => !segmentExists(f, p, q));
      if (route) {
        const [p, q] = route;
        if (u.tool !== "belt") return g(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002");
        if (u.beltStart && (u.beltStart.x !== p[0] || u.beltStart.y !== p[1])) return g(ui("#belts"), "\u59CB\u70B9\u3092\u89E3\u9664\u3057\u3001\u9078\u3073\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
        return u.beltStart ? g(cell(...q), "\u5149\u3063\u3066\u3044\u308B\u7D42\u70B9\u306B\u63A5\u7D9A\u3057\u307E\u3057\u3087\u3046\u3002") : g(cell(...p), "\u5149\u3063\u3066\u3044\u308B\u59CB\u70B9\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002");
      }
    }
    return g(cell(art ? 13 : 10, art ? 10 : 22), `${name}\u306E\u642C\u51FA\u53E3\u304B\u3089\u5FC5\u8981\u306A\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u7D4C\u7531\u3057\u3066\u51FA\u8377\u53E3\u3078\u63A5\u7D9A\u3057\u307E\u3057\u3087\u3046\u3002\u5B8C\u6210\u56F3\u306F\u4E00\u4F8B\u3067\u3059\u3002`);
  }
  if ([16, 17].includes(i)) {
    if (u.detailVisible) return close2();
    if (!u.inBattle) return g(ui("#battleButton"), "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u307E\u3057\u3087\u3046\u3002");
    return g(ally(i === 16 ? 0 : 1));
  }
  if (i === 15) {
    if (u.detailVisible) return close2();
    if (modalVisible) return closeModal2();
  }
  return g(st.focus);
}
__name(combinationGuidance, "combinationGuidance");

// src/advanced-module-training.js
var LIGHT2 = "\u8EFD\u88C5\u6B69\u5175";
var M2 = [9, 11];
var W = [10, 9];
var END = [10, 11];
var mods = { attack: "moduleAttack", hp: "moduleHP", reload: "moduleReload" };
var a3 = /* @__PURE__ */ __name((n, text, focus2 = null, kind = "next", check = null) => courseStep("C-01", "module", n, text, focus2, kind, check), "a");
var ally2 = { type: "battle", team: 0, col: 2, row: 0 };
var wh2 = /* @__PURE__ */ __name((f) => buildingAt(f, ...W), "wh");
var module = /* @__PURE__ */ __name((f) => buildingAt(f, ...M2), "module");
var exact2 = /* @__PURE__ */ __name((v, m) => exactCard(v, LIGHT2, [m]), "exact");
var stock2 = /* @__PURE__ */ __name((f, m) => !!wh2(f) && warehouseStock(wh2(f)).some((v) => exact2(v.item, m)), "stock");
var hand3 = /* @__PURE__ */ __name((f, m) => f.hand.findIndex((v) => exact2(v, m)), "hand");
var unit2 = /* @__PURE__ */ __name((b) => b.units[0][2][0], "unit");
var enemy2 = /* @__PURE__ */ __name((b) => b.units[1][2][0], "enemy");
var dead = /* @__PURE__ */ __name((v) => !v || v.hp <= 0, "dead");
var placed = /* @__PURE__ */ __name((f, m) => module(f)?.kind === mods[m] && module(f)?.rotation === 0, "placed");
var routed = /* @__PURE__ */ __name((f) => beltAt(f, ...END)?.next.includes(beltAt(f, 10, 10)?.id) && beltAt(f, 10, 10)?.outDirection === 3, "routed");
var detail = /* @__PURE__ */ __name((u, m) => u.detailVisible && exact2(u.detailItem, m), "detail");
var MODULE_STEPS = [
  a3(1, "\u4ECA\u56DE\u306F\u3001\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3092\u5F37\u5316\u3059\u308B\u300C\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u300D\u3092\u5B66\u3073\u307E\u3057\u3087\u3046\u3002"),
  a3(2, "\u540C\u3058\u6027\u80FD\u306E\u8EFD\u88C5\u6B69\u5175\u540C\u58EB\u3067\u6226\u95D8\u3057\u307E\u3059\u3002\u7D50\u679C\u3092\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", ally2, "observe", "tie"),
  a3(3, "\u53CC\u65B9\u304C\u6483\u7834\u3055\u308C\u3001\u76F8\u6253\u3061\u306B\u306A\u308A\u307E\u3057\u305F\u3002\u5DE5\u5834\u3067\u30AB\u30FC\u30C9\u3092\u5F37\u5316\u3057\u3066\u307F\u307E\u3057\u3087\u3046\u3002"),
  a3(4, "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002", ui("#battleButton"), "act", "factory"),
  a3(5, "\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u306F\u5B8C\u6210\u3057\u305F\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u306B\u52B9\u679C\u3092\u4ED8\u4E0E\u3059\u308B\u65BD\u8A2D\u3067\u3059\u3002\u5F37\u5316\u30BF\u30D6\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002", ui('.tab[data-category="boost"]'), "act", "tab"),
  a3(6, "\u5149\u3063\u3066\u3044\u308B\u30D9\u30EB\u30C8\u3092\u30C0\u30D6\u30EB\u30BF\u30C3\u30D7\u3001\u307E\u305F\u306F\u64A4\u53BB\u30DC\u30BF\u30F3\u3067\u64A4\u53BB\u3057\u307E\u3057\u3087\u3046\u3002\u8F09\u3063\u3066\u3044\u305F\u30AB\u30FC\u30C9\u306F\u5931\u308F\u308C\u307E\u3059\u3002", cell(...M2), "act", "remove"),
  a3(7, "\u653B\u6483\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u9078\u629E\u3057\u307E\u3057\u3087\u3046\u3002", ui('#buildingCards [data-kind="moduleAttack"]'), "act", "select"),
  a3(8, "\u7A7A\u3044\u305F\u30DE\u30B9\u306B\u53F3\u5411\u304D\u3067\u8A2D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002", cell(...M2), "act", "build"),
  a3(9, "\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u30BF\u30C3\u30D7\u3057\u3066\u8A73\u7D30\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u901A\u904E\u3057\u305F\u30E6\u30CB\u30C3\u30C8\u3060\u3051\u3092\u5F37\u5316\u3057\u3001\u539F\u6599\u30FB\u88DC\u52A9\u30AB\u30FC\u30C9\u3084\u65E2\u5B58\u306E\u624B\u672D\u306B\u306F\u5F71\u97FF\u3057\u307E\u305B\u3093\u3002", cell(...M2), "observe", "moduleDetail"),
  a3(10, "\u653B\u6483\u5F37\u5316\u6E08\u307F\u306E\u8EFD\u88C5\u6B69\u5175\u3092\u624B\u672D\u306B\u53D7\u3051\u53D6\u308A\u307E\u3057\u3087\u3046\u3002\u6E80\u676F\u306A\u3089\u6226\u95D8\u753B\u9762\u3067\u672A\u5F37\u5316\u30AB\u30FC\u30C9\u3092\u4E2D\u592E\u4EE5\u5916\u306B\u914D\u7F6E\u3057\u3001\u5FC5\u8981\u306A\u3089\u81EA\u58CA\u3057\u3066\u6574\u7406\u3067\u304D\u307E\u3059\u3002", null, "observe", "attackHand"),
  a3(11, "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u307E\u3057\u3087\u3046\u3002", ui("#battleButton"), "act", "battle"),
  a3(12, "\u653B\u6483\u5F37\u5316\u6E08\u307F\u8EFD\u88C5\u6B69\u5175\u306E\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002\u653B\u6483\u529B\u304C8\u304B\u30899\u306B\u5897\u52A0\u3057\u3066\u3044\u307E\u3059\uFF0820%\u5897\u52A0\u3001\u5C0F\u6570\u70B9\u4EE5\u4E0B\u5207\u308A\u6368\u3066\uFF09\u3002", null, "observe", "attackDetail"),
  a3(13, "\u6BD4\u8F03\u306E\u305F\u3081\u6574\u7406\u7528\u306B\u914D\u7F6E\u3057\u305F\u5473\u65B9\u306F\u6F14\u7FD2\u7528\u306B\u64A4\u53CE\u3057\u307E\u3059\u3002\u8A73\u7D30\u3092\u9589\u3058\u3001\u4E2D\u592E\u524D\u885B\u306B\u653B\u6483\u5F37\u5316\u6E08\u307F\u8EFD\u88C5\u6B69\u5175\u3092\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002", null, "act", "deploy"),
  a3(14, "\u540C\u3058\u6575\u3068\u306E\u518D\u6226\u3067\u3059\u3002\u5F37\u5316\u306B\u3088\u3063\u3066\u5473\u65B9\u304C\u751F\u304D\u6B8B\u308B\u3068\u3053\u308D\u3092\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", ally2, "observe", "win"),
  a3(15, "\u52DD\u5229\u3057\u307E\u3057\u305F\uFF01 \u6B8B\u308A\u306E\u5F37\u5316\u306F\u5009\u5EAB\u3067\u78BA\u8A8D\u3057\u307E\u3059\u3002\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u3001\u51FA\u8377\u53E3\u76F4\u524D\u306E\u30D9\u30EB\u30C8\u304B\u3089\u4E0A\u306E\u5009\u5EAB\u307E\u3067\u30D9\u30EB\u30C8\u3092\u4F38\u3070\u3057\u307E\u3057\u3087\u3046\u3002", null, "act", "route"),
  a3(16, "\u5009\u5EAB\u306F\u51FA\u8377\u505C\u6B62\u4E2D\u3067\u3059\u3002\u6BD4\u8F03\u7528\u306E\u672A\u5F37\u5316\u30AB\u30FC\u30C9\u304C\u5165\u3063\u3066\u3044\u307E\u3059\u3002\u653B\u6483\u5F37\u5316\u6E08\u307F\u30AB\u30FC\u30C9\u3082\u4FDD\u7BA1\u3055\u308C\u308B\u3068\u3053\u308D\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", cell(...W), "observe", "attackStock"),
  a3(17, "\u653B\u6483\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u64A4\u53BB\u3057\u3001\u540C\u3058\u5834\u6240\u3078\u53F3\u5411\u304D\u306E\u8010\u4E45\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u8A2D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002", cell(...M2), "act", "hpBuild"),
  a3(18, "\u5009\u5EAB\u306E\u8010\u4E45\u5F37\u5316\u6E08\u307F\u8EFD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002\u6700\u5927HP\u306F70\u304B\u308984\u3078\u5897\u52A0\u3057\u307E\u3059\u3002\u653B\u6483\u529B\u3084\u30EA\u30ED\u30FC\u30C9\u6642\u9593\u306F\u5909\u308F\u308A\u307E\u305B\u3093\u3002", null, "observe", "hpDetail"),
  a3(19, "\u4ECA\u5EA6\u306F\u8010\u4E45\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u64A4\u53BB\u3057\u3001\u53F3\u5411\u304D\u306E\u88C5\u586B\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u306B\u4EA4\u63DB\u3057\u307E\u3057\u3087\u3046\u3002", cell(...M2), "act", "reloadBuild"),
  a3(20, "\u5009\u5EAB\u306E\u88C5\u586B\u5F37\u5316\u6E08\u307F\u8EFD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6\u304C20%\u5897\u52A0\u3057\u3001\u6642\u9593\u306F0.80\u79D2\u304B\u3089\u7D040.67\u79D2\u306B\u306A\u308A\u307E\u3059\u3002\u4E00\u767A\u306E\u5A01\u529B\u306F\u5909\u308F\u308A\u307E\u305B\u3093\u3002", null, "observe", "reloadDetail"),
  a3(21, "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3001\u5009\u5EAB\u3067\u300C\u30AB\u30FC\u30C9\u540D\u3067\u6307\u5B9A\u300D\u2192\u300C\u30AB\u30FC\u30C9\u3092\u9078\u629E\u300D\u2192\u653B\u6483\u5F37\u5316\u6E08\u307F\u306E\u8EFD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002", null, "act", "name"),
  a3(22, "\u3069\u306E\u8EFD\u88C5\u6B69\u5175\u3092\u9078\u3093\u3067\u3082\u3001\u4ED6\u306E\u5F37\u5316\u6E08\u307F\u8EFD\u88C5\u6B69\u5175\u3082\u51FA\u8377\u5BFE\u8C61\u3067\u3059\u3002\u30AB\u30FC\u30C9\u540D\u6307\u5B9A\u3067\u306F\u5F37\u5316\u306E\u6709\u7121\u30FB\u7A2E\u985E\u3092\u533A\u5225\u3057\u307E\u305B\u3093\u3002\u672A\u5F37\u5316\u306E\u8EFD\u88C5\u6B69\u5175\u3082\u51FA\u8377\u5BFE\u8C61\u3067\u3059\u3002", ui(".warehouse-stock-list"), "observe", "nameTargets"),
  a3(23, "\u5F37\u5316\u72B6\u614B\u3092\u5206\u3051\u3066\u4F9B\u7D66\u3057\u305F\u3044\u5834\u5408\u306F\u3001\u642C\u9001\u7D4C\u8DEF\u3084\u4FDD\u7BA1\u3059\u308B\u5009\u5EAB\u3092\u5206\u3051\u307E\u3057\u3087\u3046\u3002"),
  a3(24, "\u540C\u3058\u7A2E\u985E\u306E\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u4F55\u5EA6\u901A\u904E\u3057\u3066\u3082\u5F37\u5316\u306F1\u56DE\u5206\u3060\u3051\u3067\u3059\u3002\u653B\u6483\u5F37\u5316\u30922\u3064\u4E26\u3079\u3066\u3082\u653B\u6483\u529B\u306F40%\u5897\u3048\u307E\u305B\u3093\u3002"),
  a3(25, "\u7570\u306A\u308B\u7A2E\u985E\u306E\u30E2\u30B8\u30E5\u30FC\u30EB\u306A\u3089\u4F75\u7528\u3067\u304D\u307E\u3059\u3002\u6B21\u306E\u6F14\u7FD2\u3067\u8907\u6570\u306E\u5F37\u5316\u3092\u6301\u3064\u30AB\u30FC\u30C9\u3092\u4F5C\u3063\u3066\u307F\u307E\u3057\u3087\u3046\u3002"),
  a3(26, "\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u57FA\u790E\u30AF\u30EA\u30A2\uFF01 \u653B\u6483\u306F\u5A01\u529B\u3001\u8010\u4E45\u306F\u6700\u5927HP\u3001\u88C5\u586B\u306F\u653B\u6483\u983B\u5EA6\u3092\u5F37\u5316\u3057\u307E\u3059\u3002")
];
function prepareModule(f, b) {
  f.zones = [{ kind: "iron", x: 1, y: 10 }, { kind: "chem", x: 2, y: 17 }, { kind: "copper", x: 18, y: 3 }, { kind: "oil", x: 18, y: 18 }];
  f.money = 1e3;
  const ok = /* @__PURE__ */ __name((error) => requireSetup("C-01", error), "ok");
  placeTrainingBuildings(f, "C-01", [["iron", 1, 10, 0], ["infantry", 5, 10, 0, "card_2_infantry"], ["warehouseSmall", ...W, 0]]);
  ok(setWarehouseMode(f, wh2(f).id, "paused"));
  placeTrainingRoutes(f, "C-01", [[[2, 11], [5, 11]], [[7, 11], END]]);
  placeTrainingRoutes(f, "C-01", [[END, W]]);
  warmTrainingFactory(f, 1200, () => warehouseStock(wh2(f)).some((v) => itemName(v.item) === LIGHT2));
  if (!warehouseStock(wh2(f)).some((v) => itemName(v.item) === LIGHT2)) throw Error("C-01: \u672A\u5F37\u5316\u30AB\u30FC\u30C9\u306E\u642C\u5165\u306B\u5931\u6557");
  remove(f, 10, 10);
  f.money = 200;
  if (!deploy(b, 0, { name: LIGHT2, mods: [] }, 2, 0) || !deploy(b, 1, { name: LIGHT2, mods: [] }, 2, 0)) throw Error("C-01: \u8EFD\u88C5\u6B69\u5175\u306E\u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093");
}
__name(prepareModule, "prepareModule");
var createModuleSession = /* @__PURE__ */ __name(() => ({ cleanup: {}, processedAttack: false, tie: false, won: false, secondPrepared: false, failed: false }), "createModuleSession");
function modulePulse(f, b, u, s4) {
  if (exact2(module(f)?.moduleResult, "attack") || exact2(module(f)?.output, "attack") || hand3(f, "attack") >= 0) s4.processedAttack = true;
  clearPausedDebris(f, b, s4.cleanup, { teams: [0, 1] });
}
__name(modulePulse, "modulePulse");
function moduleEnter(st, b, s4) {
  const n = stepNumber(st);
  if (n === 2) {
    b.time = b.ready;
    return false;
  }
  if (n === 13 && !s4.secondPrepared) {
    for (let c = 0; c < 5; c++) for (let r = 0; r < 2; r++) if (c !== 2 || r !== 0) b.units[0][c][r] = null;
    s4.secondPrepared = true;
  }
  if (n === 14) {
    b.time = Math.max(b.time, b.ready);
    return false;
  }
  return true;
}
__name(moduleEnter, "moduleEnter");
function moduleReady(f, check, u, b, s4) {
  switch (check.split(":")[2]) {
    case "tie":
      return s4.tie;
    case "factory":
      return !u.inBattle;
    case "tab":
      return u.category === "boost";
    case "remove":
      return !beltAt(f, ...M2);
    case "select":
      return u.tool === "build" && u.kind === mods.attack;
    case "build":
      return placed(f, "attack");
    case "moduleDetail":
      return !!module(f) && u.facilityId === module(f).id && !u.detailVisible && s4.processedAttack;
    case "attackHand":
      return hand3(f, "attack") >= 0;
    case "battle":
      return u.inBattle;
    case "attackDetail":
      return detail(u, "attack");
    case "deploy":
      return u.inBattle && unit2(b)?.hp > 0 && exact2(unit2(b), "attack") && enemy2(b)?.hp > 0;
    case "win":
      return s4.won;
    case "route":
      return !u.inBattle && routed(f);
    case "attackStock":
      return stock2(f, "attack") && u.facilityId === wh2(f)?.id && !u.detailVisible;
    case "hpBuild":
      return placed(f, "hp");
    case "hpDetail":
      return stock2(f, "hp") && detail(u, "hp");
    case "reloadBuild":
      return placed(f, "reload");
    case "reloadDetail":
      return stock2(f, "reload") && detail(u, "reload");
    case "name":
      return wh2(f)?.warehouseMode === "name" && wh2(f)?.warehouseFilter === LIGHT2;
    case "nameTargets": {
      const w = wh2(f);
      return !!w && u.facilityId === w.id && !u.detailVisible && w.warehouseMode === "name" && w.warehouseFilter === LIGHT2 && warehouseStock(w).some((v) => itemName(v.item) === LIGHT2 && !itemMods(v.item).length) && ["attack", "hp", "reload"].every((m) => stock2(f, m)) && warehouseStock(w).every((v) => warehouseMatches(v.item, w.warehouseMode, w.warehouseFilter));
    }
    default:
      return false;
  }
}
__name(moduleReady, "moduleReady");
function moduleControl(st, f, b, s4) {
  const n = stepNumber(st);
  if (n === 2 && dead(unit2(b)) && dead(enemy2(b))) {
    s4.tie = true;
    return { hold: true };
  }
  if (n === 13 && s4.secondPrepared && !enemy2(b) && !unit2(b)) deploy(b, 1, { name: LIGHT2, mods: [] }, 2, 0);
  if (n === 14) {
    if (dead(enemy2(b)) && !dead(unit2(b))) {
      s4.won = true;
      return { hold: true };
    }
    if (dead(unit2(b))) return { hold: true, failed: true, message: "\u518D\u6226\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u518D\u6226\u524D\u304B\u3089\u3084\u308A\u76F4\u305B\u307E\u3059\u3002" };
  }
  if ([16, 18, 20].includes(n)) {
    const required = n === 16 ? "attack" : n === 18 ? "hp" : "reload";
    const w = wh2(f);
    if (w && !stock2(f, required) && warehouseStock(w).reduce((a8, v) => a8 + v.count, 0) >= FACTORY_ECONOMY.warehouseCapacity[w.kind]) return { hold: true, failed: true, message: "\u5009\u5EAB\u304C\u6E80\u676F\u306B\u306A\u308A\u307E\u3057\u305F\u3002\u5009\u5EAB\u3078\u306E\u5207\u308A\u66FF\u3048\u524D\u304B\u3089\u3084\u308A\u76F4\u305B\u307E\u3059\u3002", retryLabel: "\u5009\u5EAB\u306E\u6F14\u7FD2\u3092\u3084\u308A\u76F4\u3059" };
  }
  return null;
}
__name(moduleControl, "moduleControl");
function moduleCommand(st, type, p, f, b) {
  const n = stepNumber(st), atM = p.x === M2[0] && p.y === M2[1];
  if (type === "REMOVE_AT" && !(atM && (n === 6 && !!beltAt(f, ...M2) || n === 17 && placed(f, "attack") || n === 19 && placed(f, "hp")))) return "\u6F14\u7FD2\u3067\u4F7F\u7528\u3059\u308B\u751F\u7523\u30E9\u30A4\u30F3\u306F\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6307\u5B9A\u3055\u308C\u305F\u4F4D\u7F6E\u3060\u3051\u3092\u64A4\u53BB\u3057\u307E\u3059\u3002";
  if (type === "BUILD_FACILITY") {
    const want = { 8: "attack", 17: "hp", 19: "reload" }[n];
    if (!want || !atM || p.kind !== mods[want] || (p.rotation ?? 0) !== 0) return "\u6307\u5B9A\u4F4D\u7F6E\u306B\u53F3\u5411\u304D\u306E\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
  }
  if (type === "PLACE_BELT" && !(n === 15 && p.x1 === 10 && p.y1 === 11 && p.x2 === 10 && p.y2 === 9)) return "\u4ECA\u56DE\u306F\u6307\u5B9A\u306E\u30D9\u30EB\u30C8\u3060\u3051\u3092\u63A5\u7D9A\u3057\u307E\u3057\u3087\u3046\u3002";
  if (["SELECT_RECIPE", "SET_SHIPPING_GROUPS"].includes(type)) return "\u521D\u671F\u306E\u30EC\u30B7\u30D4\u3068\u51FA\u8377\u533A\u753B\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002";
  if (type === "SET_WAREHOUSE" && !(n === 21 && p.buildingId === wh2(f)?.id && p.mode === "name" && p.filter === LIGHT2)) return "\u5009\u5EAB\u306F\u8AAC\u660E\u306B\u6CBF\u3063\u3066\u8A2D\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002";
  if (type === "DEPLOY_UNIT") {
    const central = p.column === 2 && p.row === 0;
    if (n === 13 && central && exact2(f.hand[p.slot], "attack") && enemy2(b)?.hp > 0 && !unit2(b)) return null;
    if (n === 10 && !central && !exact2(f.hand[p.slot], "attack")) return null;
    return "\u6BD4\u8F03\u6226\u95D8\u3067\u306F\u6307\u5B9A\u3055\u308C\u305F\u30E6\u30CB\u30C3\u30C8\u3060\u3051\u3092\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u624B\u672D\u6574\u7406\u306F\u624B\u980610\u3067\u884C\u3048\u307E\u3059\u3002";
  }
  if (type === "SELF_DESTRUCT" && !(n === 10 && (p.column !== 2 || p.row !== 0))) return "\u6BD4\u8F03\u6226\u95D8\u306E\u30E6\u30CB\u30C3\u30C8\u306F\u81EA\u58CA\u3067\u304D\u307E\u305B\u3093\u3002";
  if (type === "PLAY_CARD") return "\u4ECA\u56DE\u306F\u8EFD\u88C5\u6B69\u5175\u306E\u6BD4\u8F03\u3092\u884C\u3044\u307E\u3059\u3002";
  return null;
}
__name(moduleCommand, "moduleCommand");
var snapshotModule = /* @__PURE__ */ __name((s4) => JSON.parse(JSON.stringify(s4)), "snapshotModule");
var restoreModule = /* @__PURE__ */ __name((s4) => ({ ...snapshotModule(s4), failed: false }), "restoreModule");
function moduleFeedback(f, st, ready) {
  if (!ready && stepNumber(st) === 10 && f.hand.every(Boolean) && hand3(f, "attack") < 0) return "\u624B\u672D\u304C\u6E80\u676F\u3067\u3059\u3002\u6226\u95D8\u753B\u9762\u3067\u672A\u5F37\u5316\u306E\u8EFD\u88C5\u6B69\u5175\u3092\u4E2D\u592E\u524D\u885B\u4EE5\u5916\u3078\u914D\u7F6E\u3057\u3066\u7A7A\u304D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002";
  return "";
}
__name(moduleFeedback, "moduleFeedback");
function moduleGuidance({ step: st, ui: u, factory: f, battle: b, modalVisible }) {
  const n = stepNumber(st), g = guidanceForStep(st);
  const handFocus3 = /* @__PURE__ */ __name(() => handFocus(hand3(f, "attack"), { fallback: true }), "handFocus");
  const closeDetail = /* @__PURE__ */ __name(() => g(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "closeDetail");
  const closeModal2 = /* @__PURE__ */ __name(() => g(ui(".modal-heading button"), "\u65BD\u8A2D\u306E\u8A73\u7D30\u753B\u9762\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "closeModal");
  const build = /* @__PURE__ */ __name((m) => {
    if (u.detailVisible) return closeDetail();
    if (u.inBattle) return g(ui("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (module(f) && !placed(f, m)) {
      if (modalVisible && u.removalOpen) return g(ui(".modal-actions .danger"), "\u64A4\u53BB\u3092\u78BA\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002");
      if (modalVisible && u.facilityId === module(f).id) return g(ui(".facility-footer .danger"), "\u73FE\u5728\u306E\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u64A4\u53BB\u3057\u307E\u3057\u3087\u3046\u3002");
      if (modalVisible) return closeModal2();
      if (u.tool === "belt") return g(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u3057\u307E\u3057\u3087\u3046\u3002");
      if (u.tool === "build") return g(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u30DC\u30BF\u30F3\u30922\u56DE\u62BC\u3057\u3066\u901A\u5E38\u30E2\u30FC\u30C9\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
      return g(cell(...M2), "\u73FE\u5728\u306E\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u30BF\u30C3\u30D7\u3057\u3001\u64A4\u53BB\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    if (placed(f, m)) return g(cell(...M2));
    if (modalVisible) return closeModal2();
    if (u.tool !== "build" || u.kind !== mods[m]) return g(ui(`#buildingCards [data-kind="${mods[m]}"]`), `${{ attack: "\u653B\u6483", hp: "\u8010\u4E45", reload: "\u88C5\u586B" }[m]}\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u9078\u629E\u3057\u307E\u3057\u3087\u3046\u3002`);
    if (u.pending?.x === M2[0] && u.pending?.y === M2[1]) return g(ui(u.rotation === 0 ? '#floatingActions [aria-label="\u5EFA\u7BC9\u78BA\u5B9A"]' : '#floatingActions [aria-label="90\u5EA6\u56DE\u8EE2"]'), "\u53F3\u5411\u304D\u3092\u78BA\u8A8D\u3057\u3066\u5EFA\u7BC9\u3057\u307E\u3057\u3087\u3046\u3002");
    return g(cell(...M2), "\u6307\u5B9A\u30DE\u30B9\u3078\u53F3\u5411\u304D\u306B\u8A2D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
  }, "build");
  const warehouseDetail = /* @__PURE__ */ __name((m) => {
    if (u.detailVisible) return detail(u, m) ? g(ui(`#cardDetailPanel .card-detail-stat[data-stat="${m}"]`)) : closeDetail();
    if (u.inBattle) return g(ui("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (modalVisible && u.facilityId !== wh2(f)?.id) return closeModal2();
    if (u.facilityId !== wh2(f)?.id) return g(cell(...W), "\u5009\u5EAB\u3092\u30BF\u30C3\u30D7\u3057\u3066\u5728\u5EAB\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002");
    return g(stock2(f, m) ? ui(`.warehouse-stock-item[data-warehouse-mods="${m}"]`) : ui(".warehouse-stock-list"), stock2(f, m) ? st.text : "\u5BFE\u8C61\u306E\u5F37\u5316\u30AB\u30FC\u30C9\u304C\u5009\u5EAB\u306B\u5C4A\u304F\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
  }, "warehouseDetail");
  if (n === 14 && b.units[0][2][0]?.hp > 0 && dead(enemy2(b))) return g(ally2, `\u52DD\u5229\u3057\u307E\u3057\u305F\uFF01 \u653B\u6483\u5F37\u5316\u6E08\u307F\u306E\u8EFD\u88C5\u6B69\u5175\u304CHP${b.units[0][2][0].hp}\u3092\u6B8B\u3057\u3066\u751F\u304D\u6B8B\u308A\u307E\u3057\u305F\u3002`);
  if (n === 6 && modalVisible) return u.removalOpen ? g(ui(".modal-actions .danger"), "\u64A4\u53BB\u3092\u78BA\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002") : closeModal2();
  if (n === 8) return build("attack");
  if (n === 9) {
    if (u.detailVisible) return closeDetail();
    if (u.facilityId === module(f)?.id) return g(ui(".facility-right .materials"));
    if (modalVisible) return closeModal2();
    if (u.tool === "belt") return g(ui("#belts"), "\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u3057\u307E\u3057\u3087\u3046\u3002");
    return g(cell(...M2));
  }
  if (n === 10) {
    if (u.detailVisible) return closeDetail();
    if (modalVisible) return closeModal2();
    if (hand3(f, "attack") >= 0) return g(u.inBattle ? handFocus3() : cell(11, 11, 2, 2), "\u653B\u6483\u5F37\u5316\u6E08\u307F\u30AB\u30FC\u30C9\u304C\u624B\u672D\u306B\u5C4A\u304D\u307E\u3057\u305F\u3002");
    if (f.hand.every(Boolean)) return g(u.inBattle ? ui("#combatHand") : ui("#battleButton"), "\u624B\u672D\u304C\u6E80\u676F\u3067\u3059\u3002\u6226\u95D8\u753B\u9762\u3067\u672A\u5F37\u5316\u30AB\u30FC\u30C9\u3092\u4E2D\u592E\u524D\u885B\u4EE5\u5916\u306B\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
    return g(u.inBattle ? ui("#combatHand") : cell(11, 11, 2, 2));
  }
  if (n === 12) {
    if (!u.inBattle) return g(ui("#battleButton"));
    return u.detailVisible ? detail(u, "attack") ? g(ui('#cardDetailPanel .card-detail-stat[data-stat="attack"]')) : closeDetail() : g(handFocus3());
  }
  if (n === 13) {
    if (u.detailVisible) return closeDetail();
    if (!u.inBattle) return g(ui("#battleButton"));
    if (!enemy2(b)) return g(ally2, "\u6B8B\u9AB8\u304C\u64A4\u53BB\u3055\u308C\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
    return g(ally2, "\u653B\u6483\u5F37\u5316\u6E08\u307F\u306E\u8EFD\u88C5\u6B69\u5175\u3092\u4E2D\u592E\u524D\u885B\u306B\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  if (n === 15) {
    if (u.detailVisible) return closeDetail();
    if (modalVisible) return closeModal2();
    if (u.inBattle) return g(ui("#battleButton"), "\u52DD\u5229\u3057\u307E\u3057\u305F\uFF01 \u6B8B\u308A\u306E\u5F37\u5316\u306F\u5009\u5EAB\u3067\u78BA\u8A8D\u3057\u307E\u3059\u3002\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (u.tool !== "belt") return g(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    return g(u.beltStart?.x === 10 && u.beltStart?.y === 11 ? cell(...W) : cell(...END), "\u51FA\u8377\u53E3\u76F4\u524D\u306E\u30D9\u30EB\u30C8(10,11)\u304B\u3089\u5009\u5EAB(10,9)\u3078\u63A5\u7D9A\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  if (n === 16) {
    if (u.detailVisible) return closeDetail();
    if (modalVisible && u.facilityId !== wh2(f)?.id) return closeModal2();
    if (u.tool === "belt") return g(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u3057\u307E\u3057\u3087\u3046\u3002");
    if (u.facilityId === wh2(f)?.id) return g(ui(".warehouse-stock-list"));
    return g(cell(...W), "\u5009\u5EAB\u3092\u958B\u304D\u3001\u653B\u6483\u5F37\u5316\u6E08\u307F\u30AB\u30FC\u30C9\u304C\u5C4A\u304F\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
  }
  if (n === 17) return build("hp");
  if (n === 18) return warehouseDetail("hp");
  if (n === 19) return build("reload");
  if (n === 20) return warehouseDetail("reload");
  if (n === 21) {
    if (u.detailVisible) return closeDetail();
    if (u.facilityId !== wh2(f)?.id) return g(cell(...W), "\u5009\u5EAB\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002");
    if (!u.warehouseNameDraft) return g(ui(u.warehouseOptionsOpen ? '.warehouse-mode-select [data-value="name"]' : ".warehouse-mode-select"), "\u30AB\u30FC\u30C9\u540D\u3067\u6307\u5B9A\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    if (!u.warehouseSelecting) return g(ui(".warehouse-name-pick"), "\u30AB\u30FC\u30C9\u3092\u9078\u629E\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    return g(ui('.warehouse-stock-item[data-warehouse-mods="attack"]'), "\u653B\u6483\u5F37\u5316\u6E08\u307F\u306E\u8EFD\u88C5\u6B69\u5175\u3092\u9078\u629E\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  if (n === 22) {
    if (u.detailVisible) return closeDetail();
    if (modalVisible && u.facilityId !== wh2(f)?.id) return closeModal2();
    if (u.facilityId !== wh2(f)?.id) return g(cell(...W), "\u5009\u5EAB\u3092\u958B\u304F\u3068\u5168\u3066\u306E\u8EFD\u88C5\u6B69\u5175\u304C\u51FA\u8377\u5BFE\u8C61\u3067\u3042\u308B\u3053\u3068\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3059\u3002");
  }
  return g(st.focus);
}
__name(moduleGuidance, "moduleGuidance");

// src/advanced-supply-common-plan.js
var SUPPLY_ZONES = Object.freeze([
  { kind: "iron", x: 2, y: 4 },
  { kind: "chem", x: 2, y: 17 },
  { kind: "copper", x: 18, y: 3 },
  { kind: "oil", x: 18, y: 18 }
]);
var SUPPLY_BUILDINGS = [["iron", 2, 4], ["chem", 2, 17], ["infantry", 6, 4, "card_2_infantry"], ["smelter", 4, 12, "armor"], ["smelter", 4, 13, "gunpowder"], ["infantry", 6, 12, "card_3_infantry"], ["smelter", 5, 18, "medicine"], ["support", 7, 18, "card_7_support"]];
var SUPPLY_UPSTREAM_ROUTES = [[[3, 4], [6, 4]], [[3, 5], [3, 12]], [[3, 12], [4, 12]], [[4, 12], [6, 12]], [[3, 17], [3, 13]], [[3, 13], [4, 13]], [[4, 13], [6, 13]], [[3, 18], [5, 18]], [[5, 18], [7, 18]]];

// src/advanced-supply-plan.js
var INITIAL_BUILDINGS = [...SUPPLY_BUILDINGS, ["support", 6, 1, "card_1_support"]];
var INITIAL_ROUTES = [...SUPPLY_UPSTREAM_ROUTES, [[3, 4], [3, 2]], [[3, 2], [6, 2]], [[8, 5], [9, 5]], [[8, 13], [9, 13]], [[9, 19], [10, 19]], [[8, 2], [9, 2]]];
var upstreamCells = new Set(INITIAL_ROUTES.slice(0, 11).flatMap(([p, q]) => {
  const dx = Math.sign(q[0] - p[0]), dy = Math.sign(q[1] - p[1]);
  return Array.from({ length: Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) + 1 }, (_, i) => `${p[0] + i * dx},${p[1] + i * dy}`);
}));
var isFixedUpstream = /* @__PURE__ */ __name((x, y) => upstreamCells.has(`${x},${y}`), "isFixedUpstream");
var PLAN_WAREHOUSE = { kind: "warehouseSmall", x: 10, y: 9, rotation: 0 };
var PLAN_ROUTES2 = [[[9, 5], [10, 5]], [[10, 5], [10, 9]], [[9, 13], [10, 13]], [[10, 13], [10, 9]], [[10, 9], [11, 9]], [[11, 9], [11, 10]], [[10, 19], [11, 19]], [[11, 19], [11, 13]], [[9, 2], [15, 2]], [[15, 2], [15, 12]], [[15, 12], [13, 12]]];
function prepareSupply(f, b) {
  f.zones = SUPPLY_ZONES.map((z) => ({ ...z }));
  f.money = 1e3;
  placeTrainingBuildings(f, "B-03", INITIAL_BUILDINGS.map(([kind, x, y, recipe2]) => [kind, x, y, 0, recipe2]));
  placeTrainingRoutes(f, "B-03", INITIAL_ROUTES);
  warmTrainingFactory(f, 1600);
  f.money = 250;
  if (!deploy(b, 0, { name: "\u91CD\u88C5\u6B69\u5175", mods: [] }, 2, 0)) throw Error("B-03: \u6226\u95D8\u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093");
}
__name(prepareSupply, "prepareSupply");

// src/advanced-supply-layout.js
var SLOT_MAP = [[0, 1], [2, 3], [6, 7], [4, 5]];
var LIGHT3 = "\u8EFD\u88C5\u6B69\u5175";
var HEAVY3 = "\u91CD\u88C5\u6B69\u5175";
var AID = "\u5FDC\u6025\u51E6\u7F6E";
var MAT = "\u8CC7\u6750\u8ABF\u9054";
var slots = /* @__PURE__ */ __name((g) => g.flatMap((c) => SLOT_MAP[c]), "slots");
var stock3 = /* @__PURE__ */ __name((w, name) => warehouseStock(w).some((v) => v.item.name === name && v.count > 0), "stock");
var only = /* @__PURE__ */ __name((set, key4) => set.size === 1 && set.has(key4), "only");
function source(f, name) {
  return f.buildings.find((b) => recipes[b.kind]?.some((r) => r.id === b.recipe && r.name === name));
}
__name(source, "source");
function traceWarehouses(f, start) {
  let end = start;
  const chain = [], visited = /* @__PURE__ */ new Set();
  while (end.size === 1 && [...end][0].startsWith("b:")) {
    const id = Number([...end][0].slice(2)), z = f.buildings.find((b) => b.id === id);
    if (!warehouse(z)) break;
    if (visited.has(id)) {
      end = /* @__PURE__ */ new Set(["cycle"]);
      break;
    }
    visited.add(id);
    chain.push(z);
    end = destinations(f, z);
  }
  return { chain, end };
}
__name(traceWarehouses, "traceWarehouses");
var allows = /* @__PURE__ */ __name((w, name) => warehouseMatches({ name, mods: [] }, w.warehouseMode, w.warehouseFilter), "allows");
function supplyLayout(f) {
  const g = f.shippingGroups.find((g2) => g2.length === 2), singles = f.shippingGroups.filter((g2) => g2.length === 1);
  const partition = !!g && singles.length === 2 && f.shippingGroups.length === 3;
  const l = source(f, LIGHT3), h = source(f, HEAVY3), a8 = source(f, AID), m = source(f, MAT);
  const trace = /* @__PURE__ */ __name((b) => traceWarehouses(f, b ? destinations(f, b) : /* @__PURE__ */ new Set()), "trace");
  const lt = trace(l), ht = trace(h), at5 = trace(a8), mt = trace(m);
  const shared = lt.chain.filter((w2) => ht.chain.includes(w2));
  const candidates = shared.filter((w2) => lt.chain.every((z) => z === w2 || allows(z, LIGHT3)) && ht.chain.every((z) => z === w2 || allows(z, HEAVY3)));
  const w = candidates.find((z) => z.warehouseMode === "name") || candidates.find((z) => stock3(z, LIGHT3) && stock3(z, HEAVY3)) || candidates[0];
  const unit3 = partition && !!w && only(lt.end, "g:" + groupKey(g)) && only(ht.end, "g:" + groupKey(g));
  const ag = partition && at5.chain.every((z) => allows(z, AID)) && singles.find((g2) => only(at5.end, "g:" + groupKey(g2)));
  const mg = partition && mt.chain.every((z) => allows(z, MAT)) && singles.find((g2) => only(mt.end, "g:" + groupKey(g2)));
  const cardSources = /* @__PURE__ */ new Set([l, h, a8, m]);
  const supplyWarehouses = new Set([...lt.chain, ...ht.chain, ...at5.chain, ...mt.chain].map((z) => "b:" + z.id));
  const rawBypass = f.buildings.filter((z) => !warehouse(z) && !cardSources.has(z)).some((z) => {
    const d = destinations(f, z);
    return [...d].some((k) => k.startsWith("g:") || supplyWarehouses.has(k) || [...traceWarehouses(f, /* @__PURE__ */ new Set([k])).end].some((v) => v.startsWith("g:")));
  });
  const valid2 = !!(partition && w && unit3 && ag && mg && groupKey(ag) !== groupKey(mg) && !rawBypass);
  return { partition, w, unit: unit3, ag, mg, valid: valid2, g, rawBypass, unitWarehouses: [.../* @__PURE__ */ new Set([...lt.chain, ...ht.chain])], supportWarehouses: [.../* @__PURE__ */ new Set([...at5.chain, ...mt.chain])], lightSource: l, heavySource: h, aidSource: a8, materialSource: m };
}
__name(supplyLayout, "supplyLayout");
var receivedUnit = /* @__PURE__ */ __name((s4, w, name) => !!w && (stock3(w, name) || !!s4?.received?.[w.id]?.[name]), "receivedUnit");
var safeBuildMode = /* @__PURE__ */ __name((w) => !!w && (w.warehouseMode === "paused" || w.warehouseMode === "name" && w.warehouseFilter === LIGHT3), "safeBuildMode");

// src/advanced-supply-guidance.js
var LIGHT4 = "\u8EFD\u88C5\u6B69\u5175";
var HEAVY4 = "\u91CD\u88C5\u6B69\u5175";
var AID2 = "\u5FDC\u6025\u51E6\u7F6E";
var MAT2 = "\u8CC7\u6750\u8ABF\u9054";
var hand4 = /* @__PURE__ */ __name((i) => handFocus(i, { fallback: true }), "hand");
var front = /* @__PURE__ */ __name((c) => ({ type: "battle", team: 0, col: c, row: 0 }), "front");
var focusBuilding = /* @__PURE__ */ __name((b) => {
  const [w, h] = footprint(b.kind, b.rotation);
  return cell(b.x, b.y, w, h);
}, "focusBuilding");
var modalClose = /* @__PURE__ */ __name(() => guidance(ui("#modalPanel .modal-heading button"), "\u65BD\u8A2D\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "modalClose");
var detailClose = /* @__PURE__ */ __name(() => guidance(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002"), "detailClose");
var changeScreen = /* @__PURE__ */ __name((u, modalVisible, text) => u.detailVisible ? detailClose() : modalVisible ? modalClose() : guidance(ui("#battleButton"), text), "changeScreen");
var inspectMode = /* @__PURE__ */ __name((u) => u.tool === "belt" ? guidance(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u3092\u7D42\u4E86\u3057\u307E\u3057\u3087\u3046\u3002") : u.tool === "build" && u.pending ? guidance(ui("#floatingActions button:last-child"), "\u4EEE\u914D\u7F6E\u3092\u89E3\u9664\u3057\u307E\u3057\u3087\u3046\u3002") : u.tool === "build" ? guidance(ui("#belts"), "\u30D9\u30EB\u30C8\u30DC\u30BF\u30F3\u3092\u62BC\u3057\u3001\u3082\u3046\u4E00\u5EA6\u62BC\u3057\u3066\u901A\u5E38\u30E2\u30FC\u30C9\u306B\u623B\u308A\u307E\u3057\u3087\u3046\u3002") : null, "inspectMode");
var groupFocus = /* @__PURE__ */ __name((group2) => ({ type: "cells", coords: group2.map((c) => [11 + c % 2, 11 + Math.floor(c / 2)]) }), "groupFocus");
var matches = /* @__PURE__ */ __name((w, name) => w?.warehouseMode === "name" && w.warehouseFilter === name, "matches");
function splitGuide(u, modalVisible) {
  if (u.shippingOpen) {
    const edges2 = u.shippingEdges || [];
    const on = edges2.map((v, i) => v ? i : -1).filter((i) => i >= 0);
    if (on.length === 1) return guidance(ui(".shipping-modal .modal-actions .primary"), "4\u67A0\u30FB2\u67A0\u30FB2\u67A0\u306B\u5206\u304B\u308C\u307E\u3057\u305F\u3002\u8A2D\u5B9A\u3092\u78BA\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002");
    const edge2 = on.length > 1 ? on[1] : 0;
    return guidance(ui(`.boundary[data-shipping-edge="${edge2}"]`), on.length > 1 ? "\u3053\u306E\u63A5\u7D9A\u3092\u89E3\u9664\u3057\u307E\u3057\u3087\u3046\u3002" : "\u96A3\u63A5\u3059\u308B2\u30DE\u30B9\u3092\u3064\u306A\u304E\u307E\u3057\u3087\u3046\u3002");
  }
  return modalVisible ? modalClose() : inspectMode(u) || guidance(cell(11, 11, 2, 2), "\u51FA\u8377\u53E3\u3092\u958B\u304D\u30014\u67A0\u30FB2\u67A0\u30FB2\u67A0\u306B\u5206\u5272\u3057\u307E\u3057\u3087\u3046\u3002");
}
__name(splitGuide, "splitGuide");
var segmentExists2 = /* @__PURE__ */ __name((f, [p, q]) => referenceRouteConnected(f, p, q), "segmentExists");
function routeGuide(f, u, routes) {
  const route = routes.find((v) => !segmentExists2(f, v));
  if (!route) return null;
  if (u.tool !== "belt") return guidance(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002");
  const [p, q] = route;
  if (u.beltStart && (u.beltStart.x !== p[0] || u.beltStart.y !== p[1])) return guidance(ui("#belts"), "\u5225\u306E\u59CB\u70B9\u3092\u9078\u3093\u3067\u3044\u307E\u3059\u3002\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u3057\u3066\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
  return u.beltStart ? guidance(cell(...q), "\u5149\u3063\u3066\u3044\u308B\u7D42\u70B9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u63A5\u7D9A\u3057\u307E\u3057\u3087\u3046\u3002") : guidance(cell(...p), "\u5149\u3063\u3066\u3044\u308B\u59CB\u70B9\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002");
}
__name(routeGuide, "routeGuide");
function buildGuide(f, b, u, q, selected2, modalVisible, s4) {
  if (u.inBattle) return changeScreen(u, modalVisible, "\u5DE5\u696D\u753B\u9762\u306B\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
  if (u.detailVisible) return detailClose();
  if (!q.partition || selected2 === "\u51FA\u8377\u533A\u753B\u306E\u5206\u5272") return q.partition ? guidance(null, "\u533A\u753B\u5206\u5272\u306F\u5B8C\u4E86\u3067\u3059\u3002\u6B21\u306E\u76EE\u6A19\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002") : splitGuide(u, modalVisible);
  const available = f.buildings.filter((z) => warehouse(z) && !q.supportWarehouses.includes(z));
  const w = q.w || q.unitWarehouses.find((z) => available.includes(z)) || available.find((z) => z.x === PLAN_WAREHOUSE.x && z.y === PLAN_WAREHOUSE.y) || available.find((z) => z.id === u.facilityId) || available[0], reference = !w || w.x === 10 && w.y === 9 && w.kind === "warehouseSmall" && w.rotation === 0;
  const unitTop = groupKey(q.g) === "0,1";
  if (selected2 === "\u30E6\u30CB\u30C3\u30C8\u306E\u96C6\u7A4D" || selected2 === "\u30E6\u30CB\u30C3\u30C8\u306E\u51FA\u8377" || !selected2) {
    if (!w) {
      if (modalVisible) return modalClose();
      if (u.tool !== "build" || u.kind !== PLAN_WAREHOUSE.kind) return guidance(ui('#buildingCards [data-kind="warehouseSmall"]'), "\u4FDD\u7BA1\u30BF\u30D6\u304B\u3089\u5C0F\u578B\u5009\u5EAB\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002\u81EA\u7531\u306A\u4F4D\u7F6E\u3084\u5927\u578B\u5009\u5EAB\u3067\u3082\u69CB\u3044\u307E\u305B\u3093\u3002");
      if (u.pending?.x !== 10 || u.pending?.y !== 9) return guidance(cell(10, 9), "\u63A8\u5968\u4F4D\u7F6E\u306B\u4EEE\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
      if (u.rotation !== 0) return guidance(ui("#floatingActions button:nth-child(2)"), "\u642C\u51FA\u53E3\u3092\u53F3\u5411\u304D\u306B\u3057\u307E\u3057\u3087\u3046\u3002");
      return guidance(ui("#floatingActions button:first-child"), "\u2713\u3067\u5EFA\u7BC9\u3092\u78BA\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    if (!safeBuildMode(w)) {
      if (u.facilityId !== w.id) return modalVisible ? modalClose() : inspectMode(u) || guidance(focusBuilding(w), "\u5009\u5EAB\u3092\u958B\u304D\u3001\u642C\u9001\u7D4C\u8DEF\u306E\u63A5\u7D9A\u524D\u306B\u51FA\u8377\u505C\u6B62\u306B\u3057\u307E\u3057\u3087\u3046\u3002");
      return guidance(ui(globalThis.document?.querySelector?.(".warehouse-mode-select .game-picker-options:not([hidden])") ? '.warehouse-mode-select [data-value="paused"]' : ".warehouse-mode-select"), "\u51FA\u8377\u65B9\u5F0F\u3092\u300C\u51FA\u8377\u505C\u6B62\u300D\u306B\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    if (modalVisible) return modalClose();
    if (!q.w || selected2 === "\u30E6\u30CB\u30C3\u30C8\u306E\u96C6\u7A4D" && (!receivedUnit(s4, w, LIGHT4) || !receivedUnit(s4, w, HEAVY4))) {
      const guide = reference ? routeGuide(f, u, PLAN_ROUTES2.slice(0, 4)) : null;
      if (guide) return guide;
      return guidance(focusBuilding(w), "\u8EFD\u88C5\u6B69\u5175\u3068\u91CD\u88C5\u6B69\u5175\u306E\u642C\u51FA\u53E3\u304B\u3089\u3001\u540C\u3058\u5009\u5EAB\u306E\u5165\u529B\u9762\u306B\u63A5\u7D9A\u3057\u307E\u3057\u3087\u3046\u3002\u4E21\u65B9\u306E\u30AB\u30FC\u30C9\u304C\u5B9F\u969B\u306B\u642C\u5165\u3055\u308C\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
    }
    if (selected2 === "\u30E6\u30CB\u30C3\u30C8\u306E\u96C6\u7A4D") return guidance(null, "\u96C6\u7A4D\u306F\u9054\u6210\u6E08\u307F\u3067\u3059\u3002\u6B21\u306E\u76EE\u6A19\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002");
    if (q.unit) return guidance(null, q.rawBypass ? "\u539F\u6599\u304C\u30AB\u30FC\u30C9\u7528\u5009\u5EAB\u3084\u533A\u753B\u3078\u6D41\u308C\u306A\u3044\u3088\u3046\u306B\u63A5\u7D9A\u3092\u76F4\u3057\u307E\u3057\u3087\u3046\u3002" : selected2 + "\u306F\u9054\u6210\u6E08\u307F\u3067\u3059\u3002\u6B21\u306E\u76EE\u6A19\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002");
    return reference && unitTop ? routeGuide(f, u, PLAN_ROUTES2.slice(4, 6)) || guidance(focusBuilding(w), "\u5009\u5EAB\u304B\u30894\u67A0\u306E\u533A\u753B\u3078\u306E\u63A5\u7D9A\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002") : guidance(groupFocus(q.g), "\u5009\u5EAB\u306E\u642C\u51FA\u53E3\u3092\u5149\u3063\u3066\u3044\u308B4\u67A0\u306E\u533A\u753B\u3078\u63A5\u7D9A\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  if (selected2 === "\u5FDC\u6025\u51E6\u7F6E\u306E\u51FA\u8377" || selected2 === "\u8CC7\u6750\u8ABF\u9054\u306E\u51FA\u8377") {
    if (modalVisible) return modalClose();
    const aid = selected2 === "\u5FDC\u6025\u51E6\u7F6E\u306E\u51FA\u8377";
    const done = aid ? q.ag : q.mg && (!q.ag || groupKey(q.mg) !== groupKey(q.ag));
    if (done) return guidance(null, selected2 + "\u306F\u9054\u6210\u6E08\u307F\u3067\u3059\u3002\u6B21\u306E\u76EE\u6A19\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002");
    const other = aid ? q.mg : q.ag;
    const referenceTarget = aid ? "2" : "3";
    const choices = f.shippingGroups.filter((a8) => a8.length === 1 && (!other || groupKey(a8) !== groupKey(other)));
    const target3 = choices.find((a8) => groupKey(a8) === referenceTarget) || choices[0];
    if (!aid && q.mg && other && groupKey(q.mg) === groupKey(other)) return guidance(groupFocus(other), "\u5FDC\u6025\u51E6\u7F6E\u3068\u8CC7\u6750\u8ABF\u9054\u304C\u540C\u3058\u533A\u753B\u306B\u5C4A\u3044\u3066\u3044\u307E\u3059\u3002\u8CC7\u6750\u8ABF\u9054\u306E\u8AA4\u3063\u305F\u63A5\u7D9A\u3092\u64A4\u53BB\u3057\u3001\u5225\u306E2\u67A0\u3078\u3064\u306A\u304E\u307E\u3057\u3087\u3046\u3002");
    if (unitTop && target3 && groupKey(target3) === referenceTarget) {
      const route = routeGuide(f, u, aid ? PLAN_ROUTES2.slice(6, 8) : PLAN_ROUTES2.slice(8));
      if (route) return route;
    }
    return guidance(target3 ? groupFocus(target3) : cell(11, 11, 2, 2), `${aid ? AID2 : MAT2}\u306E\u642C\u51FA\u53E3\u3092\u3001\u5225\u306E\u72EC\u7ACB\u3057\u305F2\u67A0\u306E\u533A\u753B\u306B\u63A5\u7D9A\u3057\u307E\u3057\u3087\u3046\u3002`);
  }
  return guidance(null, "\u5404\u76EE\u6A19\u306E\u63A5\u7D9A\u5148\u3068\u5728\u5EAB\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002");
}
__name(buildGuide, "buildGuide");
function modeGuide(f, u, q, name, modalVisible) {
  if (matches(q.w, name)) return q.valid ? guidance(null, `${name}\u306E\u6307\u5B9A\u304C\u3067\u304D\u307E\u3057\u305F\u3002\u78BA\u8A8D\u3057\u3066\u9032\u307F\u307E\u3057\u3087\u3046\u3002`) : guidance(null, "\u5009\u5EAB\u306E\u6307\u5B9A\u306F\u5B8C\u4E86\u3057\u3066\u3044\u307E\u3059\u3002\u4F9B\u7D66\u30B7\u30B9\u30C6\u30E0\u306E\u533A\u753B\u30FB\u642C\u9001\u7D4C\u8DEF\u30FB\u9014\u4E2D\u306E\u5009\u5EAB\u306E\u8A2D\u5B9A\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002");
  if (u.inBattle) return changeScreen(u, modalVisible, "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
  if (u.detailVisible) return detailClose();
  if (!q.w) return guidance(null, "\u5171\u901A\u306E\u5009\u5EAB\u3068\u642C\u9001\u7D4C\u8DEF\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002");
  if (u.facilityId !== q.w.id) return modalVisible ? modalClose() : inspectMode(u) || guidance(focusBuilding(q.w), "\u5009\u5EAB\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002");
  if (!u.warehouseNameDraft && q.w.warehouseMode !== "name") return guidance(ui(globalThis.document?.querySelector?.(".warehouse-mode-select .game-picker-options:not([hidden])") ? '.warehouse-mode-select [data-value="name"]' : ".warehouse-mode-select"), "\u30AB\u30FC\u30C9\u540D\u3067\u6307\u5B9A\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002");
  if (!stock3(q.w, name)) return guidance(ui(".warehouse-stock-list"), `${name}\u304C\u5009\u5EAB\u306B\u642C\u5165\u3055\u308C\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002`);
  if (!u.warehouseSelecting) return guidance(ui(".warehouse-name-pick"), "\u300C\u30AB\u30FC\u30C9\u3092\u9078\u629E\u300D\u3092\u62BC\u3057\u307E\u3057\u3087\u3046\u3002");
  return guidance(ui(`.warehouse-stock-item[data-warehouse-name="${name}"] .fcg-card`), `\u5DE6\u5074\u306E${name}\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002`);
}
__name(modeGuide, "modeGuide");
function cleanupGuide(f, b, u, modalVisible, index) {
  if (!u.inBattle) return changeScreen(u, modalVisible, "\u6226\u95D8\u753B\u9762\u3067\u624B\u672D\u3092\u6574\u7406\u3057\u307E\u3057\u3087\u3046\u3002");
  if (u.detailVisible) return detailClose();
  if (index < 0) return guidance(null, "\u6B63\u3057\u3044\u30AB\u30FC\u30C9\u304C\u4F9B\u7D66\u3055\u308C\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
  const name = itemName(f.hand[index]);
  if (u.supportPending) {
    const ally4 = b.units[0].flat().find((v) => v?.hp > 0);
    return ally4 ? guidance({ type: "battle", team: 0, col: ally4.column, row: ally4.row }, "\u5473\u65B9\u3092\u9078\u3093\u3067\u5FDC\u6025\u51E6\u7F6E\u3092\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002") : guidance(null, "\u5BFE\u8C61\u9078\u629E\u3092\u89E3\u9664\u3057\u3001\u5148\u306B\u6B69\u5175\u3092\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  if (name === AID2) return guidance(hand4(index), "\u5FDC\u6025\u51E6\u7F6E\u3092\u5473\u65B9\u306B\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002");
  if (name === MAT2) return guidance(hand4(index), "\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002");
  const empty = b.units[0].findIndex((col) => !col[1]);
  if (empty >= 0) return guidance(hand4(index), `\u4E0D\u8981\u306A${name}\u3092${empty + 1}\u5217\u76EE\u306E\u5F8C\u885B\u3078\u914D\u7F6E\u3057\u3001\u624B\u672D\u3092\u7A7A\u3051\u307E\u3057\u3087\u3046\u3002\u30D9\u30EB\u30C8\u306B\u6B8B\u3063\u305F\u65E7\u30AB\u30FC\u30C9\u3082\u9806\u6B21\u6574\u7406\u3057\u3066\u304F\u3060\u3055\u3044\u3002`);
  const old = b.units[0].findIndex((col) => col[1]?.hp > 0);
  if (old >= 0) return guidance({ type: "battle", team: 0, col: old, row: 1 }, "\u5F8C\u885B\u304C\u6E80\u54E1\u3067\u3059\u3002\u4E0D\u8981\u306A\u5F8C\u885B\u306E\u8A73\u7D30\u304B\u3089\u81EA\u58CA\u3057\u3001\u6B8B\u9AB8\u306E\u64A4\u53BB\uFF0810\u79D2\uFF09\u3092\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
  return guidance(null, "\u6B8B\u9AB8\u306E\u64A4\u53BB\uFF0810\u79D2\uFF09\u3092\u5F85\u3063\u3066\u304B\u3089\u3001\u7A7A\u3044\u305F\u5F8C\u885B\u3078\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
}
__name(cleanupGuide, "cleanupGuide");
function supplyGuidance({ step: st, ui: u, factory: f, battle: b, level, session: s4, selectedGoal, modalVisible }) {
  const k = st.check?.split(":")[2];
  if (!level && ["supplyBuild", "lightMode", "heavyMode", "full", "lightDeploy", "lightSupports", "heavyDeploy", "heavySupply", "supports", "refill"].includes(k)) return guidance(null, st.text);
  const q = supplyLayout(f);
  if (k === "supplyBuild") return buildGuide(f, b, u, q, selectedGoal, modalVisible, s4);
  if (k === "lightMode" || k === "heavyMode") return modeGuide(f, u, q, k === "lightMode" ? LIGHT4 : HEAVY4, modalVisible);
  if (k === "battle" && !u.inBattle) return changeScreen(u, modalVisible, "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u307E\u3057\u3087\u3046\u3002");
  if (k === "full" || k === "supports" || k === "lightSupports") {
    if (!q.valid) return guidance(null, "\u533A\u753B\u3068\u5009\u5EAB\u306E\u63A5\u7D9A\u30FB\u8A2D\u5B9A\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002");
    const mode = k === "supports" ? HEAVY4 : LIGHT4;
    if (!matches(q.w, mode)) return modeGuide(f, u, q, mode, modalVisible);
    const groups = k === "full" ? [[q.g, LIGHT4], [q.ag, AID2], [q.mg, MAT2]] : [[q.ag, AID2], [q.mg, MAT2]];
    const wrong = groups.flatMap(([group2, name]) => slots(group2).filter((i) => f.hand[i] && itemName(f.hand[i]) !== name));
    if (wrong.length) return cleanupGuide(f, b, u, modalVisible, wrong[0]);
    if (k !== "full" && !u.inBattle) return changeScreen(u, modalVisible, "\u6226\u95D8\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (groups.every(([group2, name]) => slots(group2).every((i) => itemName(f.hand[i]) === name))) return guidance(null, "\u5FC5\u8981\u306A\u624B\u672D\u304C\u305D\u308D\u3044\u307E\u3057\u305F\u3002\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002");
    return guidance(u.inBattle ? ui("#combatHand") : null, "\u6B63\u3057\u3044\u533A\u753B\u306B\u30AB\u30FC\u30C9\u304C\u88DC\u5145\u3055\u308C\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
  }
  if (["lightDeploy", "heavyDeploy", "heavySupply"].includes(k)) {
    const name = k === "lightDeploy" ? LIGHT4 : HEAVY4;
    if (!q.valid) return guidance(null, "\u4F9B\u7D66\u30B7\u30B9\u30C6\u30E0\u306E\u63A5\u7D9A\u3068\u51FA\u8377\u8A2D\u5B9A\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002");
    if (!matches(q.w, name)) return modeGuide(f, u, q, name, modalVisible);
    const cols = k === "lightDeploy" ? [0, 2, 4] : [1, 3];
    const missing = cols.filter((c) => !(b.units[0][c][0]?.hp > 0 && b.units[0][c][0].name === name));
    const i = slots(q.g).find((i2) => itemName(f.hand[i2]) === name) ?? -1;
    if (k === "heavySupply" && i >= 0) return guidance(null, "\u91CD\u88C5\u6B69\u5175\u306E\u4F9B\u7D66\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3057\u305F\u3002\u524D\u885B\u3078\u306E\u914D\u7F6E\u306F\u6B21\u306E\u624B\u9806\u3067\u884C\u3044\u307E\u3059\u3002");
    if (!u.inBattle) return changeScreen(u, modalVisible, "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u307E\u3057\u3087\u3046\u3002");
    if (u.detailVisible) return detailClose();
    if (k !== "heavySupply" && !missing.length) {
      return guidance(null, "\u524D\u885B\u306E\u914D\u7F6E\u3068\u4F9B\u7D66\u6761\u4EF6\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3057\u305F\u3002\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002");
    }
    if (k !== "heavySupply" && i >= 0) return guidance(hand4(i), `${name}\u3092${missing.map((c) => c + 1).join("\u30FB")}\u5217\u76EE\u306E\u7A7A\u3044\u3066\u3044\u308B\u524D\u885B\u3078\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002`);
    const old = slots(q.g).find((i2) => f.hand[i2] && itemName(f.hand[i2]) !== name);
    if (old !== void 0) return cleanupGuide(f, b, u, modalVisible, old);
    return guidance(ui("#combatHand"), "\u5009\u5EAB\u304B\u3089\u5FC5\u8981\u306A\u6B69\u5175\u304C\u51FA\u8377\u3055\u308C\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
  }
  if (k === "heal" && s4.pausedForHeal) {
    if (!u.inBattle) return changeScreen(u, modalVisible, "\u6226\u95D8\u753B\u9762\u306B\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    if (u.detailVisible) return detailClose();
    if (s4.healed) return guidance(null, "\u56DE\u5FA9\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3057\u305F\u3002\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002");
    if (u.supportPending) {
      const c = [1, 3].find((c2) => b.units[0][c2][0]?.hp < b.units[0][c2][0]?.maxHP);
      return guidance(front(c ?? 1), "\u8CA0\u50B7\u3057\u305F\u91CD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    return guidance(hand4(f.hand.findIndex((v) => itemName(v) === AID2)), "\u5FDC\u6025\u51E6\u7F6E\u3092\u6226\u5834\u4E2D\u592E\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u5BFE\u8C61\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002");
  }
  if (k === "refill" && s4.materialUsed) return guidance(null, s4.aidRefill && s4.materialRefill ? "\u4E21\u65B9\u306E\u518D\u88DC\u5145\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3057\u305F\u3002\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002" : `\u5C02\u7528\u533A\u753B\u3078\u306E\u518D\u88DC\u5145\u3092\u5F85\u3061\u307E\u3057\u3087\u3046\u3002${!s4.aidRefill ? "\u5FDC\u6025\u51E6\u7F6E " : ""}${!s4.materialRefill ? "\u8CC7\u6750\u8ABF\u9054" : ""}`);
  if (k === "refill" && !s4.materialUsed) {
    if (!u.inBattle) return changeScreen(u, modalVisible, "\u6226\u95D8\u753B\u9762\u306B\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
    return guidance(hand4(f.hand.findIndex((v) => itemName(v) === MAT2)), "\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002");
  }
  return null;
}
__name(supplyGuidance, "supplyGuidance");

// src/advanced-supply-training.js
var LIGHT5 = "\u8EFD\u88C5\u6B69\u5175";
var HEAVY5 = "\u91CD\u88C5\u6B69\u5175";
var AID3 = "\u5FDC\u6025\u51E6\u7F6E";
var MAT3 = "\u8CC7\u6750\u8ABF\u9054";
var FIRST2 = [0, 2, 4];
var SECOND2 = [1, 3];
var a4 = /* @__PURE__ */ __name((n, text, focus2 = null, kind = "next", check = null) => courseStep("B-03", "supply", n, text, focus2, kind, check), "a");
var SUPPLY_STEPS = [
  a4(1, "\u4ECA\u56DE\u306F\u4F9B\u7D66\u7BA1\u7406\u306E\u7DCF\u5408\u6F14\u7FD2\u3067\u3059\u3002\u5009\u5EAB\u304B\u3089\u8EFD\u88C5\u6B69\u5175\u30FB\u91CD\u88C5\u6B69\u5175\u3092\u5207\u308A\u66FF\u3048\u3001\u5225\u3005\u306E\u533A\u753B\u304B\u3089\u88DC\u52A9\u30AB\u30FC\u30C9\u3092\u7D99\u7D9A\u4F9B\u7D66\u3057\u30662\u56DE\u6226\u3044\u307E\u3059\u3002"),
  a4(2, "4\u7A2E\u985E\u306E\u30AB\u30FC\u30C9\u306E\u751F\u7523\u30E9\u30A4\u30F3\u306F\u5B8C\u6210\u6E08\u307F\u3067\u3059\u3002\u5B8C\u6210\u30AB\u30FC\u30C9\u306E\u642C\u9001\u5148\u306F\u307E\u3060\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002"),
  a4(3, "\u30E6\u30CB\u30C3\u30C84\u67A0\u3001\u5FDC\u6025\u51E6\u7F6E2\u67A0\u3001\u8CC7\u6750\u8ABF\u90542\u67A0\u306B\u5206\u3051\u307E\u3057\u3087\u3046\u3002\u533A\u753B\u306E\u4F4D\u7F6E\u306F\u81EA\u7531\u3067\u3059\u3002", cell(11, 11, 2, 2)),
  a4(4, "\u8EFD\u88C5\u6B69\u5175\u3068\u91CD\u88C5\u6B69\u5175\u306F\u540C\u3058\u5009\u5EAB\u306B\u96C6\u3081\u3001\u5FC5\u8981\u306B\u5FDC\u3058\u3066\u51FA\u8377\u5BFE\u8C61\u3092\u5207\u308A\u66FF\u3048\u3089\u308C\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u3087\u3046\u3002"),
  a4(5, "\u4F5C\u696D\u9806\u3084\u914D\u7F6E\u306F\u81EA\u7531\u3067\u3059\u3002\u64CD\u4F5C\u30AC\u30A4\u30C9\u3068\u5B8C\u6210\u56F3\u306F\u5FC5\u8981\u306B\u5FDC\u3058\u3066\u4F7F\u3048\u307E\u3059\u3002"),
  a4(6, "\u4F9B\u7D66\u30B7\u30B9\u30C6\u30E0\u3092\u69CB\u7BC9\u3057\u307E\u3057\u3087\u3046\u3002\u5009\u5EAB\u306F\u642C\u9001\u7D4C\u8DEF\u3092\u3064\u306A\u3050\u524D\u306B\u51FA\u8377\u505C\u6B62\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u624B\u672D\u304C\u8A70\u307E\u3063\u305F\u3089\u6226\u95D8\u753B\u9762\u3067\u30AB\u30FC\u30C9\u3092\u4F7F\u3063\u3066\u6574\u7406\u3067\u304D\u307E\u3059\u3002", null, "observe", "supplyBuild"),
  a4(7, "\u5009\u5EAB\u3092\u8EFD\u88C5\u6B69\u5175\u306E\u30AB\u30FC\u30C9\u540D\u6307\u5B9A\u306B\u5909\u66F4\u3057\u307E\u3057\u3087\u3046\u3002", null, "observe", "lightMode"),
  a4(8, "\u8EFD\u88C5\u6B69\u51754\u679A\u30FB\u5FDC\u6025\u51E6\u7F6E2\u679A\u30FB\u8CC7\u6750\u8ABF\u90542\u679A\u304C\u5C02\u7528\u533A\u753B\u306B\u5C4A\u304F\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002\u8A2D\u5B9A\u5909\u66F4\u524D\u306B\u624B\u672D\u3084\u30D9\u30EB\u30C8\u306B\u51FA\u305F\u4E0D\u8981\u306A\u30AB\u30FC\u30C9\u306F\u3001\u6226\u95D8\u753B\u9762\u3067\u4F7F\u3063\u3066\u9806\u6B21\u6574\u7406\u3057\u3066\u304F\u3060\u3055\u3044\u3002", null, "observe", "full"),
  a4(9, "\u4F9B\u7D66\u30B7\u30B9\u30C6\u30E0\u304C\u5B8C\u6210\u3057\u307E\u3057\u305F\u3002\u6F14\u7FD2\u7528\u306B\u6226\u5834\u3060\u3051\u3092\u521D\u671F\u5316\u3057\u307E\u3059\u3002\u5DE5\u5834\u3068\u624B\u672D\u306F\u305D\u306E\u307E\u307E\u3067\u3059\u3002"),
  a4(10, "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#battleButton"), "act", "battle"),
  a4(11, "1\u30FB3\u30FB5\u5217\u76EE\u306E\u524D\u885B\u306B\u8EFD\u88C5\u6B69\u5175\u30921\u4F53\u305A\u3064\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002\u5009\u5EAB\u306F\u8EFD\u88C5\u6B69\u5175\u6307\u5B9A\u306E\u307E\u307E\u306B\u3057\u307E\u3059\u3002", null, "observe", "lightDeploy"),
  S("B-03-11a", 1, "\u6B21\u306B\u5FDC\u6025\u51E6\u7F6E\u3068\u8CC7\u6750\u8ABF\u9054\u30922\u679A\u305A\u3064\u78BA\u4FDD\u3057\u307E\u3057\u3087\u3046\u3002\u5F8C\u306E\u6226\u95D8\u3067\u4F7F\u7528\u3059\u308B\u306E\u3067\u3001\u4ECA\u306F\u624B\u672D\u306B\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", null, "observe", "advanced:supply:lightSupports"),
  a4(12, "\u6E96\u5099\u5B8C\u4E86\u3067\u3059\u3002\u6226\u95D8\u3092\u958B\u59CB\u3057\u307E\u3057\u3087\u3046\u3002"),
  a4(13, "\u91CE\u6226\u6307\u63EE\u5B983\u4F53\u3092\u6483\u7834\u3059\u308B\u307E\u3067\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", null, "observe", "firstWin"),
  a4(14, "2\u30FB4\u5217\u76EE\u306B\u6575\u306E\u8EFD\u88C5\u6B69\u5175\u304C\u73FE\u308C\u307E\u3057\u305F\u3002\u4ECA\u5EA6\u306F\u91CD\u88C5\u6B69\u5175\u3092\u4F9B\u7D66\u3057\u307E\u3057\u3087\u3046\u3002"),
  a4(15, "\u5009\u5EAB\u3092\u91CD\u88C5\u6B69\u5175\u306E\u30AB\u30FC\u30C9\u540D\u6307\u5B9A\u3078\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u751F\u7523\u30E9\u30A4\u30F3\u306F\u305D\u306E\u307E\u307E\u4F7F\u3048\u307E\u3059\u3002", null, "observe", "heavyMode"),
  a4(16, "\u51FA\u8377\u6307\u5B9A\u3092\u5909\u3048\u3066\u3082\u3001\u624B\u672D\u3084\u30D9\u30EB\u30C8\u306E\u8EFD\u88C5\u6B69\u5175\u306F\u6B8B\u308A\u307E\u3059\u3002\u7A7A\u304D\u5F8C\u885B\u306B\u914D\u7F6E\u3057\u3066\u30E6\u30CB\u30C3\u30C8\u67A0\u3092\u7A7A\u3051\u3001\u91CD\u88C5\u6B69\u5175\u30921\u679A\u53D7\u3051\u53D6\u308A\u307E\u3057\u3087\u3046\u3002\u5F8C\u885B\u304C\u6E80\u54E1\u306A\u3089\u4E0D\u8981\u306A\u5F8C\u885B\u3092\u81EA\u58CA\u3057\u300110\u79D2\u5F85\u3061\u307E\u3059\u30022\u30FB4\u5217\u76EE\u306E\u524D\u885B\u306F\u7A7A\u3051\u3066\u304A\u304D\u307E\u3059\u3002", null, "observe", "heavySupply"),
  a4(17, "\u91CD\u88C5\u6B69\u5175\u30922\u30FB4\u5217\u76EE\u306E\u524D\u885B\u306B\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002\u5009\u5EAB\u306F\u91CD\u88C5\u6B69\u5175\u6307\u5B9A\u306E\u307E\u307E\u306B\u3057\u307E\u3059\u3002", null, "observe", "heavyDeploy"),
  a4(18, "\u30E6\u30CB\u30C3\u30C8\u3092\u5207\u308A\u66FF\u3048\u3066\u3082\u88DC\u52A9\u30AB\u30FC\u30C9\u306F\u72EC\u7ACB\u3057\u3066\u4F9B\u7D66\u3055\u308C\u307E\u3059\u3002\u5FDC\u6025\u51E6\u7F6E\u3068\u8CC7\u6750\u8ABF\u9054\u3092\u624B\u672D\u306B\u78BA\u4FDD\u3057\u307E\u3057\u3087\u3046\u3002", null, "observe", "supports"),
  a4(19, "\u6226\u95D8\u3092\u518D\u958B\u3057\u307E\u3059\u3002\u5473\u65B9\u304C\u8CA0\u50B7\u3057\u305F\u3089\u4E00\u5EA6\u505C\u6B62\u3057\u307E\u3059\u3002"),
  a4(20, "\u91CD\u88C5\u6B69\u5175\u304C\u8CA0\u50B7\u3059\u308B\u307E\u3067\u89B3\u5BDF\u3057\u3001\u5FDC\u6025\u51E6\u7F6E\u3067\u5B9F\u969B\u306B\u56DE\u5FA9\u3055\u305B\u307E\u3057\u3087\u3046\u3002", null, "observe", "heal"),
  a4(21, "\u8CC7\u6750\u8ABF\u9054\u30921\u679A\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002\u5FDC\u6025\u51E6\u7F6E\u3068\u8CC7\u6750\u8ABF\u9054\u304C\u305D\u308C\u305E\u308C\u5C02\u75282\u67A0\u306E\u3069\u3053\u304B\u306B\u518D\u88DC\u5145\u3055\u308C\u308C\u3070\u9054\u6210\u3067\u3059\u3002", null, "observe", "refill"),
  a4(22, "\u6226\u95D8\u3092\u518D\u958B\u3057\u3001\u6B8B\u3063\u305F\u6575\u3092\u6483\u7834\u3057\u307E\u3057\u3087\u3046\u3002\u5FC5\u8981\u306A\u3089\u5FDC\u6025\u51E6\u7F6E\u3092\u4F7F\u3063\u3066\u304F\u3060\u3055\u3044\u3002", null, "observe", "win"),
  a4(23, "\u4F9B\u7D66\u7BA1\u7406\u306E\u7DCF\u5408\u6F14\u7FD2\u30AF\u30EA\u30A2\uFF01\u51FA\u8377\u5148\u30FB\u51FA\u8377\u5185\u5BB9\u30FB\u51FA\u8377\u30BF\u30A4\u30DF\u30F3\u30B0\u3092\u4F7F\u3044\u5206\u3051\u307E\u3057\u3087\u3046\u3002")
];
var createSupplySession = /* @__PURE__ */ __name(() => ({ warehouseId: null, assignment: null, healed: false, materialUsed: false, aidSlot: null, materialSlot: null, aidRemaining: null, materialRemaining: null, aidRefill: false, materialRefill: false, lastHP: {}, pausedForHeal: false, failed: false, stage: 0, cleanup: {}, received: {} }), "createSupplySession");
var match = /* @__PURE__ */ __name((w, name) => w?.warehouseMode === "name" && w.warehouseFilter === name, "match");
var alive = /* @__PURE__ */ __name((b, team, c, r = 0) => b.units[team][c][r]?.hp > 0, "alive");
var front2 = /* @__PURE__ */ __name((b, cols, name) => cols.every((c) => alive(b, 0, c) && b.units[0][c][0].name === name), "front");
var dead2 = /* @__PURE__ */ __name((b, cols) => cols.every((c) => !alive(b, 1, c)), "dead");
function observeSupplyStock(f, s4) {
  const history = s4.received ?? (s4.received = {});
  for (const w of f.buildings.filter(warehouse)) {
    const seen = history[w.id] ?? (history[w.id] = {});
    for (const name of [LIGHT5, HEAVY5]) if (stock3(w, name)) seen[name] = true;
  }
}
__name(observeSupplyStock, "observeSupplyStock");
function current(f, s4) {
  observeSupplyStock(f, s4);
  const q = supplyLayout(f);
  if (q.valid) {
    s4.warehouseId = q.w.id;
    s4.assignment = { unit: slots(q.g), aid: slots(q.ag), material: slots(q.mg) };
  }
  return q;
}
__name(current, "current");
function supplyPulse(f, b, u, s4) {
  observeSupplyStock(f, s4);
  clearScheduledDebris(f, b, s4.cleanup);
  for (const c of SECOND2) {
    const v = b.units[0][c][0];
    if (v) s4.lastHP[c] = v.hp;
  }
  if (s4.assignment) {
    if (s4.aidRemaining !== null && s4.aidRemaining !== void 0 && s4.assignment.aid.filter((i) => itemName(f.hand[i]) === AID3).length > s4.aidRemaining) s4.aidRefill = true;
    if (s4.materialRemaining !== null && s4.materialRemaining !== void 0 && s4.assignment.material.filter((i) => itemName(f.hand[i]) === MAT3).length > s4.materialRemaining) s4.materialRefill = true;
  }
  if (s4.stage === 2 && !s4.pausedForHeal && SECOND2.some((c) => {
    const v = b.units[0][c][0];
    return v && v.maxHP - v.hp >= 50;
  })) s4.pausedForHeal = true;
}
__name(supplyPulse, "supplyPulse");
function supplyReady(f, check, u, b, s4) {
  const k = check.split(":")[2];
  const q = current(f, s4);
  const tasks = supplyTasks({ check }, f, s4, b, u, q);
  if (tasks.length) return tasks.every((t) => t.done);
  switch (k) {
    case "battle":
      return u.inBattle;
    case "firstWin":
      return dead2(b, FIRST2);
    case "heal":
      return s4.healed;
    case "win":
      return !s4.failed && dead2(b, SECOND2) && front2(b, SECOND2, HEAVY5);
    default:
      return false;
  }
}
__name(supplyReady, "supplyReady");
function supplyEnter(st, b, s4) {
  switch (st.id) {
    case "B-03-10": {
      s4.cleanup = {};
      b.units = Array.from({ length: 2 }, () => Array.from({ length: 5 }, () => [null, null]));
      for (const c of FIRST2) if (!deploy(b, 1, { name: "\u91CE\u6226\u6307\u63EE\u5B98", mods: [] }, c, 0)) throw Error("B-03: \u6575\u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093");
      break;
    }
    case "B-03-13":
      b.time = b.ready;
      return false;
    case "B-03-14":
      for (const c of SECOND2) if (!b.units[1][c][0] && !deploy(b, 1, { name: LIGHT5, mods: [] }, c, 0)) throw Error("B-03: \u6575\u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093");
      break;
    case "B-03-19":
      s4.stage = 2;
      s4.healed = false;
      s4.materialUsed = false;
      s4.aidSlot = null;
      s4.materialSlot = null;
      s4.aidRemaining = null;
      s4.materialRemaining = null;
      s4.aidRefill = false;
      s4.materialRefill = false;
      s4.pausedForHeal = false;
      break;
    case "B-03-20":
      return s4.pausedForHeal;
    case "B-03-22":
      return false;
  }
  return true;
}
__name(supplyEnter, "supplyEnter");
function supplyAfter(type, name, result2, f, b, s4, p) {
  if (!result2.ok) return;
  if (type === "SELF_DESTRUCT") {
    const v = b.units[0][p.column][p.row];
    if (v && v.hp === 0) s4.cleanup[v.id] = f.tick + BATTLE_RULES.debrisSeconds;
    return;
  }
  if (type !== "PLAY_CARD" || s4.stage !== 2 || !s4.assignment) return;
  if (name === AID3 && p.target?.team === 0 && p.target.row === 0 && SECOND2.includes(p.target.column) && s4.assignment.aid.includes(p.slot) && b.units[0][p.target.column][0]?.hp > (s4.lastHP[p.target.column] ?? Infinity)) {
    s4.healed = true;
    if (!s4.aidRefill) {
      s4.aidSlot ??= p.slot;
      s4.aidRemaining = s4.assignment.aid.filter((i) => itemName(f.hand[i]) === AID3).length;
    }
  }
  if (name === MAT3 && s4.assignment.material.includes(p.slot)) {
    s4.materialUsed = true;
    if (!s4.materialRefill) {
      s4.materialSlot ??= p.slot;
      s4.materialRemaining = s4.assignment.material.filter((i) => itemName(f.hand[i]) === MAT3).length;
    }
  }
}
__name(supplyAfter, "supplyAfter");
function supplyCommand(st, type, p, f, b) {
  const n = stepNumber(st);
  if (type === "REMOVE_AT" && (isFixedUpstream(p.x, p.y) || buildingAt(f, p.x, p.y) && !warehouse(buildingAt(f, p.x, p.y)))) return "\u5B8C\u6210\u6E08\u307F\u306E\u751F\u7523\u30E9\u30A4\u30F3\u306F\u305D\u306E\u307E\u307E\u4F7F\u7528\u3057\u307E\u3059\u3002\u5B8C\u6210\u30AB\u30FC\u30C9\u5074\u306E\u30D9\u30EB\u30C8\u3092\u8ABF\u6574\u3057\u307E\u3057\u3087\u3046\u3002";
  if (type === "SELECT_RECIPE") return "\u751F\u7523\u30EC\u30B7\u30D4\u306F\u8A2D\u5B9A\u6E08\u307F\u3067\u3059\u3002\u642C\u9001\u7D4C\u8DEF\u3092\u8A2D\u8A08\u3057\u307E\u3057\u3087\u3046\u3002";
  if (type === "BUILD_FACILITY" && !p.kind.startsWith("warehouse")) return "\u4ECA\u56DE\u306F\u5009\u5EAB\u3068\u642C\u9001\u7D4C\u8DEF\u3092\u69CB\u7BC9\u3057\u307E\u3059\u3002";
  if (n >= 9 && ["BUILD_FACILITY", "REMOVE_AT", "PLACE_BELT", "SET_SHIPPING_GROUPS"].includes(type)) return "\u5B8C\u6210\u3057\u305F\u4F9B\u7D66\u30E9\u30A4\u30F3\u3092\u7DAD\u6301\u3057\u3066\u3001\u5009\u5EAB\u306E\u51FA\u8377\u6761\u4EF6\u3092\u5207\u308A\u66FF\u3048\u307E\u3057\u3087\u3046\u3002";
  if (type === "DEPLOY_UNIT" && n >= 10 && p.row === 0) {
    const target3 = FIRST2.includes(p.column) ? LIGHT5 : HEAVY5;
    if (itemName(f.hand[p.slot]) !== target3 || SECOND2.includes(p.column) && n < 17) return "\u6F14\u7FD2\u3067\u4F7F\u3046\u524D\u885B\u3092\u7A7A\u3051\u3066\u304A\u304D\u307E\u3057\u3087\u3046\u3002";
  }
  if (type === "SELF_DESTRUCT" && n >= 10 && p.row === 0) return "\u6F14\u7FD2\u3067\u4F7F\u7528\u3059\u308B\u524D\u885B\u306F\u81EA\u58CA\u3067\u304D\u307E\u305B\u3093\u3002";
  return null;
}
__name(supplyCommand, "supplyCommand");
function supplyTasks(st, f, s4, b, u = {}, q = supplyLayout(f)) {
  const k = st.check?.split(":")[2];
  const config = /* @__PURE__ */ __name((name, screen3 = false) => taskGroup("\u4F9B\u7D66\u8A2D\u5B9A\u30FB\u753B\u9762", [taskChild("\u4F9B\u7D66\u30B7\u30B9\u30C6\u30E0\u306E\u63A5\u7D9A", q.valid), ...name ? [taskChild("\u5009\u5EAB\uFF1A" + name + "\u6307\u5B9A", match(q.w, name))] : [], ...screen3 ? [taskChild("\u6226\u95D8\u753B\u9762\u3092\u958B\u304F", u.inBattle)] : []]), "config");
  const cardTask = /* @__PURE__ */ __name((group2, name, count3) => taskGroup(name, [taskChild("\u533A\u753B\u306E\u63A5\u7D9A", !!group2), taskChild(`\u624B\u672D ${group2 ? slots(group2).filter((i) => itemName(f.hand[i]) === name).length : 0}/${count3}`, !!group2 && slots(group2).length === count3 && slots(group2).every((i) => itemName(f.hand[i]) === name))]), "cardTask");
  const supports = /* @__PURE__ */ __name(() => [cardTask(q.ag, AID3, 2), cardTask(q.mg, MAT3, 2)], "supports");
  if (k === "supplyBuild") return [
    taskGroup("\u51FA\u8377\u533A\u753B\u306E\u5206\u5272", [taskChild("4\u67A0\u30FB2\u67A0\u30FB2\u67A0", q.partition)]),
    taskGroup("\u30E6\u30CB\u30C3\u30C8\u306E\u96C6\u7A4D", [taskChild("\u540C\u3058\u5009\u5EAB\u3078\u63A5\u7D9A", q.w), taskChild("\u51FA\u8377\u505C\u6B62\uFF08\u307E\u305F\u306F\u8EFD\u88C5\u6B69\u5175\u6307\u5B9A\uFF09", safeBuildMode(q.w)), taskChild("\u8EFD\u88C5\u6B69\u5175\u306E\u642C\u5165\u5B9F\u7E3E", receivedUnit(s4, q.w, LIGHT5)), taskChild("\u91CD\u88C5\u6B69\u5175\u306E\u642C\u5165\u5B9F\u7E3E", receivedUnit(s4, q.w, HEAVY5))]),
    taskGroup("\u30E6\u30CB\u30C3\u30C8\u306E\u51FA\u8377", [taskChild("4\u67A0\u3078\u63A5\u7D9A", q.unit), taskChild("\u539F\u6599\u306E\u8AA4\u642C\u5165\u306A\u3057", !q.rawBypass)]),
    taskGroup("\u5FDC\u6025\u51E6\u7F6E\u306E\u51FA\u8377", [taskChild("\u5C02\u75282\u67A0\u3078\u63A5\u7D9A", q.ag)]),
    taskGroup("\u8CC7\u6750\u8ABF\u9054\u306E\u51FA\u8377", [taskChild("\u5225\u306E\u5C02\u75282\u67A0\u3078\u63A5\u7D9A", q.mg && (!q.ag || groupKey(q.ag) !== groupKey(q.mg)))])
  ];
  if (k === "lightMode" || k === "heavyMode") return [config(k === "lightMode" ? LIGHT5 : HEAVY5)];
  if (k === "heavySupply") return [config(HEAVY5), taskGroup("\u91CD\u88C5\u6B69\u5175\u306E\u53D7\u3051\u53D6\u308A", [taskChild("\u30E6\u30CB\u30C3\u30C8\u533A\u753B\u306B1\u679A\u4EE5\u4E0A\u5230\u7740", q.valid && slots(q.g).some((i) => itemName(f.hand[i]) === HEAVY5))])];
  if (k === "full") return [config(LIGHT5), cardTask(q.g, LIGHT5, 4), ...supports()];
  if (k === "supports") return [config(HEAVY5, true), ...supports()];
  if (k === "lightSupports") return [config(LIGHT5, true), taskGroup("\u524D\u885B\u3092\u7DAD\u6301", FIRST2.map((c) => taskChild(`${c + 1}\u5217\u76EE`, alive(b, 0, c) && b.units[0][c][0].name === LIGHT5))), ...supports()];
  if (k === "lightDeploy" || k === "heavyDeploy") {
    const name = k === "lightDeploy" ? LIGHT5 : HEAVY5, cols = k === "lightDeploy" ? FIRST2 : SECOND2;
    return [taskGroup("\u524D\u885B\u3092\u914D\u7F6E", cols.map((c) => taskChild(`${c + 1}\u5217\u76EE`, alive(b, 0, c) && b.units[0][c][0].name === name))), config(name, true)];
  }
  if (k === "refill") return [taskGroup("\u5FDC\u6025\u51E6\u7F6E", [taskChild("HP\u56DE\u5FA9", s4.healed), taskChild("\u518D\u88DC\u5145", s4.aidRefill)]), taskGroup("\u8CC7\u6750\u8ABF\u9054", [taskChild("\u4F7F\u7528", s4.materialUsed), taskChild("\u518D\u88DC\u5145", s4.materialRefill)])];
  return [];
}
__name(supplyTasks, "supplyTasks");
var supplyGhosts = /* @__PURE__ */ __name(() => ({ buildings: [{ x: 10, y: 9, w: 1, h: 1, label: "\u5009\u5EAB" }], routes: PLAN_ROUTES2 }), "supplyGhosts");
function supplyControl(st, f, b, s4) {
  if (s4.failed) return { hold: true, failed: true };
  if (st.id === "B-03-13" && (!front2(b, FIRST2, LIGHT5) || b.victor)) return { hold: true, failed: true };
  if (["B-03-20", "B-03-21", "B-03-22"].includes(st.id) && (!front2(b, SECOND2, HEAVY5) || b.victor)) return { hold: true, failed: true };
  if (st.id === "B-03-20" && s4.pausedForHeal) return { hold: true };
  return null;
}
__name(supplyControl, "supplyControl");
var snapshotSupply = /* @__PURE__ */ __name((s4) => JSON.parse(JSON.stringify(s4)), "snapshotSupply");
var restoreSupply = /* @__PURE__ */ __name((s4) => ({ ...JSON.parse(JSON.stringify(s4)), failed: false }), "restoreSupply");
function supplyFeedback(f, st, ready, b, s4, u) {
  if (ready) return "";
  const k = st.check?.split(":")[2];
  if (k === "supplyBuild" && supplyLayout(f).rawBypass) return "\u539F\u6599\u306E\u642C\u9001\u8DEF\u304C\u30AB\u30FC\u30C9\u7528\u306E\u533A\u753B\u30FB\u5009\u5EAB\u306B\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u3059\u3002\u5B8C\u6210\u30AB\u30FC\u30C9\u306E\u642C\u9001\u8DEF\u3068\u5206\u96E2\u3057\u307E\u3057\u3087\u3046\u3002";
  if (k === "full" && f.hand.every(Boolean)) return "\u8A2D\u5B9A\u5909\u66F4\u524D\u306B\u642C\u51FA\u3055\u308C\u305F\u30AB\u30FC\u30C9\u306F\u30D9\u30EB\u30C8\u306B\u3082\u6B8B\u308A\u307E\u3059\u3002\u4E0D\u8981\u306A\u30AB\u30FC\u30C9\u3092\u7E70\u308A\u8FD4\u3057\u4F7F\u3044\u3001\u7A7A\u304D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002";
  if (["heavySupply", "heavyDeploy"].includes(k) && f.hand.every(Boolean)) return "\u624B\u672D\u304C\u6E80\u676F\u3067\u3059\u3002\u4E0D\u8981\u306A\u30AB\u30FC\u30C9\u3092\u4F7F\u7528\u3057\u3001\u4E0D\u8981\u306A\u5F8C\u885B\u306F\u81EA\u58CA\u3057\u3066\u7A7A\u304D\u3092\u4F5C\u308C\u307E\u3059\u3002";
  if (s4 && b) {
    const pending = supplyTasks(st, f, s4, b, u).find((t) => !t.done);
    if (pending) {
      const child = pending.children.find((c) => !c.done);
      return `\u672A\u9054\u6210\uFF1A${pending.name}${child ? "\uFF0F" + child.label : ""}`;
    }
  }
  return "";
}
__name(supplyFeedback, "supplyFeedback");

// src/advanced-warehouse-training.js
var W2 = { x: 10, y: 9, rotation: 0 };
var names2 = ["\u8EFD\u88C5\u6B69\u5175", "\u91CD\u88C5\u6B69\u5175", "\u5FDC\u6025\u51E6\u7F6E"];
var warehouse2 = /* @__PURE__ */ __name((f) => buildingAt(f, W2.x, W2.y)?.kind === "warehouseSmall" ? buildingAt(f, W2.x, W2.y) : null, "warehouse");
var count2 = /* @__PURE__ */ __name((b) => warehouseStock(b).reduce((n, v) => n + v.count, 0), "count");
var stock4 = /* @__PURE__ */ __name((b, name) => warehouseStock(b).filter((v) => v.item.name === name).reduce((n, v) => n + v.count, 0), "stock");
var a5 = /* @__PURE__ */ __name((n, text, focus2 = null, kind = "next", check = null) => courseStep("B-02", "warehouse", n, text, focus2, kind, check), "a");
var wh3 = cell(W2.x, W2.y);
var front3 = /* @__PURE__ */ __name((col) => ({ type: "battle", team: 0, col, row: 0 }), "front");
var WAREHOUSE_STEPS = [
  a5(1, "\u4ECA\u56DE\u306F\u751F\u7523\u3068\u51FA\u8377\u3092\u5207\u308A\u96E2\u3057\u3001\u5FC5\u8981\u306A\u30AB\u30FC\u30C9\u3060\u3051\u3092\u4F9B\u7D66\u3059\u308B\u65B9\u6CD5\u3092\u5B66\u3073\u307E\u3059\u3002"),
  a5(2, "\u8EFD\u88C5\u6B69\u5175\u30FB\u91CD\u88C5\u6B69\u5175\u30FB\u5FDC\u6025\u51E6\u7F6E\u306E3\u30E9\u30A4\u30F3\u304C\u5408\u6D41\u3057\u3001\u76F4\u63A5\u51FA\u8377\u3055\u308C\u3066\u3044\u307E\u3059\u3002", cell(10, 9, 2, 2)),
  a5(3, "\u51FA\u8377\u533A\u753B\u306F\u624B\u672D\u67A0\u3092\u5206\u3051\u308B\u6A5F\u80FD\u3067\u3059\u3002\u5009\u5EAB\u306A\u3089\u3001\u540C\u3058\u51FA\u8377\u53E3\u3067\u3082\u4F55\u3092\u3044\u3064\u9001\u308A\u51FA\u3059\u304B\u9078\u3079\u307E\u3059\u3002"),
  a5(4, "\u5149\u3063\u3066\u3044\u308B\u30D9\u30EB\u30C8\u3092\u30C0\u30D6\u30EB\u30BF\u30C3\u30D7\u3001\u307E\u305F\u306F\u64A4\u53BB\u30DC\u30BF\u30F3\u3067\u64A4\u53BB\u3057\u307E\u3057\u3087\u3046\u3002\u8F09\u3063\u3066\u3044\u308B\u30AB\u30FC\u30C9\u306F\u5931\u308F\u308C\u307E\u3059\u3002", wh3, "act", "remove"),
  a5(5, "\u7A7A\u3044\u305F\u30DE\u30B9\u306B\u5C0F\u578B\u5009\u5EAB\u3092\u53F3\u5411\u304D\u306B\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", wh3, "act", "build"),
  a5(6, "\u5009\u5EAB\u306F\u642C\u51FA\u53E3\u4EE5\u5916\u306E3\u65B9\u5411\u304B\u3089\u642C\u5165\u3067\u304D\u307E\u3059\u3002\u4ECA\u56DE\u306F\u4E0A\u4E0B\u304B\u3089\u53D7\u3051\u53D6\u308A\u3001\u53F3\u3078\u642C\u51FA\u3057\u307E\u3059\u3002", wh3),
  a5(7, "\u5009\u5EAB\u3092\u30BF\u30C3\u30D7\u3057\u3066\u8A73\u7D30\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", wh3, "act", "open"),
  a5(8, "\u5728\u5EAB\u4E00\u89A7\u3068\u4FDD\u7BA1\u6570\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u521D\u671F\u8A2D\u5B9A\u306E\u300C\u3059\u3079\u3066\u51FA\u8377\u300D\u306F\u5728\u5EAB\u306E\u4E2D\u304B\u3089\u30AB\u30FC\u30C9\u3092\u9078\u3073\u3001\u7279\u5B9A\u306E\u30AB\u30FC\u30C9\u3092\u512A\u5148\u3057\u307E\u305B\u3093\u3002", ui(".warehouse-stock-list")),
  a5(9, "\u5C0F\u578B\u5009\u5EAB\u306F1\xD71\u3067100\u679A\u3001\u5927\u578B\u5009\u5EAB\u306F2\xD72\u3067300\u679A\u3092\u4FDD\u7BA1\u3067\u304D\u307E\u3059\u3002\u6E80\u676F\u306B\u306A\u308B\u3068\u642C\u5165\u3082\u6B62\u307E\u308A\u307E\u3059\u3002", ui(".warehouse-stock-list")),
  a5(10, "\u51FA\u8377\u65B9\u5F0F\u3092\u300C\u51FA\u8377\u505C\u6B62\u300D\u306B\u5909\u66F4\u3057\u307E\u3057\u3087\u3046\u3002", ui(".warehouse-mode-select"), "act", "pause"),
  a5(11, "\u505C\u6B62\u3057\u3066\u3082\u642C\u5165\u306F\u7D9A\u304D\u307E\u3059\u30023\u7A2E\u985E\u306E\u5728\u5EAB\u304C\u305D\u308D\u3044\u3001\u5728\u5EAB\u304C\u5897\u3048\u308B\u307E\u3067\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002\u505C\u6B62\u524D\u306E\u642C\u51FA\u6E08\u307F\u30AB\u30FC\u30C9\u306F\u6D88\u3048\u307E\u305B\u3093\u3002", ui(".warehouse-stock-list"), "observe", "stock"),
  a5(12, "\u624B\u672D\u306E\u7A7A\u304D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002\u6226\u95D8\u753B\u9762\u3067\u6B69\u5175\u3092\u914D\u7F6E\u3057\u3001\u5FDC\u6025\u51E6\u7F6E\u3092\u5473\u65B9\u3078\u4F7F\u3048\u307E\u3059\u3002\u5009\u5EAB\u306F\u505C\u6B62\u3057\u305F\u307E\u307E\u3067\u3059\u3002", null, "observe", "space"),
  a5(13, "\u5009\u5EAB\u3092\u958B\u304D\u3001\u51FA\u8377\u65B9\u5F0F\u3092\u300C\u7A2E\u985E\u3067\u6307\u5B9A\u300D\u3001\u7A2E\u985E\u3092\u300C\u88DC\u52A9\u300D\u306B\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002", null, "act", "support"),
  a5(14, "\u5FDC\u6025\u51E6\u7F6E\u3060\u3051\u304C\u5009\u5EAB\u304B\u3089\u642C\u51FA\u3055\u308C\u308B\u3053\u3068\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u8A2D\u5B9A\u524D\u306B\u30D9\u30EB\u30C8\u3078\u51FA\u305F\u30AB\u30FC\u30C9\u306F\u5BFE\u8C61\u5916\u3067\u3059\u3002", wh3, "observe", "aidout"),
  a5(15, "\u7A2E\u985E\u6307\u5B9A\u3067\u30E6\u30CB\u30C3\u30C8\u3092\u9078\u3076\u3068\u8EFD\u88C5\u6B69\u5175\u3082\u91CD\u88C5\u6B69\u5175\u3082\u5BFE\u8C61\u306B\u306A\u308A\u307E\u3059\u3002\u7279\u5B9A\u306E\u540D\u524D\u3060\u3051\u9078\u3076\u306B\u306F\u30AB\u30FC\u30C9\u540D\u6307\u5B9A\u3092\u4F7F\u3044\u307E\u3059\u3002", ui(".warehouse-settings")),
  a5(16, "\u51FA\u8377\u65B9\u5F0F\u3092\u300C\u30AB\u30FC\u30C9\u540D\u3067\u6307\u5B9A\u300D\u306B\u5909\u66F4\u3057\u3001\u300C\u30AB\u30FC\u30C9\u3092\u9078\u629E\u300D\u3092\u62BC\u3057\u3066\u304B\u3089\u5DE6\u5074\u306E\u91CD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", null, "act", "heavy"),
  a5(17, "\u91CD\u88C5\u6B69\u5175\u3060\u3051\u304C\u642C\u51FA\u3055\u308C\u308B\u3053\u3068\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u5F37\u5316\u306E\u6709\u7121\u306B\u304B\u304B\u308F\u3089\u305A\u540C\u540D\u30AB\u30FC\u30C9\u304C\u5BFE\u8C61\u3067\u3059\u3002", wh3, "observe", "heavyout"),
  a5(18, "\u3082\u3046\u4E00\u5EA6\u300C\u51FA\u8377\u505C\u6B62\u300D\u306B\u3057\u3066\u3001\u5FC5\u8981\u306B\u306A\u308B\u307E\u3067\u5728\u5EAB\u3092\u4FDD\u7BA1\u3057\u307E\u3057\u3087\u3046\u3002", null, "act", "pause"),
  a5(19, "\u300C\u524D\u306E\u6761\u4EF6\u3067\u51FA\u8377\u518D\u958B\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u91CD\u88C5\u6B69\u5175\u306E\u6307\u5B9A\u306B\u623B\u308A\u307E\u3059\u3002", null, "act", "resume"),
  a5(20, "\u8A2D\u5B9A\u5909\u66F4\u5F8C\u306F3\u79D2\u306E\u5F85\u6A5F\u6642\u9593\u304C\u3042\u308A\u307E\u3059\u3002\u5F85\u6A5F\u304C\u7D42\u308F\u308B\u307E\u3067\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002\u5728\u5EAB\u3084\u624B\u672D\u306E\u7A7A\u304D\u304C\u306A\u3051\u308C\u3070\u3001\u642C\u51FA\u306F\u5F85\u6A5F\u3057\u307E\u3059\u3002", ui(".warehouse-settings"), "observe", "resumeReady"),
  a5(21, "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u307E\u3057\u3087\u3046\u3002", ui("#battleButton"), "act", "battle"),
  a5(22, "\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u306F\u8CA0\u50B7\u3057\u3066\u3044\u307E\u3059\u3002\u5DE6\u53F3\u306E\u524D\u885B\u306B\u3082\u91CD\u88C5\u6B69\u5175\u3092\u914D\u7F6E\u3057\u3001\u5FDC\u6025\u51E6\u7F6E\u3092\u78BA\u4FDD\u3057\u307E\u3057\u3087\u3046\u3002\u6226\u95D8\u958B\u59CB\u307E\u3067\u306F\u6575\u306F\u52D5\u304D\u307E\u305B\u3093\u3002"),
  a5(23, "\u5009\u5EAB\u3092\u7BA1\u7406\u3057\u3066\u6226\u7DDA\u3092\u6574\u3048\u307E\u3057\u3087\u3046\u3002\u624B\u672D\u304C\u6E80\u676F\u306A\u3089\u30AB\u30FC\u30C9\u3092\u4F7F\u3063\u3066\u7A7A\u3051\u3001\u6E96\u5099\u304C\u3067\u304D\u305F\u3089\u6226\u95D8\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002", null, "observe", "practice"),
  a5(24, "\u6E96\u5099\u5B8C\u4E86\u3067\u3059\u3002\u6226\u95D8\u3092\u518D\u958B\u3057\u307E\u3059\u3002\u5FC5\u8981\u306A\u5834\u5408\u306F\u5009\u5EAB\u306E\u8A2D\u5B9A\u3092\u5207\u308A\u66FF\u3048\u3001\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u3092\u5FDC\u6025\u51E6\u7F6E\u3067\u5B9F\u969B\u306B\u56DE\u5FA9\u3055\u305B\u307E\u3057\u3087\u3046\u3002"),
  a5(25, "\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u306EHP\u3092\u5FDC\u6025\u51E6\u7F6E\u3067\u56DE\u5FA9\u3057\u30013\u5217\u306E\u6575\u3092\u6483\u7834\u3057\u307E\u3057\u3087\u3046\u3002", null, "observe", "win"),
  a5(26, "\u5009\u5EAB\u3092\u4F7F\u3048\u3070\u3001\u5FC5\u8981\u306A\u30AB\u30FC\u30C9\u3092\u5FC5\u8981\u306A\u6642\u306B\u9001\u308A\u51FA\u305B\u307E\u3059\u3002\u51FA\u8377\u533A\u753B\u3068\u306F\u5225\u306E\u4F9B\u7D66\u7BA1\u7406\u306E\u624B\u6BB5\u3068\u3057\u3066\u6D3B\u7528\u3057\u307E\u3057\u3087\u3046\u3002")
];
function prepareWarehouse(f, b) {
  f.zones = SUPPLY_ZONES.map((z) => ({ ...z }));
  f.money = 1e3;
  placeTrainingBuildings(f, "B-02", SUPPLY_BUILDINGS.map(([kind, x, y, recipe2]) => [kind, x, y, 0, recipe2]));
  placeTrainingRoutes(f, "B-02", [...SUPPLY_UPSTREAM_ROUTES, [[8, 5], [10, 5]], [[10, 5], [10, 9]], [[8, 13], [10, 13]], [[9, 19], [10, 19]], [[10, 19], [10, 13]], [[10, 13], [10, 9]], [[10, 9], [11, 9]], [[11, 9], [11, 10]]]);
  warmTrainingFactory(f, 1600);
  f.money = 100;
  if (!deploy(b, 0, { name: "\u91CD\u88C5\u6B69\u5175", mods: [] }, 2, 0)) throw Error("B-02: \u5473\u65B9\u30C7\u30FC\u30BF\u306A\u3057");
  b.units[0][2][0].hp = 170;
  for (const c of [1, 2, 3]) if (!deploy(b, 1, { name: "\u8EFD\u88C5\u6B69\u5175", mods: [] }, c, 0)) throw Error("B-02: \u6575\u30C7\u30FC\u30BF\u306A\u3057");
}
__name(prepareWarehouse, "prepareWarehouse");
var createWarehouseSession = /* @__PURE__ */ __name(() => ({ stockBefore: 0, aidOut: false, heavyOut: false, healed: false, finalHealed: false, failed: false, enemyDead: /* @__PURE__ */ new Set(), lastDispatch: 0, lastHP: 170, combatStarted: false }), "createWarehouseSession");
var snapshotWarehouse = /* @__PURE__ */ __name((session2) => ({ ...session2, enemyDead: [...session2.enemyDead] }), "snapshotWarehouse");
var restoreWarehouse = /* @__PURE__ */ __name((snapshot) => ({ ...snapshot, enemyDead: new Set(snapshot.enemyDead), failed: false }), "restoreWarehouse");
var heavyFront = /* @__PURE__ */ __name((b) => [1, 3].every((c) => b.units[0][c][0]?.name === "\u91CD\u88C5\u6B69\u5175" && b.units[0][c][0].hp > 0), "heavyFront");
var handAid = /* @__PURE__ */ __name((f) => f.hand.some((v) => itemName(v) === "\u5FDC\u6025\u51E6\u7F6E"), "handAid");
var match2 = /* @__PURE__ */ __name((b, m, filter) => b?.warehouseMode === m && (filter === void 0 || b.warehouseFilter === filter), "match");
function warehousePulse(f, b, u, s4) {
  const w = warehouse2(f);
  if (!w) return;
  if (w.dispatched > s4.lastDispatch) {
    const out = itemName(beltAt(f, 11, 9)?.item);
    if (match2(w, "type", "support") && out === "\u5FDC\u6025\u51E6\u7F6E") s4.aidOut = true;
    if (match2(w, "name", "\u91CD\u88C5\u6B69\u5175") && out === "\u91CD\u88C5\u6B69\u5175") s4.heavyOut = true;
  }
  s4.lastDispatch = w.dispatched;
  s4.lastHP = b.units[0][2][0]?.hp ?? 0;
  for (const c of [1, 2, 3]) if (b.units[1][c][0]?.hp === 0) s4.enemyDead.add(c);
}
__name(warehousePulse, "warehousePulse");
function warehouseReady(f, c, u, b, s4) {
  const w = warehouse2(f);
  switch (c.split(":")[2]) {
    case "remove":
      return !beltAt(f, W2.x, W2.y) && !buildingAt(f, W2.x, W2.y);
    case "build":
      return w?.rotation === W2.rotation;
    case "open":
      return !!w && u.facilityId === w.id;
    case "pause":
      return match2(w, "paused");
    case "stock":
      return !!w && match2(w, "paused") && (count2(w) > s4.stockBefore || count2(w) >= 100) && names2.every((n) => stock4(w, n) > 0);
    case "space":
      return f.hand.filter((v) => !v).length >= 3;
    case "support":
      return match2(w, "type", "support");
    case "aidout":
      return s4.aidOut;
    case "heavy":
      return match2(w, "name", "\u91CD\u88C5\u6B69\u5175");
    case "heavyout":
      return s4.heavyOut;
    case "resume":
      return match2(w, "name", "\u91CD\u88C5\u6B69\u5175");
    case "resumeReady":
      return match2(w, "name", "\u91CD\u88C5\u6B69\u5175") && w.warehouseCool <= 0;
    case "battle":
      return u.inBattle;
    case "practice":
      return warehouseTasks({ id: "B-02-23" }, f, s4, b, u).every((t) => t.done);
    case "win":
      return s4.enemyDead.size === 3 && s4.finalHealed && [1, 2, 3].every((c2) => b.units[0][c2].some((v) => v?.hp > 0));
    default:
      return false;
  }
}
__name(warehouseReady, "warehouseReady");
function warehouseEnter(st, b, s4) {
  const w = warehouse2(b.factory);
  if (st.id === "B-02-11") s4.stockBefore = count2(w);
  if (st.id === "B-02-14") s4.aidOut = false;
  if (st.id === "B-02-17") s4.heavyOut = false;
  if (st.id === "B-02-24") {
    s4.finalHealed = false;
    s4.combatStarted = false;
  }
  if (st.id === "B-02-25") {
    s4.combatStarted = true;
    b.time = b.ready;
    return false;
  }
  return true;
}
__name(warehouseEnter, "warehouseEnter");
function warehouseAfter(type, name, result2, f, b, s4, p) {
  if (type === "PLAY_CARD" && name === "\u5FDC\u6025\u51E6\u7F6E" && result2.ok && p.target?.team === 0 && p.target.column === 2 && p.target.row === 0) {
    const hp = b.units[0][2][0]?.hp ?? 0;
    if (hp > s4.lastHP) {
      s4.healed = true;
      if (s4.combatStarted) s4.finalHealed = true;
    }
    s4.lastHP = hp;
  }
}
__name(warehouseAfter, "warehouseAfter");
function warehouseCommand(st, type, p, f, b) {
  const id = st.id;
  const w = warehouse2(f);
  if (type === "REMOVE_AT" && !(id === "B-02-04" && p.x === W2.x && p.y === W2.y)) return "\u4ECA\u56DE\u306F\u6307\u5B9A\u3055\u308C\u305F\u30D9\u30EB\u30C8\u3060\u3051\u3092\u64A4\u53BB\u3057\u307E\u3059\u3002";
  if (type === "BUILD_FACILITY" && !(id === "B-02-05" && p.kind === "warehouseSmall" && p.x === W2.x && p.y === W2.y && p.rotation === 0)) return "\u6307\u5B9A\u4F4D\u7F6E\u306B\u53F3\u5411\u304D\u306E\u5C0F\u578B\u5009\u5EAB\u3092\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
  if (["PLACE_BELT", "SELECT_RECIPE", "SET_SHIPPING_GROUPS"].includes(type)) return "\u4ECA\u56DE\u306F\u5009\u5EAB\u306B\u3088\u308B\u51FA\u8377\u7BA1\u7406\u3092\u5B66\u3073\u307E\u3059\u3002";
  if (type === "SET_WAREHOUSE") {
    const n = Number(id.slice(-2));
    if (!w || p.buildingId !== w.id || n < 10) return "\u8AAC\u660E\u306B\u6CBF\u3063\u3066\u5009\u5EAB\u306E\u51FA\u8377\u8A2D\u5B9A\u3092\u5909\u66F4\u3057\u307E\u3057\u3087\u3046\u3002";
    if (n < 23) {
      const permitted = n === 10 || n === 18 ? p.mode === "paused" : n === 13 ? p.mode === "type" : n === 16 ? p.mode === "name" : n === 19 ? p.mode === "name" && p.filter === "\u91CD\u88C5\u6B69\u5175" : false;
      if (!permitted) return "\u3053\u306E\u624B\u9806\u306E\u8AAC\u660E\u306B\u6CBF\u3063\u3066\u51FA\u8377\u8A2D\u5B9A\u3092\u5909\u66F4\u3057\u307E\u3057\u3087\u3046\u3002";
    }
  }
  if (type === "DEPLOY_UNIT" && [1, 3].includes(p.column) && p.row === 0 && itemName(f.hand[p.slot]) !== "\u91CD\u88C5\u6B69\u5175") return "\u5DE6\u53F3\u306E\u524D\u885B\u306F\u91CD\u88C5\u6B69\u5175\u7528\u306B\u7A7A\u3051\u3066\u304A\u304D\u307E\u3057\u3087\u3046\u3002";
  if (type === "SELF_DESTRUCT" && [1, 2, 3].includes(p.column) && p.row === 0) return "\u6F14\u7FD2\u306B\u5FC5\u8981\u306A\u524D\u885B\u306F\u81EA\u58CA\u3067\u304D\u307E\u305B\u3093\u3002";
  return null;
}
__name(warehouseCommand, "warehouseCommand");
function warehouseTasks(st, f, s4, b, u = {}) {
  if (st.id === "B-02-12") return [{ name: "\u624B\u672D\u306B\u7A7A\u304D3\u67A0\u3092\u4F5C\u308B", done: f.hand.filter((v) => !v).length >= 3, children: [{ label: `\u7A7A\u304D ${f.hand.filter((v) => !v).length}/3`, done: f.hand.filter((v) => !v).length >= 3 }] }];
  if (st.id !== "B-02-23" || !b) return [];
  return [{ name: "\u5DE6\u53F3\u306E\u524D\u885B\u306B\u91CD\u88C5\u6B69\u5175\u3092\u914D\u7F6E", done: heavyFront(b), children: [1, 3].map((c) => ({ label: `${c + 1}\u5217\u76EE\u306E\u524D\u885B`, done: b.units[0][c][0]?.name === "\u91CD\u88C5\u6B69\u5175" && b.units[0][c][0].hp > 0 })) }, { name: "\u5FDC\u6025\u51E6\u7F6E\u3092\u78BA\u4FDD", done: handAid(f), children: [{ label: "\u624B\u672D\u306B\u5FDC\u6025\u51E6\u7F6E", done: handAid(f) }] }, { name: "\u6226\u95D8\u753B\u9762\u3078\u623B\u308B", done: !!u.inBattle, children: [{ label: "\u6226\u95D8\u753B\u9762\u3092\u958B\u304F", done: !!u.inBattle }] }];
}
__name(warehouseTasks, "warehouseTasks");
function warehouseGuidance({ step: st, ui: state2, factory: f, battle: b, level, session: s4, selectedGoal, modalVisible }) {
  const id = st.id, w = warehouse2(f), g = guidanceForStep(st);
  const slot2 = /* @__PURE__ */ __name((i) => handFocus(i, { fallback: true }), "slot");
  const close2 = /* @__PURE__ */ __name(() => g(ui("#modalPanel .modal-heading button"), "\u65BD\u8A2D\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002"), "close");
  const factoryScreen = /* @__PURE__ */ __name(() => modalVisible ? close2() : g(ui("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002"), "factoryScreen");
  const battleScreen = /* @__PURE__ */ __name(() => state2.detailVisible ? g(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002") : modalVisible ? close2() : g(ui("#battleButton"), "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u3066\u304F\u3060\u3055\u3044\u3002"), "battleScreen");
  const open = /* @__PURE__ */ __name(() => state2.detailVisible ? g(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002") : state2.inBattle ? factoryScreen() : state2.facilityId === w?.id ? null : modalVisible ? close2() : state2.tool === "belt" ? g(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u3092\u7D42\u4E86\u3057\u3066\u304F\u3060\u3055\u3044\u3002") : state2.tool === "build" && state2.pending ? g(ui("#floatingActions button:last-child"), "\u4EEE\u914D\u7F6E\u3092\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002") : g(wh3, "\u5009\u5EAB\u3092\u30BF\u30C3\u30D7\u3057\u3066\u8A73\u7D30\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002"), "open");
  const picker = /* @__PURE__ */ __name((cls, value, text) => g(ui(globalThis.document?.querySelector?.(`${cls} .game-picker-options:not([hidden])`) ? `${cls} [data-value="${value}"]` : cls), text), "picker");
  const chooseHeavy = /* @__PURE__ */ __name(() => !state2.warehouseNameDraft && w.warehouseMode !== "name" ? picker(".warehouse-mode-select", "name", "\u51FA\u8377\u65B9\u5F0F\u3092\u300C\u30AB\u30FC\u30C9\u540D\u3067\u6307\u5B9A\u300D\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002") : !state2.warehouseSelecting ? g(ui(".warehouse-name-pick"), "\u300C\u30AB\u30FC\u30C9\u3092\u9078\u629E\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002") : g(ui('.warehouse-stock-item[data-warehouse-name="\u91CD\u88C5\u6B69\u5175"] .fcg-card'), "\u5DE6\u5074\u306E\u91CD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u3066\u78BA\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002"), "chooseHeavy");
  const clearHand = /* @__PURE__ */ __name(() => {
    if (!state2.inBattle) return battleScreen();
    if (state2.detailVisible) return g(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002");
    if (state2.supportPending) return g(front3(2), "\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    const aid = f.hand.findIndex((v) => itemName(v) === "\u5FDC\u6025\u51E6\u7F6E");
    const heavy = f.hand.findIndex((v) => itemName(v) === "\u91CD\u88C5\u6B69\u5175");
    if (heavy >= 0 && !heavyFront(b)) return g(slot2(heavy), "\u91CD\u88C5\u6B69\u5175\u30922\u30FB4\u5217\u76EE\u306E\u524D\u885B\u306E\u7A7A\u304D\u3078\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002");
    if (aid >= 0) return g(slot2(aid), "\u5FDC\u6025\u51E6\u7F6E\u3092\u6226\u5834\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3001\u5473\u65B9\u3092\u9078\u3093\u3067\u624B\u672D\u3092\u7A7A\u3051\u307E\u3057\u3087\u3046\u3002");
    const i = f.hand.findIndex(Boolean);
    return g(i < 0 ? ui("#combatHand") : slot2(i), "\u6B69\u5175\u3092\u5473\u65B9\u306E\u7A7A\u304D\u30DE\u30B9\u3078\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6E80\u54E1\u306A\u3089\u4E0D\u8981\u306A\u30E6\u30CB\u30C3\u30C8\u3092\u81EA\u58CA\u3057\u3001\u64A4\u53BB\u3092\u5F85\u3066\u307E\u3059\u3002");
  }, "clearHand");
  if (id === "B-02-04") {
    if (state2.inBattle) return factoryScreen();
    if (modalVisible) return close2();
    if (state2.tool === "belt") return g(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u3092\u7D42\u4E86\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    return g(wh3);
  }
  if (id === "B-02-05") {
    if (state2.inBattle) return factoryScreen();
    if (modalVisible) return close2();
    if (state2.tool !== "build" || state2.kind !== "warehouseSmall") return g(ui('#buildingCards [data-kind="warehouseSmall"]'), "\u4FDD\u7BA1\u30BF\u30D6\u304B\u3089\u5C0F\u578B\u5009\u5EAB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    if (state2.pending?.x !== W2.x || state2.pending?.y !== W2.y) return g(wh3, "\u5149\u3063\u3066\u3044\u308B\u30DE\u30B9\u306B\u4EEE\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    return state2.rotation !== 0 ? g(ui("#floatingActions button:nth-child(2)"), "\u642C\u51FA\u65B9\u5411\u3092\u53F3\u3078\u5408\u308F\u305B\u3066\u304F\u3060\u3055\u3044\u3002") : g(ui("#floatingActions button:first-child"), "\u2713\u3067\u5EFA\u7BC9\u3092\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  if (["B-02-07", "B-02-10", "B-02-13", "B-02-16", "B-02-18", "B-02-19"].includes(id)) {
    const need2 = open();
    if (need2) return need2;
    if (id === "B-02-10" || id === "B-02-18") return picker(".warehouse-mode-select", "paused", "\u51FA\u8377\u65B9\u5F0F\u3092\u300C\u51FA\u8377\u505C\u6B62\u300D\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    if (id === "B-02-13") return w.warehouseMode !== "type" ? picker(".warehouse-mode-select", "type", "\u51FA\u8377\u65B9\u5F0F\u3092\u300C\u7A2E\u985E\u3067\u6307\u5B9A\u300D\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002") : picker(".warehouse-type-select", "support", "\u51FA\u8377\u3059\u308B\u7A2E\u985E\u3092\u300C\u88DC\u52A9\u300D\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    if (id === "B-02-16") return chooseHeavy();
    if (id === "B-02-19") return g(ui(".warehouse-resume"), "\u524D\u306E\u6761\u4EF6\u3067\u51FA\u8377\u518D\u958B\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  if (id === "B-02-11") return open() || g(ui(".warehouse-stock-list"), count2(w) >= 100 ? "\u5009\u5EAB\u304C\u6E80\u676F\u306B\u306A\u308A\u307E\u3057\u305F\u3002\u51FA\u8377\u505C\u6B62\u4E2D\u3082\u30AB\u30FC\u30C9\u304C\u84C4\u7A4D\u3055\u308C\u3001\u5BB9\u91CF\u306B\u9054\u3059\u308B\u3068\u642C\u5165\u3082\u6B62\u307E\u308A\u307E\u3059\u3002" : st.text);
  if (["B-02-14", "B-02-17"].includes(id)) {
    const done = id === "B-02-14" ? s4.aidOut : s4.heavyOut;
    if (done) return g(state2.inBattle ? ui("#combatHand") : modalVisible ? ui(".warehouse-stock-list") : wh3, "\u6307\u5B9A\u3057\u305F\u30AB\u30FC\u30C9\u306E\u642C\u51FA\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3057\u305F\u3002");
    if (f.hand.every(Boolean) && beltAt(f, 11, 9)?.item) return clearHand();
    return state2.inBattle ? factoryScreen() : modalVisible ? g(ui(".warehouse-settings"), "\u642C\u51FA\u3092\u5F85\u3061\u307E\u3057\u3087\u3046\u3002\u8A2D\u5B9A\u5909\u66F4\u5F8C\u306F3\u79D2\u306E\u5F85\u6A5F\u304C\u3042\u308A\u307E\u3059\u3002") : g(wh3);
  }
  if (id === "B-02-12") return level ? clearHand() : g(null);
  if (id === "B-02-20") return open() || g(ui(".warehouse-settings"));
  if (id === "B-02-21") return state2.inBattle ? g(null) : battleScreen();
  if (id === "B-02-25" && s4.enemyDead.size === 3 && !s4.finalHealed) {
    if (state2.supportPending) return g(front3(2), "\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u3066\u56DE\u5FA9\u3057\u307E\u3057\u3087\u3046\u3002");
    const i = f.hand.findIndex((v) => itemName(v) === "\u5FDC\u6025\u51E6\u7F6E");
    return i >= 0 ? state2.inBattle ? g(slot2(i), "\u6575\u3092\u6483\u7834\u3057\u307E\u3057\u305F\u3002\u6700\u5F8C\u306B\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u3092\u56DE\u5FA9\u3057\u307E\u3057\u3087\u3046\u3002") : battleScreen() : g(null, "\u6575\u3092\u6483\u7834\u3057\u307E\u3057\u305F\u3002\u5009\u5EAB\u304B\u3089\u5FDC\u6025\u51E6\u7F6E\u3092\u4F9B\u7D66\u3057\u3001\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u3092\u56DE\u5FA9\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  if (id === "B-02-23") {
    if (!level) return g(null);
    if (state2.detailVisible) return g(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002");
    if (state2.supportPending) return g(front3(2), "\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u3092\u56DE\u5FA9\u3057\u307E\u3057\u3087\u3046\u3002");
    const needHeavy = !heavyFront(b), wantHeavy = needHeavy && (selectedGoal !== "\u5FDC\u6025\u51E6\u7F6E\u3092\u78BA\u4FDD" || handAid(f));
    if (wantHeavy) {
      const i = f.hand.findIndex((v) => itemName(v) === "\u91CD\u88C5\u6B69\u5175");
      if (i >= 0) return state2.inBattle ? g(slot2(i), "\u91CD\u88C5\u6B69\u5175\u30922\u30FB4\u5217\u76EE\u306E\u524D\u885B\u3078\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002") : battleScreen();
    }
    if (!wantHeavy && handAid(f)) return state2.inBattle ? g(null, "\u6E96\u5099\u304C\u6574\u3044\u307E\u3057\u305F\u3002\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002") : battleScreen();
    const correct = wantHeavy ? match2(w, "name", "\u91CD\u88C5\u6B69\u5175") : match2(w, "type", "support");
    if (correct && f.hand.every(Boolean)) return clearHand();
    const need2 = open();
    if (need2) return need2;
    if (wantHeavy) return correct ? g(ui(".warehouse-settings"), "\u91CD\u88C5\u6B69\u5175\u306E\u642C\u51FA\u3092\u5F85\u3061\u307E\u3057\u3087\u3046\u3002") : chooseHeavy();
    return !correct ? w.warehouseMode !== "type" ? picker(".warehouse-mode-select", "type", "\u7A2E\u985E\u6307\u5B9A\u306B\u5909\u66F4\u3057\u307E\u3057\u3087\u3046\u3002") : picker(".warehouse-type-select", "support", "\u88DC\u52A9\u30AB\u30FC\u30C9\u3092\u9078\u3073\u307E\u3057\u3087\u3046\u3002") : g(ui(".warehouse-settings"), "\u5FDC\u6025\u51E6\u7F6E\u306E\u642C\u51FA\u3092\u5F85\u3061\u307E\u3057\u3087\u3046\u3002");
  }
  return null;
}
__name(warehouseGuidance, "warehouseGuidance");

// src/advanced-logistics-training.js
var a6 = /* @__PURE__ */ __name((n, text, focus2 = null, kind = "next", check = null) => courseStep("B-01", "logistics", n, text, focus2, kind, check), "a");
var ally3 = { type: "battle", team: 0, col: 2, row: 0 };
var LOGISTICS_STEPS = [
  a6(1, "\u6226\u95D8\u306B\u5FC5\u8981\u306A\u30AB\u30FC\u30C9\u3092\u5B89\u5B9A\u3057\u3066\u4F9B\u7D66\u3059\u308B\u65B9\u6CD5\u3092\u5B66\u3073\u307E\u3057\u3087\u3046\u3002\u307E\u305A\u306F\u6226\u95D8\u306E\u69D8\u5B50\u3092\u898B\u3066\u307F\u307E\u3059\u3002"),
  a6(2, "\u6575\u306E\u7A81\u6483\u73ED\u304C\u91CD\u88C5\u6B69\u5175\u3092\u653B\u6483\u3057\u307E\u3059\u3002HP\u306E\u5909\u5316\u3092\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", ally3, "observe", "damage"),
  a6(3, "\u91CD\u88C5\u6B69\u5175\u306EHP\u304C\u6E1B\u308A\u307E\u3057\u305F\u3002\u3053\u3093\u306A\u6642\u306F\u5473\u65B9\u3092\u56DE\u5FA9\u3059\u308B\u300C\u5FDC\u6025\u51E6\u7F6E\u300D\u304C\u5F79\u7ACB\u3061\u307E\u3059\u3002", ally3),
  a6(4, "\u3057\u304B\u3057\u624B\u672D\u306F\u8EFD\u88C5\u6B69\u5175\u3060\u3051\u3067\u6E80\u676F\u3067\u3059\u3002\u5FDC\u6025\u51E6\u7F6E\u304C\u5C4A\u3044\u3066\u3044\u306A\u3044\u7406\u7531\u3092\u8ABF\u3079\u307E\u3057\u3087\u3046\u3002", ui("#combatHand")),
  a6(5, "\u5DE5\u696D\u753B\u9762\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002\u6226\u95D8\u306F\u4E00\u6642\u505C\u6B62\u3057\u307E\u3059\u3002", ui("#battleButton"), "act", "factory"),
  a6(6, "\u88DC\u52A9\u5DE5\u5834\u3067\u306F\u5FDC\u6025\u51E6\u7F6E\u3092\u88FD\u9020\u3057\u3066\u3044\u307E\u3059\u304C\u3001\u5B8C\u6210\u30AB\u30FC\u30C9\u304C\u51FA\u8377\u53E3\u306E\u624B\u524D\u3067\u6B62\u307E\u3063\u3066\u3044\u307E\u3059\u3002", cell(7, 4, 3, 2)),
  a6(7, "\u51FA\u8377\u53E3\u306E\u8B66\u544A\u306F\u624B\u672D\u6E80\u676F\u3092\u793A\u3057\u3066\u3044\u307E\u3059\u3002", cell(11, 11, 2, 2)),
  a6(8, "\u4F9B\u7D66\u67A0\u3092\u5206\u3051\u308C\u3070\u3001\u8EFD\u88C5\u6B69\u5175\u3067\u624B\u672D\u304C\u57CB\u307E\u3063\u3066\u3082\u5FDC\u6025\u51E6\u7F6E\u3092\u53D7\u3051\u53D6\u308C\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3059\u3002", cell(11, 11, 2, 2)),
  a6(9, "\u4E2D\u592E\u306E\u51FA\u8377\u53E3\u3092\u30BF\u30C3\u30D7\u3057\u3066\u8A2D\u5B9A\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002", cell(11, 11, 2, 2), "act", "editor"),
  a6(10, "\u51FA\u8377\u53E3\u306F4\u30DE\u30B9\u3002\u305D\u308C\u305E\u308C\u624B\u672D2\u67A0\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002\u3064\u306A\u304C\u3063\u305F\u533A\u753B\u3067\u306F\u624B\u672D\u67A0\u3092\u5171\u6709\u3057\u307E\u3059\u3002", ui(".shipping-editor")),
  a6(11, "\u5DE6\u53F3\u306E\u7E26\u65B9\u5411\u306E\u5883\u754C\u3092\u30BF\u30C3\u30D7\u3057\u3001\u4E0A\u4E0B\u306B\u5206\u3051\u3066\u304F\u3060\u3055\u3044\u30021\u304B\u6240\u3060\u3051\u3067\u306F\u307E\u3060\u3064\u306A\u304C\u3063\u3066\u3044\u307E\u3059\u3002", ui(".shipping-editor"), "act", "draft"),
  a6(12, "\u4E0A\u4E0B\u306B\u5206\u304B\u308C\u307E\u3057\u305F\u3002\u300C\u3053\u306E\u533A\u753B\u3067\u6C7A\u5B9A\u300D\u3092\u62BC\u3057\u307E\u3057\u3087\u3046\u3002", ui(".shipping-modal .modal-actions .primary"), "act", "split"),
  a6(13, "\u4E0A\u5074\u306F\u624B\u672D1\u301C4\u3001\u4E0B\u5074\u306F5\u301C8\u3067\u3059\u3002\u30AB\u30FC\u30C9\u306E\u7A2E\u985E\u3067\u306F\u306A\u304F\u642C\u5165\u5148\u3067\u6C7A\u307E\u308A\u307E\u3059\u3002\u65E2\u5B58\u306E\u624B\u672D\u306F\u79FB\u52D5\u3057\u307E\u305B\u3093\u3002"),
  a6(14, "\u6226\u95D8\u753B\u9762\u306B\u623B\u308A\u307E\u3057\u3087\u3046\u3002", ui("#battleButton"), "act", "battle"),
  a6(15, "\u624B\u672D1\u301C4\u306E\u8EFD\u88C5\u6B69\u5175\u3092\u4E2D\u592E\u4EE5\u5916\u306E\u7A7A\u304D\u30DE\u30B9\u306B\u914D\u7F6E\u3057\u3001\u5FDC\u6025\u51E6\u7F6E\u306E\u4F9B\u7D66\u67A0\u3092\u7A7A\u3051\u307E\u3057\u3087\u3046\u3002\u624B\u672D5\u301C8\u306E\u8EFD\u88C5\u6B69\u5175\u306F\u7DAD\u6301\u3057\u3066\u304F\u3060\u3055\u3044\u3002", null, "observe", "clear"),
  a6(16, "\u524D\u534A4\u67A0\u306B\u5FDC\u6025\u51E6\u7F6E\u304C\u5C4A\u304D\u307E\u3057\u305F\u3002\u5F8C\u534A\u306E\u8EFD\u88C5\u6B69\u5175\u304C\u6E80\u676F\u3067\u3082\u4F9B\u7D66\u3067\u304D\u307E\u3059\u3002", ui("#combatHand")),
  a6(17, "\u624B\u672D\u306E\u5FDC\u6025\u51E6\u7F6E\u3092\u30BF\u30C3\u30D7\u3057\u3066\u8A73\u7D30\u3092\u958B\u304D\u307E\u3057\u3087\u3046\u3002", null, "act", "detail"),
  a6(18, "\u52B9\u679C\u30FB\u8AAC\u660E\u3092\u898B\u307E\u3057\u3087\u3046\u3002\u751F\u5B58\u4E2D\u306E\u5473\u65B91\u4F53\u309250\u56DE\u5FA9\u3057\u307E\u3059\u3002\u8CC7\u6750\u8ABF\u9054\u3068\u306F\u9055\u3044\u3001\u5BFE\u8C61\u3092\u6307\u5B9A\u3057\u307E\u3059\u3002", ui("#cardDetailPanel .card-detail-effect")),
  a6(19, "\u8A73\u7D30\u3092\u9589\u3058\u3001\u5FDC\u6025\u51E6\u7F6E\u3092\u6226\u5834\u4E2D\u592E\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u96E2\u3057\u3001\u91CD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", null, "act", "heal"),
  a6(20, "\u91CD\u88C5\u6B69\u5175\u306EHP\u304C\u56DE\u5FA9\u3057\u307E\u3057\u305F\u3002\u88DC\u52A9\u30AB\u30FC\u30C9\u306F\u6226\u6CC1\u306B\u5FDC\u3058\u3066\u4F7F\u7528\u3057\u307E\u3057\u3087\u3046\u3002", ally3),
  a6(21, "\u4F7F\u7528\u3057\u305F\u67A0\u306B\u5FDC\u6025\u51E6\u7F6E\u304C\u518D\u3073\u88DC\u5145\u3055\u308C\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002", ui("#combatHand"), "observe", "refill"),
  a6(22, "\u6226\u95D8\u3092\u518D\u958B\u3057\u307E\u3059\u3002\u91CD\u88C5\u6B69\u5175\u306EHP\u304C50\u4EE5\u4E0A\u6E1B\u3063\u305F\u3089\u5FDC\u6025\u51E6\u7F6E\u3092\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002\u56DE\u5FA9\u306F\u8907\u6570\u56DE\u5FC5\u8981\u3067\u3059\u3002\u5931\u6557\u3057\u3066\u3082\u3053\u3053\u304B\u3089\u518D\u6311\u6226\u3067\u304D\u307E\u3059\u3002"),
  a6(23, "\u91CD\u88C5\u6B69\u5175\u3092\u56DE\u5FA9\u3057\u306A\u304C\u3089\u7A81\u6483\u73ED\u3092\u6483\u7834\u3057\u307E\u3057\u3087\u3046\u3002", ally3, "observe", "win"),
  a6(24, "\u51FA\u8377\u533A\u753B\u3092\u5206\u5272\u3059\u308C\u3070\u3001\u5FC5\u8981\u306A\u30AB\u30FC\u30C9\u3092\u5B89\u5B9A\u3057\u3066\u4F9B\u7D66\u3067\u304D\u307E\u3059\u3002\u6226\u6CC1\u306B\u5FDC\u3058\u305F\u4F9B\u7D66\u3068\u88DC\u52A9\u30AB\u30FC\u30C9\u306E\u6D3B\u7528\u3092\u610F\u8B58\u3057\u307E\u3057\u3087\u3046\u3002")
];
function prepareLogistics(f, b) {
  f.zones = [{ kind: "chem", x: 2, y: 4 }, { kind: "iron", x: 2, y: 16 }, { kind: "copper", x: 18, y: 3 }, { kind: "oil", x: 18, y: 18 }];
  f.money = 1e3;
  placeTrainingBuildings(f, "B-01", [["chem", 2, 4], ["smelter", 5, 4, "medicine"], ["support", 7, 4, "card_7_support"], ["iron", 2, 16], ["infantry", 6, 16, "card_2_infantry"]].map(([kind, x, y, recipe2]) => [kind, x, y, 0, recipe2]));
  placeTrainingRoutes(f, "B-01", [[[3, 4], [5, 4]], [[5, 4], [7, 4]], [[9, 5], [11, 5]], [[11, 5], [11, 10]], [[3, 16], [6, 16]], [[8, 17], [12, 17]], [[12, 17], [12, 13]]]);
  f.hand = Array.from({ length: 8 }, () => ({ name: "\u8EFD\u88C5\u6B69\u5175", mods: [] }));
  warmTrainingFactory(f, 1200);
  f.money = 100;
  if (!deploy(b, 0, { name: "\u91CD\u88C5\u6B69\u5175", mods: [] }, 2, 0) || !deploy(b, 1, { name: "\u7A81\u6483\u73ED", mods: [] }, 2, 0)) throw Error("B-01: \u6226\u95D8\u30C7\u30FC\u30BF\u304C\u3042\u308A\u307E\u305B\u3093");
}
__name(prepareLogistics, "prepareLogistics");
var createLogisticsSession = /* @__PURE__ */ __name(() => ({ hits: 0, healed: false, shipmentBefore: 0, failed: false }), "createLogisticsSession");
var aidCount = /* @__PURE__ */ __name((f) => f.hand.slice(0, 4).filter((v) => itemName(v) === "\u5FDC\u6025\u51E6\u7F6E").length, "aidCount");
var split = /* @__PURE__ */ __name((f) => f.shippingGroups.length === 2 && f.shippingGroups.some((g) => g.length === 2 && g.includes(0) && g.includes(1)) && f.shippingGroups.some((g) => g.length === 2 && g.includes(2) && g.includes(3)), "split");
function logisticsReady(f, c, u, b, s4) {
  switch (c.split(":")[2]) {
    case "damage":
      return s4.hits >= 4;
    case "factory":
      return !u.inBattle;
    case "editor":
      return !!u.shippingOpen;
    case "draft":
      return u.shippingDraft === true;
    case "split":
      return split(f) && !u.shippingOpen;
    case "battle":
      return u.inBattle;
    case "clear":
      return logisticsTasks({ id: "B-01-15" }, f).every((t) => t.done);
    case "detail":
      return u.detailVisible && u.detailPath?.at(-1) === "\u5FDC\u6025\u51E6\u7F6E";
    case "heal":
      return s4.healed;
    case "refill":
      return aidCount(f) === 4 && f.shipped.length > s4.shipmentBefore;
    case "win":
      return !s4.failed && b.units[1][2][0]?.hp === 0 && b.units[0][2][0]?.hp > 0;
    default:
      return false;
  }
}
__name(logisticsReady, "logisticsReady");
function logisticsEnter(step2, b, s4) {
  if (step2.id === "B-01-02") {
    b.time = b.ready;
    return false;
  }
  if (step2.id === "B-01-23") return false;
  return true;
}
__name(logisticsEnter, "logisticsEnter");
function logisticsEffect(e2, s4) {
  if (e2.kind === "damage" && e2.source.team === 1 && e2.target.team === 0 && e2.target.column === 2 && e2.target.row === 0) s4.hits++;
}
__name(logisticsEffect, "logisticsEffect");
function logisticsAfter(type, name, result2, f, b, s4, payload) {
  if (type === "PLAY_CARD" && name === "\u5FDC\u6025\u51E6\u7F6E" && result2.ok && payload?.target?.team === 0 && payload.target.column === 2 && payload.target.row === 0) {
    s4.healed = true;
    s4.shipmentBefore = f.shipped.length;
  }
}
__name(logisticsAfter, "logisticsAfter");
function logisticsCommand(step2, type, p, f, b) {
  if (type === "SELF_DESTRUCT") return "\u6F14\u7FD2\u4E2D\u306F\u81EA\u58CA\u3067\u304D\u307E\u305B\u3093\u3002";
  if (["BUILD_FACILITY", "REMOVE_AT", "PLACE_BELT", "SELECT_RECIPE", "SET_WAREHOUSE"].includes(type)) return "\u4ECA\u56DE\u306F\u5B8C\u6210\u6E08\u307F\u306E\u751F\u7523\u30E9\u30A4\u30F3\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002";
  if (type === "SET_SHIPPING_GROUPS" && step2.id !== "B-01-12") return "\u533A\u753B\u8A2D\u5B9A\u306F\u8AAC\u660E\u306B\u6CBF\u3063\u3066\u5909\u66F4\u3057\u307E\u3057\u3087\u3046\u3002";
  if (type === "SET_SHIPPING_GROUPS" && !split({ shippingGroups: p.groups || [] })) return "\u4E0A\u4E0B2\u533A\u753B\u306B\u5206\u3051\u3066\u304F\u3060\u3055\u3044\u3002";
  if (type === "DEPLOY_UNIT" && (step2.id !== "B-01-15" || p.slot >= 4 || p.column === 2)) return "\u624B\u672D1\u301C4\u306E\u6B69\u5175\u3092\u4E2D\u592E\u4EE5\u5916\u306E\u7A7A\u304D\u30DE\u30B9\u3078\u914D\u7F6E\u3057\u307E\u3057\u3087\u3046\u3002";
  if (type === "PLAY_CARD" && (!["B-01-19", "B-01-23"].includes(step2.id) || itemName(f.hand[p.slot]) !== "\u5FDC\u6025\u51E6\u7F6E" || p.target && (p.target.team !== 0 || p.target.column !== 2 || p.target.row !== 0))) return "\u5FDC\u6025\u51E6\u7F6E\u306F\u8AAC\u660E\u306B\u6CBF\u3063\u3066\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u306B\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002";
  return null;
}
__name(logisticsCommand, "logisticsCommand");
function logisticsTasks(step2, f) {
  if (step2.id !== "B-01-15") return [];
  return [{ name: "\u524D\u534A4\u67A0\u306E\u6B69\u5175\u3092\u914D\u7F6E", done: f.hand.slice(0, 4).every((v) => itemName(v) !== "\u8EFD\u88C5\u6B69\u5175"), children: Array.from({ length: 4 }, (_, i) => ({ label: `\u624B\u672D${i + 1}\u306E\u6574\u7406`, done: itemName(f.hand[i]) !== "\u8EFD\u88C5\u6B69\u5175" })) }, { name: "\u5FDC\u6025\u51E6\u7F6E\u306E\u4F9B\u7D66", done: aidCount(f) === 4, children: Array.from({ length: 4 }, (_, i) => ({ label: `\u624B\u672D${i + 1}\u306B\u5FDC\u6025\u51E6\u7F6E`, done: itemName(f.hand[i]) === "\u5FDC\u6025\u51E6\u7F6E" })) }, { name: "\u5F8C\u534A4\u67A0\u306E\u7DAD\u6301", done: f.hand.slice(4).every((v) => itemName(v) === "\u8EFD\u88C5\u6B69\u5175"), children: Array.from({ length: 4 }, (_, i) => ({ label: `\u624B\u672D${i + 5}\u306B\u8EFD\u88C5\u6B69\u5175`, done: itemName(f.hand[i + 4]) === "\u8EFD\u88C5\u6B69\u5175" })) }];
}
__name(logisticsTasks, "logisticsTasks");
function logisticsGuidance({ step: step2, ui: state2, factory: factory2, level, inBattle }) {
  const id = step2.id;
  const g = guidanceForStep(step2);
  const slot2 = /* @__PURE__ */ __name((i) => handFocus(i, { fallback: true }), "slot");
  if (id === "B-01-09" && state2.tool !== "inspect") return g(ui("#belts"), "\u901A\u5E38\u30E2\u30FC\u30C9\u306B\u623B\u308A\u3001\u51FA\u8377\u53E3\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
  if (["B-01-11", "B-01-12"].includes(id) && !state2.shippingOpen) return g(cell(11, 11, 2, 2), "\u51FA\u8377\u53E3\u3092\u3082\u3046\u4E00\u5EA6\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
  if (["B-01-11", "B-01-12"].includes(id) && !state2.shippingDraft) {
    const restore = [0, 2].find((i) => state2.shippingEdges?.[i] === false);
    if (restore !== void 0) return g(ui(`.boundary[data-shipping-edge="${restore}"]`), "\u6A2A\u65B9\u5411\u306E\u5883\u754C\u306F\u3064\u306A\u304E\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    const edge2 = state2.shippingEdges?.[1] ? 1 : state2.shippingEdges?.[3] ? 3 : null;
    return g(edge2 === null ? ui(".shipping-editor") : ui(`.boundary[data-shipping-edge="${edge2}"]`));
  }
  if (id === "B-01-15") {
    if (!level) return g(null);
    const i = factory2.hand.slice(0, 4).findIndex((v) => itemName(v) === "\u8EFD\u88C5\u6B69\u5175");
    return g(i < 0 ? ui("#combatHand") : slot2(i));
  }
  if (id === "B-01-17") return g(slot2(factory2.hand.findIndex((v) => itemName(v) === "\u5FDC\u6025\u51E6\u7F6E")));
  if (id === "B-01-19") {
    if (state2.detailVisible) return g(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002");
    if (state2.supportPending) return g(ally3, "\u4E2D\u592E\u306E\u91CD\u88C5\u6B69\u5175\u3092\u30BF\u30C3\u30D7\u3057\u3066\u56DE\u5FA9\u3057\u307E\u3057\u3087\u3046\u3002");
    return g(slot2(factory2.hand.findIndex((v) => itemName(v) === "\u5FDC\u6025\u51E6\u7F6E")), "\u5FDC\u6025\u51E6\u7F6E\u3092\u6226\u5834\u4E2D\u592E\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u96E2\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  return null;
}
__name(logisticsGuidance, "logisticsGuidance");

// src/tutorial-final-config.js
var FINAL_TRAINING = Object.freeze({ column: 1, row: 1, enemy: "\u8EFD\u88C5\u6B69\u5175", headquartersHP: 400 });
var living2 = /* @__PURE__ */ __name((unit3) => !!unit3 && unit3.hp > 0, "living");
function openEnemyColumn(battle3) {
  return battle3.units[1].findIndex((column) => !column.some(living2));
}
__name(openEnemyColumn, "openEnemyColumn");
function startFinalExercise(battle3) {
  battle3.maxHealth = FINAL_TRAINING.headquartersHP;
  battle3.health = [battle3.maxHealth, battle3.maxHealth];
}
__name(startFinalExercise, "startFinalExercise");

// src/tutorial-steps.js
var TRAINING_ZONES = Object.freeze([
  { id: 0, x: 2, y: 4, kind: "iron", resource: "\u9244\u9271\u77F3" },
  { id: 1, x: 2, y: 17, kind: "chem", resource: "\u5316\u5B66\u8CC7\u6E90" },
  { id: 2, x: 18, y: 3, kind: "copper", resource: "\u9285\u9271\u77F3" },
  { id: 3, x: 18, y: 18, kind: "oil", resource: "\u539F\u6CB9" }
]);
var FIRST_BELTS = Object.freeze([
  { id: "iron-input", from: [3, 4], to: [6, 4], cells: [[4, 4], [5, 4]] },
  { id: "support-output", from: [8, 5], to: [10, 5], cells: [[9, 5], [10, 5]] },
  { id: "downward", from: [10, 5], to: [10, 10], cells: [[10, 6], [10, 7], [10, 8], [10, 9], [10, 10]] },
  { id: "shipping", from: [10, 10], to: [11, 10], cells: [[11, 10]] }
]);
var selected = /* @__PURE__ */ __name((t) => ({ type: "ui", selector: `#buildingCards [data-kind="${t}"]` }), "selected");
var WAREHOUSE_BELTS = Object.freeze([
  { id: "mine-to-infantry-vertical", from: [3, 5], to: [3, 12], cells: [[3, 6], [3, 7], [3, 8], [3, 9], [3, 10], [3, 11], [3, 12]] },
  { id: "mine-to-infantry-horizontal", from: [3, 12], to: [6, 12], cells: [[4, 12], [5, 12]] },
  { id: "infantry-output", from: [8, 13], to: [10, 13], cells: [[9, 13], [10, 13]] },
  { id: "infantry-to-warehouse", from: [10, 13], to: [10, 10], cells: [[10, 12], [10, 11]] }
]);
var HEAVY_BELTS = Object.freeze([
  { id: "chemical-vertical", from: [3, 17], to: [3, 13], cells: [[3, 16], [3, 15], [3, 14], [3, 13]] },
  { id: "chemical-input", from: [3, 13], to: [4, 13], cells: [[3, 13]] },
  { id: "gunpowder-output", from: [4, 13], to: [6, 13], cells: [[5, 13]] }
]);
var INTRO_STEPS = [
  S("01-01", 1, "\u3053\u306E\u30B2\u30FC\u30E0\u3067\u306F\u3001\u5DE5\u5834\u3067\u30AB\u30FC\u30C9\u3092\u4F5C\u308A\u3001\u305D\u306E\u30AB\u30FC\u30C9\u3067\u6226\u3044\u307E\u3059\u3002\u307E\u305A\u753B\u9762\u306E\u898B\u65B9\u3092\u899A\u3048\u307E\u3057\u3087\u3046\u3002", null),
  S("01-02", 1, "\u3053\u306E\u30DE\u30B9\u76EE\u304C\u5DE5\u5834\u3067\u3059\u3002\u65BD\u8A2D\u3092\u5EFA\u3066\u3001\u30D9\u30EB\u30C8\u3067\u7D20\u6750\u3084\u30AB\u30FC\u30C9\u3092\u904B\u3073\u307E\u3059\u3002", ui("#board")),
  S("01-03", 1, "\u4E2D\u592E\u306E\u9752\u3044\u533A\u753B\u306F\u51FA\u8377\u53E3\u3067\u3059\u3002\u5B8C\u6210\u3057\u305F\u30AB\u30FC\u30C9\u3092\u3053\u3053\u307E\u3067\u904B\u3076\u3068\u3001\u6226\u95D8\u753B\u9762\u306E\u624B\u672D\u306B\u52A0\u308F\u308A\u307E\u3059\u3002", cell(11, 11, 2, 2)),
  S("01-04", 1, "\u5DE6\u306E\u8336\u8272\u3044\u533A\u753B\u304C\u9244\u9271\u77F3\u30BE\u30FC\u30F3\u3067\u3059\u3002\u6700\u521D\u306E\u30AB\u30FC\u30C9\u306E\u6750\u6599\u3092\u63A1\u96C6\u3067\u304D\u307E\u3059\u3002", cell(2, 4, 2, 2)),
  S("01-05", 1, "\u5DE6\u4E0B\u306E\u533A\u753B\u306F\u5316\u5B66\u8CC7\u6E90\u30BE\u30FC\u30F3\u3067\u3059\u3002\u5F8C\u3067\u706B\u85AC\u3092\u4F5C\u308B\u3068\u304D\u306B\u4F7F\u3044\u307E\u3059\u3002", cell(2, 17, 2, 2)),
  S("01-06", 1, "\u53F3\u4E0A\u306F\u9285\u9271\u77F3\u30BE\u30FC\u30F3\u3067\u3059\u3002\u4ECA\u306F\u5834\u6240\u3060\u3051\u899A\u3048\u3066\u304A\u304D\u307E\u3057\u3087\u3046\u3002", cell(18, 3, 2, 2)),
  S("01-07", 1, "\u53F3\u4E0B\u306F\u539F\u6CB9\u30BE\u30FC\u30F3\u3067\u3059\u3002\u8CC7\u6E90\u306B\u3088\u3063\u3066\u5EFA\u3066\u3089\u308C\u308B\u63A1\u96C6\u65BD\u8A2D\u304C\u7570\u306A\u308A\u307E\u3059\u3002", cell(18, 18, 2, 2)),
  S("01-08", 1, "\u300C\u5EFA\u7BC9\u8CC7\u6750\u300D\u306F\u65BD\u8A2D\u3092\u5EFA\u3066\u308B\u305F\u3081\u306B\u5FC5\u8981\u3067\u3059\u3002\u65BD\u8A2D\u3092\u5EFA\u3066\u308B\u3068\u6E1B\u308A\u3001\u8DB3\u308A\u306A\u3044\u3068\u5EFA\u7BC9\u3067\u304D\u307E\u305B\u3093\u3002", ui("#money")),
  S("01-09", 1, "\u5EFA\u7BC9\u8CC7\u6750\u306F\u6642\u9593\u304C\u7D4C\u3064\u3068\u5C11\u3057\u305A\u3064\u5897\u3048\u307E\u3059\u3002\u305F\u3060\u3057\u3001\u305D\u308C\u3060\u3051\u3067\u306F\u5DE5\u5834\u3092\u7D20\u65E9\u304F\u62E1\u5F35\u3067\u304D\u307E\u305B\u3093\u3002", ui("#money")),
  S("01-10", 1, "\u6226\u95D8\u524D\u306E\u6E96\u5099\u6642\u9593\u306F\u901A\u5E385\u5206\u3067\u3059\u3002\u6F14\u7FD2\u3067\u306F\u6B8B\u308A5\u79D2\u3067\u6B62\u307E\u308B\u306E\u3067\u3001\u7126\u3089\u305A\u5DE5\u5834\u3092\u4F5C\u3063\u3066\u304F\u3060\u3055\u3044\u3002", ui("#battleButton")),
  S("01-11", 1, "\u307E\u305A\u306F\u8CC7\u6750\u3092\u5897\u3084\u305B\u308B\u300C\u8CC7\u6750\u8ABF\u9054\u300D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002\u4F7F\u3046\u3068\u5EFA\u7BC9\u8CC7\u6750\u304C25\u5897\u3048\u308B\u3001\u5E8F\u76E4\u306B\u304A\u3059\u3059\u3081\u306E\u88DC\u52A9\u30AB\u30FC\u30C9\u3067\u3059\u3002", ui("#money")),
  S("02-01", 2, "\u753B\u9762\u4E0B\u306E\u5EFA\u7BC9\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u300C\u63A1\u96C6\u300D\u30BF\u30D6\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui('.tab[data-category="gather"]'), "act", "tab:gather"),
  S("02-02", 2, "\u4E00\u89A7\u306E\u300C\u9244\u9271\u77F3\u63A1\u96C6\u300D\uFF08\u8CC7\u675012\uFF09\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", selected("iron"), "act", "select:iron", ["\u300C\u63A1\u96C6\u300D\u30BF\u30D6\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", "\u9244\u9271\u77F3\u63A1\u96C6\u306E\u540D\u524D\u304C\u3042\u308B\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002"]),
  S("02-03", 2, "\u5149\u3063\u3066\u3044\u308B\u9244\u9271\u77F3\u30BE\u30FC\u30F3\u306E\u5DE6\u4E0A\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u534A\u900F\u660E\u306E\u65BD\u8A2D\u304C\u4EEE\u914D\u7F6E\u3055\u308C\u307E\u3059\u3002", cell(2, 4, 2, 2), "act", "pending:iron", ["\u9244\u9271\u77F3\u30BE\u30FC\u30F3\u3092\u63A2\u3057\u307E\u3057\u3087\u3046\u3002", "\u307E\u3060\u5EFA\u7BC9\u306F\u5B8C\u4E86\u3057\u307E\u305B\u3093\u3002\u307E\u305A\u76E4\u9762\u306E\u5DE6\u4E0A\u5074\u306E\u9244\u9271\u77F3\u30BE\u30FC\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002"]),
  S("02-04", 2, "\u65BD\u8A2D\u304C\u30BE\u30FC\u30F3\u5185\u306B\u53CE\u307E\u3063\u3066\u3044\u308B\u306E\u3092\u78BA\u8A8D\u3057\u3001\u6D6E\u3044\u3066\u3044\u308B\u300C\u2713\u300D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u5EFA\u7BC9\u3092\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#floatingActions"), "act", "placed:iron"),
  S("02-05", 2, "\u63A1\u96C6\u65BD\u8A2D\u304C\u5B8C\u6210\u3057\u307E\u3057\u305F\u3002\u9244\u9271\u77F3\u3092\u30AB\u30FC\u30C9\u306B\u5909\u3048\u308B\u306B\u306F\u3001\u3055\u3089\u306B\u5DE5\u5834\u304C\u5FC5\u8981\u3067\u3059\u3002", cell(2, 4, 2, 2)),
  S("02-06", 2, "\u5EFA\u7BC9\u30E1\u30CB\u30E5\u30FC\u306E\u300C\u30AB\u30FC\u30C9\u88FD\u9020\u300D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui('.tab[data-category="factory"]'), "act", "tab:factory"),
  S("02-07", 2, "\u300C\u88DC\u52A9\u30FB\u8ECD\u9700\u5DE5\u5834\u300D\uFF08\u8CC7\u675050\uFF09\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", selected("support"), "act", "select:support"),
  S("02-08", 2, "\u5149\u3063\u3066\u3044\u308B\u7BC4\u56F2\u306E\u5DE6\u4E0A\u306E\u30DE\u30B9\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5DE5\u5834\u306E\u4EEE\u914D\u7F6E\u304C\u8868\u793A\u3055\u308C\u307E\u3059\u3002", cell(6, 4, 3, 2), "act", "pending:support"),
  S("02-09", 2, "\u5DE5\u5834\u306E\u9752\u3044\u77E2\u5370\u306F\u6750\u6599\u306E\u5165\u53E3\u3001\u6A59\u8272\u306F\u5B8C\u6210\u54C1\u306E\u51FA\u53E3\u3067\u3059\u3002\u4ECA\u56DE\u306F\u5DE6\u304B\u3089\u6750\u6599\u3092\u5165\u308C\u3066\u3001\u53F3\u304B\u3089\u30AB\u30FC\u30C9\u3092\u51FA\u3057\u307E\u3059\u3002", ui("#floatingActions")),
  S("02-10", 2, "\u6A59\u8272\u306E\u51FA\u53E3\u304C\u53F3\u3092\u5411\u3044\u3066\u3044\u306A\u3051\u308C\u3070\u300C\u21BB\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u56DE\u8EE2\u3057\u307E\u3059\u3002\u53F3\u5411\u304D\u306B\u306A\u3063\u305F\u3089\u300C\u2713\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#floatingActions"), "act", "placed:support"),
  S("02-11", 2, "\u4ECA\u5EFA\u3066\u305F\u88DC\u52A9\u30FB\u8ECD\u9700\u5DE5\u5834\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u65BD\u8A2D\u306E\u8A73\u7D30\u753B\u9762\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", cell(6, 4, 3, 2), "act", "facility:support"),
  S("02-12", 2, "\u4E00\u89A7\u306E\u300C\u8CC7\u6750\u8ABF\u9054\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u9244\u9271\u77F31\u500B\u304B\u30898\u79D2\u3067\u4F5C\u308C\u307E\u3059\u3002", panel(), "act", "recipe:material", ["\u65BD\u8A2D\u306E\u30EC\u30B7\u30D4\u9078\u629E\u6B04\u3092\u958B\u304D\u307E\u3059\u3002", "\u8CC7\u6750\u8ABF\u9054\u3092\u9078\u3093\u3060\u3060\u3051\u3067\u306F\u78BA\u5B9A\u3057\u307E\u305B\u3093\u3002\u78BA\u8A8D\u30DC\u30BF\u30F3\u3082\u62BC\u3057\u307E\u3057\u3087\u3046\u3002"]),
  S("02-12b", 2, "\u30EC\u30B7\u30D4\u3092\u78BA\u5B9A\u3067\u304D\u307E\u3057\u305F\u3002\u8A73\u7D30\u753B\u9762\u306E\u300C\xD7\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u5DE5\u5834\u753B\u9762\u306B\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002", panel(), "act", "facilityclose"),
  S("02-13", 2, "\u6B21\u306B\u30D9\u30EB\u30C8\u3092\u6577\u304D\u307E\u3059\u3002\u30D9\u30EB\u30C8\u306F\u59CB\u70B9\u3068\u7D42\u70B9\u3092\u9806\u756A\u306B\u30BF\u30C3\u30D7\u3057\u3066\u3001\u76F4\u7DDA\u306E\u642C\u9001\u8DEF\u3092\u4F5C\u308A\u307E\u3059\u3002", ui("#belts")),
  S("02-14", 2, "\u300C\u30D9\u30EB\u30C8\u6577\u8A2D\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#belts"), "act", "beltmode"),
  S("02-15", 2, "\u63A1\u96C6\u65BD\u8A2D\u306E\u53F3\u7AEF\u3092\u59CB\u70B9\u3068\u3057\u30661\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(3, 4), "act", "beltstart:iron-input"),
  S("02-16", 2, "\u5DE5\u5834\u306E\u5DE6\u7AEF\u3092\u7D42\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u9593\u306B2\u30DE\u30B9\u306E\u30D9\u30EB\u30C8\u304C\u6577\u304B\u308C\u307E\u3059\u3002", path([[4, 4], [5, 4]]), "act", "belt:iron-input"),
  S("02-17", 2, "\u6B21\u306F\u5B8C\u6210\u3057\u305F\u30AB\u30FC\u30C9\u306E\u51FA\u53E3\u3067\u3059\u3002\u88DC\u52A9\u30FB\u8ECD\u9700\u5DE5\u5834\u306E\u53F3\u7AEF\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(8, 5), "act", "beltstart:support-output"),
  S("02-18", 2, "\u53F3\u5074\u306E\u5149\u308B\u30DE\u30B9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5DE5\u5834\u304B\u3089\u53F3\u3078\u30D9\u30EB\u30C8\u304C\u4F38\u3073\u307E\u3059\u3002", path([[9, 5], [10, 5]]), "act", "belt:support-output"),
  S("02-19", 2, "\u66F2\u304C\u308B\u3068\u304D\u306F\u3001\u3082\u30461\u672C\u76F4\u7DDA\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002\u4ECA\u306E\u7D42\u70B9\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(10, 5), "act", "beltstart:downward"),
  S("02-20", 2, "\u4E0B\u306E\u5149\u308B\u30DE\u30B9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u4ECA\u5EA6\u306F\u4E0B\u65B9\u5411\u306E\u30D9\u30EB\u30C8\u304C\u3064\u306A\u304C\u308A\u307E\u3059\u3002", path([[10, 6], [10, 7], [10, 8], [10, 9], [10, 10]]), "act", "belt:downward"),
  S("02-21", 2, "\u51FA\u8377\u53E3\u3078\u3064\u306A\u3050\u6700\u5F8C\u306E1\u672C\u3067\u3059\u3002\u5149\u308B\u30DE\u30B9\u3092\u59CB\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(10, 10), "act", "beltstart:shipping"),
  S("02-22", 2, "\u53F3\u96A3\u306E\u5149\u308B\u30DE\u30B9\u3092\u7D42\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u4E2D\u592E\u51FA\u8377\u53E3\u306E\u3059\u3050\u4E0A\u307E\u3067\u3064\u306A\u304C\u308A\u307E\u3059\u3002", cell(11, 10), "act", "belt:shipping"),
  S("02-23", 2, "\u3053\u308C\u3067\u300C\u63A1\u96C6\u2192\u30AB\u30FC\u30C9\u88FD\u9020\u2192\u51FA\u8377\u53E3\u300D\u306E\u7D4C\u8DEF\u304C\u3067\u304D\u307E\u3057\u305F\u3002\u7D20\u6750\u3068\u30AB\u30FC\u30C9\u304C\u6D41\u308C\u3066\u3044\u304F\u69D8\u5B50\u3092\u898B\u307E\u3057\u3087\u3046\u3002", path([[4, 4], [5, 4], [9, 5], [10, 5], [10, 10], [11, 10]])),
  S("02-24", 2, "\u300C\u8CC7\u6750\u8ABF\u9054\u300D\u304C\u5B8C\u6210\u3057\u3066\u624B\u672D\u306B\u5165\u308B\u307E\u3067\u898B\u5B88\u308A\u307E\u3057\u3087\u3046\u3002\u5165\u3063\u305F\u3089\u300C\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(11, 11, 2, 2), "observe", "shipped:material", ["\u63A1\u96C6\u65BD\u8A2D\u304B\u3089\u5DE5\u5834\u307E\u3067\u9244\u9271\u77F3\u304C\u5C4A\u3044\u3066\u3044\u308B\u304B\u78BA\u8A8D\u3057\u307E\u3059\u3002", "\u30EC\u30B7\u30D4\u306F\u300C\u8CC7\u6750\u8ABF\u9054\u300D\u3067\u3059\u304B\uFF1F\u30D9\u30EB\u30C8\u306E\u5411\u304D\u304C\u9014\u4E2D\u3067\u9014\u5207\u308C\u3066\u3044\u307E\u305B\u3093\u304B\uFF1F"]),
  S("02-25", 2, "\u6700\u521D\u306E\u30AB\u30FC\u30C9\u304C\u5B8C\u6210\u3057\u307E\u3057\u305F\u3002\u6B21\u306F\u6226\u95D8\u753B\u9762\u3067\u3001\u3053\u306E\u30AB\u30FC\u30C9\u3092\u5B9F\u969B\u306B\u4F7F\u3063\u3066\u307F\u307E\u3057\u3087\u3046\u3002", ui("#battleButton")),
  S("03-01", 3, "\u53F3\u4E0A\u306E\u300C\u6226\u95D8\u753B\u9762\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u753B\u9762\u3092\u5207\u308A\u66FF\u3048\u3066\u304F\u3060\u3055\u3044\u3002", ui("#battleButton"), "act", "battleview"),
  S("03-02", 3, "\u6226\u95D8\u3067\u306F\u3001\u6575\u672C\u4F53\u306EHP\u30920\u306B\u3059\u308B\u3068\u52DD\u3061\u3067\u3059\u3002\u307E\u305A\u4E0A\u306E\u6575HP\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#enemyHpMini")),
  S("03-03", 3, "\u3053\u3061\u3089\u306F\u81EA\u8ECD\u672C\u4F53\u306EHP\u3067\u3059\u30020\u306B\u306A\u308B\u3068\u8CA0\u3051\u3066\u3057\u307E\u3044\u307E\u3059\u3002", ui("#allyHpMini")),
  S("03-04", 3, "\u6226\u5834\u306F\u4E0A\u304B\u3089\u6575\u5F8C\u885B\u3001\u6575\u524D\u885B\u3001\u81EA\u8ECD\u524D\u885B\u3001\u81EA\u8ECD\u5F8C\u885B\u306E\u9806\u756A\u3067\u3059\u3002\u524D\u885B\u306F\u6575\u306B\u8FD1\u304F\u3001\u5F8C\u885B\u306F\u624B\u524D\u3067\u3059\u3002", ui("#combatBoard")),
  S("03-05", 3, "\u6A2A\u306B\u306F5\u5217\u3042\u308A\u307E\u3059\u3002\u30E6\u30CB\u30C3\u30C8\u306F\u57FA\u672C\u7684\u306B\u540C\u3058\u5217\u3092\u653B\u6483\u3057\u307E\u3059\u3002\u5F8C\u3067\u6575\u3068\u540C\u3058\u5217\u3078\u5473\u65B9\u3092\u7F6E\u304D\u307E\u3057\u3087\u3046\u3002", battle(2, 1)),
  S("03-06", 3, "\u753B\u9762\u4E0B\u306B\u624B\u672D\u304C\u3042\u308A\u307E\u3059\u3002\u6301\u3066\u308B\u30AB\u30FC\u30C9\u306F\u6700\u59278\u679A\u3067\u3059\u3002", ui("#combatHand")),
  S("03-07", 3, "\u624B\u672D\u306E\u300C\u8CC7\u6750\u8ABF\u9054\u300D\u3092\u52D5\u304B\u3055\u305A1\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", ui("#combatHand"), "act", "detailopen:material"),
  S("03-08", 3, "\u300C\u88DC\u52A9\u300D\u306F\u30E6\u30CB\u30C3\u30C8\u3068\u7570\u306A\u308A\u3001\u6226\u5834\u306E\u524D\u885B\u30FB\u5F8C\u885B\u3078\u914D\u7F6E\u305B\u305A\u306B\u4F7F\u7528\u3057\u307E\u3059\u3002", ui("#cardDetailPanel .card-detail-breadcrumb")),
  S("03-09", 3, "\u300C\u8CC7\u6750\u8ABF\u9054\u300D\u306E\u52B9\u679C\u306F\u5EFA\u7BC9\u8CC7\u6750+25\u3067\u3059\u3002\u8CC7\u6750\u304C\u5897\u3048\u308B\u3068\u3001\u5DE5\u5834\u3092\u62E1\u5F35\u3057\u3084\u3059\u304F\u306A\u308A\u307E\u3059\u3002", ui("#cardDetailPanel .card-detail-effect")),
  S("03-10", 3, "\u8A73\u7D30\u753B\u9762\u306E\u300C\xD7\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002", ui("#cardDetailPanel .card-detail-actions"), "act", "detailclose"),
  S("03-11", 3, "\u624B\u672D\u306E\u300C\u8CC7\u6750\u8ABF\u9054\u300D\u3092\u62BC\u3057\u305F\u307E\u307E\u6226\u5834\u4E2D\u592E\u307E\u3067\u30C9\u30E9\u30C3\u30B0\u3057\u3001\u6307\u3092\u96E2\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u3053\u308C\u3067\u88DC\u52A9\u30AB\u30FC\u30C9\u3092\u4F7F\u3048\u307E\u3059\u3002", ui("#combatHand"), "act", "use:material", ["\u624B\u672D\u306E\u8CC7\u6750\u8ABF\u9054\u3092\u62BC\u3057\u305F\u307E\u307E\u3001\u3059\u3050\u6307\u3092\u52D5\u304B\u3057\u307E\u3059\u3002", "\u6226\u5834\u4E2D\u592E\u306E\u7A7A\u9593\u307E\u3067\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u3001\u305D\u3053\u3067\u6307\u3092\u96E2\u3057\u307E\u3057\u3087\u3046\u3002"]),
  S("03-12", 3, "\u8CC7\u6750\u8ABF\u9054\u306E\u52B9\u679C\u3067\u5EFA\u7BC9\u8CC7\u6750\u304C25\u5897\u3048\u307E\u3057\u305F\u3002\u53F3\u4E0A\u306E\u6570\u5024\u3092\u78BA\u8A8D\u3057\u3066\u3001\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002", ui("#money")),
  S("03-13", 3, "\u4ECA\u5EA6\u306F\u76F8\u624B\u304C\u4E2D\u592E3\u5217\u76EE\u306E\u524D\u885B\u306B\u30E6\u30CB\u30C3\u30C8\u3092\u914D\u7F6E\u3057\u307E\u3059\u3002\u5149\u308B\u67A0\u3092\u898B\u3066\u304F\u3060\u3055\u3044\u3002", battle(2, 0, 1)),
  S("03-14", 3, "\u6575\u304C\u73FE\u308C\u307E\u3057\u305F\u3002\u6E96\u5099\u6642\u9593\u4E2D\u306F\u653B\u6483\u3057\u307E\u305B\u3093\u3002\u3053\u3061\u3089\u3082\u6226\u3046\u30AB\u30FC\u30C9\u3092\u7528\u610F\u3057\u307E\u3057\u3087\u3046\u3002", battle(2, 0, 1)),
  S("03-15", 3, "\u6575\u3068\u540C\u3058\u5217\u306B\u7F6E\u304F\u30E6\u30CB\u30C3\u30C8\u304C\u5FC5\u8981\u3067\u3059\u3002\u5DE5\u5834\u3078\u623B\u3063\u3066\u300C\u8EFD\u88C5\u6B69\u5175\u300D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002", ui("#battleButton")),
  S("03-16", 3, "\u300C\u5DE5\u696D\u753B\u9762\u3078\u623B\u308B\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#battleButton"), "act", "factoryview"),
  // Chapter 4: no conveyor junctions or branches. Two separate building outputs enter
  // the north and south faces of a right-facing warehouse.
  S("04-01", 4, "\u8CC7\u6750\u8ABF\u9054\u306F\u4ECA\u3082\u624B\u672D\u306B\u5C4A\u304D\u7D9A\u3051\u3066\u3044\u307E\u3059\u3002\u624B\u672D\u304C8\u679A\u57CB\u307E\u308B\u3068\u30E6\u30CB\u30C3\u30C8\u304C\u5C4A\u304B\u306A\u3044\u306E\u3067\u3001\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u3063\u3066\u7A7A\u304D\u3092\u4F5C\u308A\u3001\u5009\u5EAB\u3067\u4ECA\u5F8C\u306E\u51FA\u8377\u3092\u7BA1\u7406\u3057\u307E\u3059\u3002", cell(10, 10)),
  S("04-02", 4, "\u307E\u305A\u8CC7\u6750\u8ABF\u9054\u306E\u51FA\u8377\u30E9\u30A4\u30F3\u3092\u6539\u9020\u3057\u307E\u3059\u3002\u5149\u3063\u3066\u3044\u308B\u30D9\u30EB\u30C8\u30921\u672C\u3060\u3051\u53D6\u308A\u9664\u304D\u307E\u3057\u3087\u3046\u3002", cell(10, 10)),
  S("04-03", 4, "\u30D9\u30EB\u30C8\u3092\u64A4\u53BB\u3059\u308B\u306B\u306F\u3001\u5148\u306B\u300C\u30D9\u30EB\u30C8\u6577\u8A2D\u4E2D\u300D\u3092\u89E3\u9664\u3057\u3001\u901A\u5E38\u30E2\u30FC\u30C9\u3067\u540C\u3058\u30DE\u30B9\u3092\u7D20\u65E9\u304F2\u56DE\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002\u30D9\u30EB\u30C8\u4E0A\u306E\u30A2\u30A4\u30C6\u30E0\u306F\u6D88\u3048\u3001\u5EFA\u7BC9\u8CC7\u6750\u306F\u623B\u308A\u307E\u305B\u3093\u3002", ui("#belts"), "next", null, ["\u4ECA\u300C\u30D9\u30EB\u30C8\u6577\u8A2D\u4E2D\u300D\u3068\u51FA\u3066\u3044\u308C\u3070\u3001\u540C\u3058\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u3066\u7D42\u4E86\u3057\u307E\u3059\u3002"]),
  S("04-04", 4, "\u307E\u305A\u300C\u30D9\u30EB\u30C8\u6577\u8A2D\u4E2D\u300D\u306E\u8868\u793A\u304C\u6D88\u3048\u308B\u3088\u3046\u3001\u30D9\u30EB\u30C8\u6577\u8A2D\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u65E2\u306B\u7D42\u4E86\u3057\u3066\u3044\u308C\u3070\u300C\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u300D\u3092\u62BC\u3057\u307E\u3057\u3087\u3046\u3002", ui("#belts"), "observe", "beltoff", ["\u30D9\u30EB\u30C8\u6577\u8A2D\u30DC\u30BF\u30F3\u306F\u62BC\u3059\u305F\u3073\u306BON/OFF\u304C\u5207\u308A\u66FF\u308F\u308A\u307E\u3059\u3002"]),
  S("04-05", 4, "\u5149\u3063\u3066\u3044\u308B\u30D9\u30EB\u30C8\u3092\u7D20\u65E9\u304F2\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u64A4\u53BB\u3057\u3066\u304F\u3060\u3055\u3044\u30021\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u8868\u793A\u3055\u308C\u308B\u300C\u{1F5D1}\u300D\u3067\u3082\u64A4\u53BB\u3067\u304D\u307E\u3059\u3002", cell(10, 10), "act", "removed:warehouse-slot", ["\u6307\u5B9A\u3059\u308B\u306E\u306F\u4E2D\u592E\u51FA\u8377\u53E3\u306E\u5DE6\u4E0A\u306B\u3042\u308B\u30D9\u30EB\u30C81\u30DE\u30B9\u3067\u3059\u3002", "1\u56DE\u30BF\u30C3\u30D7\u3067\u5C0F\u3055\u306A\u64CD\u4F5C\u30E1\u30CB\u30E5\u30FC\u304C\u51FA\u305F\u3089\u3001\u305D\u3053\u306B\u3042\u308B\u300C\u{1F5D1}\u300D\u3067\u3082\u6D88\u305B\u307E\u3059\u3002"]),
  S("04-06", 4, "\u30D9\u30EB\u30C8\u306E\u7A7A\u3044\u305F\u5834\u6240\u306B\u5C0F\u578B\u5009\u5EAB\u3092\u7F6E\u304D\u307E\u3059\u3002\u5009\u5EAB\u306F\u30AB\u30FC\u30C9\u3092\u4FDD\u7BA1\u3057\u3001\u51FA\u8377\u3059\u308B\u7A2E\u985E\u3092\u9078\u3079\u308B\u65BD\u8A2D\u3067\u3059\u3002", cell(10, 10)),
  S("04-07", 4, "\u5EFA\u7BC9\u30E1\u30CB\u30E5\u30FC\u306E\u300C\u4FDD\u7BA1\u300D\u30BF\u30D6\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui('.tab[data-category="storage"]'), "act", "tab:storage"),
  S("04-08", 4, "\u300C\u5C0F\u578B\u5009\u5EAB\u300D\uFF08\u5EFA\u7BC9\u8CC7\u675025\u30FB\u5BB9\u91CF100\uFF09\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002", selected("warehouseSmall"), "act", "select:warehouseSmall", ["\u8CC7\u6750\u304C\u8DB3\u308A\u306A\u3044\u5834\u5408\u306F\u3001\u81EA\u7136\u5897\u52A0\u3092\u5F85\u3064\u304B\u3001\u624B\u672D\u306B\u3042\u308B\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002"]),
  S("04-09", 4, "\u5148\u307B\u3069\u7A7A\u3051\u305F\u5149\u308B\u30DE\u30B9\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(10, 10), "act", "pending:warehouseSmall@10,10"),
  S("04-10", 4, "\u5009\u5EAB\u306F\u77E2\u5370\u304C\u5411\u3044\u3066\u3044\u308B\u9762\u304B\u3089\u30AB\u30FC\u30C9\u3092\u51FA\u8377\u3057\u3001\u305D\u308C\u4EE5\u5916\u306E3\u9762\u304B\u3089\u53D7\u3051\u53D6\u308A\u307E\u3059\u3002\u4ECA\u56DE\u306F\u4E0A\u304B\u3089\u8CC7\u6750\u8ABF\u9054\u3001\u4E0B\u304B\u3089\u6B69\u5175\u3092\u53D7\u3051\u53D6\u308A\u3001\u53F3\u306B\u51FA\u8377\u3057\u307E\u3059\u3002", cell(10, 10)),
  S("04-11", 4, "\u6A59\u8272\u306E\u51FA\u53E3\u3092\u53F3\u3078\u5411\u3051\u3001\u300C\u2713\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#floatingActions"), "act", "placed:warehouse", ["\u6A59\u8272\u306E\u51FA\u53E3\u306E\u77E2\u5370\u304C\u53F3\u3092\u5411\u304F\u307E\u3067\u56DE\u8EE2\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002", "\u53F3\u96A3\u306E\u30D9\u30EB\u30C8\u304C\u51FA\u8377\u53E3\u306B\u3064\u306A\u304C\u3063\u3066\u3044\u308B\u3053\u3068\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002"]),
  S("04-12", 4, "\u4E0A\u304B\u3089\u8CC7\u6750\u8ABF\u9054\u30AB\u30FC\u30C9\u304C\u5009\u5EAB\u306B\u642C\u5165\u3055\u308C\u307E\u3059\u3002\u5009\u5EAB\u306B\u8CC7\u6750\u8ABF\u9054\u304C1\u679A\u4EE5\u4E0A\u5165\u3063\u305F\u3053\u3068\u3092\u78BA\u8A8D\u3067\u304D\u305F\u3089\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002", cell(10, 10), "observe", "warehouse:has-material", ["\u8CC7\u6750\u8ABF\u9054\u5DE5\u5834\u306E\u30EC\u30B7\u30D4\u3068\u30D9\u30EB\u30C8\u304C\u3064\u306A\u304C\u3063\u3066\u3044\u308B\u304B\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", "\u642C\u5165\u76F4\u5F8C\u306F\u521D\u671F\u8A2D\u5B9A\u300C\u3059\u3079\u3066\u51FA\u8377\u300D\u3067\u5916\u3078\u6D41\u308C\u308B\u3053\u3068\u304C\u3042\u308A\u307E\u3059\u3002\u4F55\u679A\u304B\u5C4A\u304F\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002"]),
  S("04-13", 4, "\u5C0F\u578B\u5009\u5EAB\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u8A73\u7D30\u753B\u9762\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", cell(10, 10), "act", "warehouse:open"),
  S("04-14", 4, "\u5009\u5EAB\u306E\u300C\u51FA\u8377\u65B9\u5F0F\u300D\u6B04\u306B\u6CE8\u76EE\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u300C\u3059\u3079\u3066\u51FA\u8377\u300D\u300C\u7A2E\u985E\u3067\u6307\u5B9A\u300D\u300C\u30AB\u30FC\u30C9\u540D\u3067\u6307\u5B9A\u300D\u300C\u51FA\u8377\u505C\u6B62\u300D\u306E4\u7A2E\u985E\u304C\u3042\u308A\u307E\u3059\u3002", ui(".warehouse-mode-select")),
  S("04-15", 4, "\u300C\u51FA\u8377\u65B9\u5F0F\u300D\u306E\u9078\u629E\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u3001\u300C\u7A2E\u985E\u3067\u6307\u5B9A\u300D\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002", ui(".warehouse-mode-select"), "act", "warehouse:type"),
  S("04-16", 4, "\u300C\u51FA\u8377\u3059\u308B\u7A2E\u985E\u300D\u306E\u6B04\u304C\u300C\u30E6\u30CB\u30C3\u30C8\u300D\u306B\u306A\u3063\u3066\u3044\u308B\u304B\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u9055\u3046\u5834\u5408\u306F\u9078\u629E\u30DC\u30BF\u30F3\u304B\u3089\u300C\u30E6\u30CB\u30C3\u30C8\u300D\u3092\u9078\u3073\u3001\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u9032\u307F\u307E\u3059\u3002", ui(".warehouse-type-select"), "observe", "warehouse:unit", ["\u7A2E\u985E\u3092\u9078\u3076\u6B04\u306E\u8868\u793A\u304C\u300C\u30E6\u30CB\u30C3\u30C8\u300D\u306B\u306A\u3063\u3066\u3044\u308B\u304B\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002"]),
  S("04-17", 4, "\u51FA\u8377\u8A2D\u5B9A\u306F\u300C\u7A2E\u985E\u6307\u5B9A\uFF1A\u30E6\u30CB\u30C3\u30C8\u300D\u3067\u3059\u3002\u8CC7\u6750\u8ABF\u9054\u306F\u4FDD\u7BA1\u3057\u3001\u8EFD\u88C5\u6B69\u5175\u3084\u91CD\u88C5\u6B69\u5175\u3092\u81EA\u52D5\u3067\u51FA\u8377\u3059\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u3002", ui(".warehouse-current")),
  S("04-18", 4, "\u5009\u5EAB\u306E\u8A73\u7D30\u753B\u9762\u306E\u300C\xD7\u300D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002", ui("#modalPanel .modal-heading button"), "act", "facilityclose"),
  S("04-19", 4, "\u6B21\u306F\u8EFD\u88C5\u6B69\u5175\u3092\u4F5C\u308A\u307E\u3059\u3002\u8CC7\u6750\u8ABF\u9054\u3068\u540C\u3058\u9244\u9271\u77F3\u3092\u4F7F\u3044\u307E\u3059\u304C\u3001\u5225\u306E\u5DE5\u5834\u3067\u88FD\u9020\u3057\u307E\u3059\u3002", cell(6, 12, 3, 2)),
  S("04-20", 4, "\u5EFA\u7BC9\u30E1\u30CB\u30E5\u30FC\u306E\u300C\u30AB\u30FC\u30C9\u88FD\u9020\u300D\u30BF\u30D6\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui('.tab[data-category="factory"]'), "act", "tab:factory"),
  S("04-21", 4, "\u300C\u6B69\u5175\u30FB\u8EFD\u5175\u5668\u5DE5\u5834\u300D\uFF08\u8CC7\u675050\uFF09\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", selected("infantry"), "act", "select:infantry", ["\u65BD\u8A2D\u3092\u5897\u3084\u3059\u306B\u306F\u5EFA\u7BC9\u8CC7\u6750\u304C\u5FC5\u8981\u3067\u3059\u3002\u8DB3\u308A\u306A\u3044\u5834\u5408\u306F\u81EA\u7136\u5897\u52A0\u3092\u5F85\u3064\u304B\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002"]),
  S("04-22", 4, "\u5149\u308B\u7BC4\u56F2\u306E\u5DE6\u4E0A\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u6B69\u5175\u5DE5\u5834\u3092\u4EEE\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(6, 12, 3, 2), "act", "pending:infantry@6,12"),
  S("04-23", 4, "\u5DE5\u5834\u306E\u51FA\u53E3\u304C\u53F3\u5411\u304D\u306B\u306A\u308B\u3088\u3046\u300C\u21BB\u300D\u3092\u8ABF\u6574\u3057\u3001\u300C\u2713\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#floatingActions"), "act", "placed:infantry"),
  S("04-24", 4, "\u5EFA\u3066\u305F\u6B69\u5175\u30FB\u8EFD\u5175\u5668\u5DE5\u5834\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3001\u8A73\u7D30\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", cell(6, 12, 3, 2), "act", "facility:infantry"),
  S("04-25", 4, "\u4E00\u89A7\u306E\u300C\u8EFD\u88C5\u6B69\u5175\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u9244\u9271\u77F31\u500B\u304B\u30898\u79D2\u3067\u88FD\u9020\u3067\u304D\u307E\u3059\u3002", ui("#modalPanel"), "act", "recipe:infantry"),
  S("04-26", 4, "\u8A2D\u5B9A\u3067\u304D\u305F\u3089\u3001\u8A73\u7D30\u753B\u9762\u306E\u300C\xD7\u300D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002", ui("#modalPanel .modal-heading button"), "act", "facilityclose"),
  S("04-27", 4, "\u9244\u9271\u77F3\u63A1\u96C6\u65BD\u8A2D\u306F\u8907\u6570\u306E\u9762\u304B\u3089\u7D20\u6750\u3092\u51FA\u305B\u307E\u3059\u3002\u5225\u9762\u304B\u3089\u6B69\u5175\u5DE5\u5834\u3078\u30D9\u30EB\u30C8\u3092\u6577\u304D\u307E\u3059\u3002\u8907\u96D1\u306A\u5206\u5C90\u306F\u4E0D\u8981\u3067\u3059\u3002", cell(2, 4, 2, 2)),
  S("04-28", 4, "\u300C\u30D9\u30EB\u30C8\u6577\u8A2D\u300D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u6577\u8A2D\u30E2\u30FC\u30C9\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#belts"), "act", "beltmode"),
  S("04-29", 4, "\u9244\u9271\u77F3\u63A1\u96C6\u65BD\u8A2D\u306E\u4E0B\u7AEF\u3092\u59CB\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(3, 5), "act", "beltstart:mine-to-infantry-vertical"),
  S("04-30", 4, "\u4E0B\u306E\u5149\u308B\u30DE\u30B9\u3092\u7D42\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u63A1\u96C6\u65BD\u8A2D\u306E\u4E0B\u5074\u304B\u3089\u7E26\u306B\u30D9\u30EB\u30C8\u3092\u6577\u304D\u307E\u3059\u3002", path([[3, 6], [3, 7], [3, 8], [3, 9], [3, 10], [3, 11], [3, 12]]), "act", "belt:mine-to-infantry-vertical"),
  S("04-31", 4, "\u7E26\u30D9\u30EB\u30C8\u306E\u7D42\u70B9\u3092\u59CB\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(3, 12), "act", "beltstart:mine-to-infantry-horizontal"),
  S("04-32", 4, "\u6B69\u5175\u5DE5\u5834\u306E\u5DE6\u7AEF\u3092\u7D42\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6750\u6599\u304C\u5DE5\u5834\u3078\u5C4A\u304F\u7D4C\u8DEF\u304C\u3067\u304D\u307E\u3059\u3002", path([[4, 12], [5, 12]]), "act", "belt:mine-to-infantry-horizontal"),
  S("04-33", 4, "\u4ECA\u5EA6\u306F\u5B8C\u6210\u3057\u305F\u8EFD\u88C5\u6B69\u5175\u306E\u51FA\u53E3\u3067\u3059\u3002\u6B69\u5175\u5DE5\u5834\u306E\u53F3\u4E0B\u3092\u59CB\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(8, 13), "act", "beltstart:infantry-output"),
  S("04-34", 4, "\u53F3\u306E\u5149\u308B\u30DE\u30B9\u3092\u7D42\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3001\u6A2A\u5411\u304D\u306E\u30D9\u30EB\u30C8\u3092\u6577\u3044\u3066\u304F\u3060\u3055\u3044\u3002", path([[9, 13], [10, 13]]), "act", "belt:infantry-output"),
  S("04-35", 4, "\u5149\u308B\u30DE\u30B9\u3092\u59CB\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u3053\u3053\u304B\u3089\u5009\u5EAB\u306E\u4E0B\u5074\u3078\u3064\u306A\u304E\u307E\u3059\u3002", cell(10, 13), "act", "beltstart:infantry-to-warehouse"),
  S("04-36", 4, "\u4E0A\u306B\u3042\u308B\u5009\u5EAB\u3092\u7D42\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5009\u5EAB\u306E\u4E0B\u5074\u306B\u30D9\u30EB\u30C8\u304C\u3064\u306A\u304C\u308A\u307E\u3059\u3002", path([[10, 12], [10, 11]]), "act", "belt:infantry-to-warehouse"),
  S("04-37", 4, "\u8EFD\u88C5\u6B69\u5175\u304C\u5B8C\u6210\u3059\u308B\u3068\u5009\u5EAB\u3078\u5165\u308A\u3001\u300C\u30E6\u30CB\u30C3\u30C8\u306E\u307F\u300D\u306E\u8A2D\u5B9A\u3067\u51FA\u8377\u53E3\u3078\u6D41\u308C\u307E\u3059\u3002\u624B\u672D\u306B\u5C4A\u304F\u306E\u3092\u5F85\u3061\u307E\u3057\u3087\u3046\u3002", cell(10, 10), "observe", "shipped:infantry", ["\u5009\u5EAB\u306E\u8A2D\u5B9A\u304C\u300C\u7A2E\u985E\u3067\u6307\u5B9A \u2192 \u30E6\u30CB\u30C3\u30C8\u300D\u304B\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", "\u624B\u672D\u304C8\u679A\u3067\u6E80\u676F\u306E\u5834\u5408\u306F\u3001\u8CC7\u6750\u8ABF\u9054\u30AB\u30FC\u30C9\u3092\u6226\u95D8\u753B\u9762\u3067\u4F7F\u3063\u3066\u7A7A\u304D\u3092\u4F5C\u308A\u3001\u5DE5\u5834\u3078\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002"]),
  S("04-38", 4, "\u624B\u672D\u306B\u8EFD\u88C5\u6B69\u5175\u304C\u5165\u308A\u307E\u3057\u305F\u3002\u8CC7\u6750\u8ABF\u9054\u3092\u4FDD\u7BA1\u3057\u3001\u5FC5\u8981\u306A\u30E6\u30CB\u30C3\u30C8\u3060\u3051\u3092\u51FA\u8377\u3059\u308B\u5009\u5EAB\u306E\u5F79\u5272\u3092\u899A\u3048\u307E\u3057\u305F\u3002", ui("#battleButton")),
  // Chapter 5: the enemy already occupies column 3 (index 2), front row.
  // Learning sequence: inspect -> rear deploy -> 5s countdown -> first hit ->
  // explain HP/reload while combat is frozen -> resume -> defeat.
  S("05-01", 5, "\u8EFD\u88C5\u6B69\u5175\u304C\u3067\u304D\u307E\u3057\u305F\u3002\u53F3\u4E0A\u306E\u300C\u6226\u95D8\u753B\u9762\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u6226\u5834\u3078\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002", ui("#battleButton"), "act", "battleview"),
  S("05-02", 5, "\u76F8\u624B\u306E\u30E6\u30CB\u30C3\u30C8\u306F\u4E2D\u592E\u306E3\u5217\u76EE\u3001\u6575\u524D\u885B\u306B\u3044\u307E\u3059\u3002\u6226\u3046\u306B\u306F\u3001\u540C\u3058\u5217\u3078\u5473\u65B9\u3092\u7F6E\u304F\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059\u3002", battle(2, 0, 1)),
  S("05-03", 5, "\u307E\u305A\u624B\u672D\u306E\u300C\u8EFD\u88C5\u6B69\u5175\u300D\u3092\u52D5\u304B\u3055\u305A\u306B1\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", ui("#combatHand"), "act", "detailopen:infantry", ["\u30AB\u30FC\u30C9\u306F\u30C9\u30E9\u30C3\u30B0\u305B\u305A\u3001\u6307\u3092\u305D\u306E\u5834\u3067\u96E2\u3057\u3066\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002"]),
  S("05-04", 5, "\u30AB\u30FC\u30C9\u8A73\u7D30\u306EHP\u306F\u8010\u4E45\u529B\u3001\u653B\u6483\u529B\u306F1\u56DE\u306B\u4E0E\u3048\u308B\u30C0\u30E1\u30FC\u30B8\u3001\u30EA\u30ED\u30FC\u30C9\u306F\u6B21\u306E\u653B\u6483\u307E\u3067\u306E\u9593\u9694\u3067\u3059\u3002\u5B9F\u969B\u306E\u6570\u5024\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", ui("#cardDetailPanel")),
  S("05-05", 5, "\u30AB\u30FC\u30C9\u8A73\u7D30\u306E\u300C\xD7\u300D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002", ui("#cardDetailPanel .card-detail-actions"), "act", "detailclose:infantry"),
  S("05-06", 5, "\u6575\u306F3\u5217\u76EE\u306B\u3044\u307E\u3059\u3002\u624B\u672D\u306E\u300C\u8EFD\u88C5\u6B69\u5175\u300D\u3092\u62BC\u3057\u305F\u307E\u307E\u3001\u81EA\u8ECD\u306E3\u5217\u76EE\u30FB\u5F8C\u885B\uFF08\u753B\u9762\u306E\u624B\u524D\u5074\uFF09\u307E\u3067\u30C9\u30E9\u30C3\u30B0\u3057\u3001\u305D\u3053\u3067\u6307\u3092\u96E2\u3057\u3066\u304F\u3060\u3055\u3044\u3002", battle(2, 1), "act", "deployed:infantry", ["\u524D\u885B\u3067\u306F\u306A\u304F\u3001\u81EA\u8ECD\u306E\u4E00\u756A\u624B\u524D\u306B\u3042\u308B\u300C\u5F8C\u885B\u300D\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002", "\u624B\u672D\u3092\u62BC\u3057\u305F\u307E\u307E\u3001\u4E2D\u592E3\u5217\u76EE\u306E\u5F8C\u885B\u306B\u52D5\u304B\u3057\u3066\u6307\u3092\u96E2\u3057\u307E\u3059\u3002"]),
  S("05-07", 5, "\u30E6\u30CB\u30C3\u30C8\u3092\u5F8C\u885B\u306B\u7F6E\u3051\u307E\u3057\u305F\u3002\u4ECA\u306F\u6E96\u5099\u6642\u9593\u306A\u306E\u3067\u3001\u6575\u3082\u5473\u65B9\u3082\u307E\u3060\u653B\u6483\u3057\u307E\u305B\u3093\u3002\u753B\u9762\u306E\u6E96\u5099\u6642\u9593\u8868\u793A\u306B\u6CE8\u76EE\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#battlePhase")),
  S("05-08", 5, "\u6E96\u5099\u6642\u9593\u306F\u3053\u3053\u3067\u6B8B\u308A5\u79D2\u306B\u306A\u308A\u307E\u3059\u3002\u300C\u6B21\u3078\u300D\u3092\u62BC\u3059\u30685\u79D2\u306E\u30AB\u30A6\u30F3\u30C8\u30C0\u30A6\u30F3\u304C\u59CB\u307E\u308A\u30010\u79D2\u3067\u6226\u95D8\u958B\u59CB\u3067\u3059\u3002", ui("#battlePhase")),
  S("05-09", 5, "\u6226\u95D8\u958B\u59CB\u3092\u5F85\u3061\u307E\u3057\u3087\u3046\u3002\u958B\u59CB\u3059\u308B\u3068\u8EFD\u88C5\u6B69\u5175\u304C\u540C\u3058\u5217\u306E\u6575\u524D\u885B\u3092\u81EA\u52D5\u3067\u653B\u6483\u3057\u307E\u3059\u3002", battle(2, 0, 1), "observe", "combat:opened", ["\u307E\u3060\u6E96\u5099\u6642\u9593\u3067\u3042\u308C\u3070\u3001\u6B8B\u308A5\u79D2\u304B\u3089\u81EA\u7136\u306B\u9032\u307F\u307E\u3059\u3002"]),
  S("05-10", 5, "\u6226\u95D8\u304C\u59CB\u307E\u308A\u307E\u3057\u305F\u3002\u6575\u306EHP\u304C\u5B9F\u969B\u306B\u6E1B\u308B\u307E\u3067\u89B3\u5BDF\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6700\u521D\u306E\u653B\u6483\u304C\u547D\u4E2D\u3057\u305F\u3068\u3053\u308D\u3067\u3001\u6226\u95D8\u3060\u3051\u3092\u6B62\u3081\u3066\u8AAC\u660E\u3057\u307E\u3059\u3002", battle(2, 0, 1), "observe", "combat:first-hit"),
  S("05-11", 5, "\u4ECA\u3001\u8EFD\u88C5\u6B69\u5175\u306E\u653B\u6483\u3067\u6575\u306EHP\u304C\u6E1B\u308A\u307E\u3057\u305F\u3002\u30C0\u30E1\u30FC\u30B8\u3092\u53D7\u3051\u308B\u3068HP\u304C\u6E1B\u308A\u30010\u306B\u306A\u308B\u3068\u6483\u7834\u3055\u308C\u307E\u3059\u3002", battle(2, 0, 1)),
  S("05-12", 5, "\u30AB\u30FC\u30C9\u306E\u6697\u3044\u90E8\u5206\u306F\u30EA\u30ED\u30FC\u30C9\u3092\u8868\u3057\u307E\u3059\u3002\u6642\u9593\u304C\u7D4C\u3064\u3068\u6697\u3044\u90E8\u5206\u304C\u6E1B\u308A\u3001\u6B21\u306E\u653B\u6483\u304C\u3067\u304D\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3059\u3002\u5DE5\u5834\u306E\u751F\u7523\u306F\u6226\u95D8\u4E2D\u3082\u7D9A\u304D\u307E\u3059\u3002", battle(2, 1)),
  S("05-13", 5, "\u78BA\u8A8D\u3067\u304D\u305F\u3089\u300C\u6B21\u3078\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6226\u95D8\u3092\u518D\u958B\u3057\u3001\u6575\u306E\u30E6\u30CB\u30C3\u30C8\u3092\u6483\u7834\u3059\u308B\u307E\u3067\u89B3\u5BDF\u3057\u307E\u3059\u3002", battle(2, 0, 1)),
  S("05-14", 5, "\u6575\u306E\u91CE\u6226\u6307\u63EE\u5B98\u3092\u5012\u3059\u307E\u3067\u898B\u5B88\u308A\u307E\u3057\u3087\u3046\u3002\u5012\u305B\u305F\u3089\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u9032\u3093\u3067\u304F\u3060\u3055\u3044\u3002", battle(2, 0, 1), "observe", "combat:enemy-defeated"),
  S("05-15", 5, "\u6575\u3092\u6483\u7834\u3057\u307E\u3057\u305F\u3002\u6483\u7834\u3055\u308C\u305F\u67A0\u306F10\u79D2\u9593\u518D\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3002\u307E\u305F\u3001\u6575\u306E\u524D\u885B\u30FB\u5F8C\u885B\u304C\u7A7A\u306A\u3089\u540C\u3058\u5217\u306E\u6575\u672C\u4F53\u3078\u653B\u6483\u304C\u5C4A\u304D\u307E\u3059\u3002", battle(2, 0, 1)),
  S("05-16", 5, "\u7B2C5\u7AE0\u3092\u30AF\u30EA\u30A2\u3057\u307E\u3057\u305F\u3002\u8CC7\u6750\u3092\u4F5C\u308B\u5DE5\u5834\u3068\u6226\u5834\u306F\u540C\u6642\u306B\u52D5\u304D\u307E\u3059\u3002\u6B21\u306F\u3001\u3088\u308A\u5F37\u3044\u6575\u306B\u5BFE\u6297\u3059\u308B\u305F\u3081\u5DE5\u5834\u3092\u6539\u9020\u3057\u307E\u3059\u3002", ui("#battleButton")),
  // Chapter 6: normal-strength assault, three enemy hits, then upgrade the original
  // infantry line without changing any unit/card balance data.
  S("06-01", 6, "\u6B21\u306F\u5F37\u6575\u300C\u7A81\u6483\u73ED\u300D\u3067\u3059\u3002\u521D\u3081\u306E\u6575\u304C\u5012\u308C\u305F\u67A0\u306E\u518D\u914D\u7F6E\u5F85\u3061\u304C\u7D42\u308F\u308B\u3068\u30013\u5217\u76EE\u306E\u6575\u524D\u885B\u306B\u73FE\u308C\u307E\u3059\u3002", battle(2, 0, 1), "observe", "assault:spawn", ["\u6483\u7834\u3055\u308C\u305F\u67A0\u306F10\u79D2\u9593\u30ED\u30C3\u30AF\u3055\u308C\u307E\u3059\u3002\u7A7A\u304F\u3068\u6575\u304C\u73FE\u308C\u307E\u3059\u3002"]),
  S("06-02", 6, "\u7A81\u6483\u73ED\u306E\u653B\u6483\u3092\u898B\u3066\u307F\u307E\u3057\u3087\u3046\u3002\u8EFD\u88C5\u6B69\u5175\u304C3\u56DE\u653B\u6483\u3092\u53D7\u3051\u305F\u6642\u70B9\u3067\u3001\u81EA\u52D5\u7684\u306B\u6226\u95D8\u3092\u505C\u6B62\u3057\u307E\u3059\u3002", battle(2, 1), "observe", "assault:three-hits"),
  S("06-03", 6, "\u8EFD\u88C5\u6B69\u5175\u306EHP\u304C\u6E1B\u308A\u307E\u3057\u305F\u3002\u524D\u885B\u304C\u7A7A\u3044\u3066\u3044\u308B\u305F\u3081\u3001\u6575\u306E\u653B\u6483\u304C\u5F8C\u885B\u307E\u3067\u5C4A\u3044\u3066\u3044\u307E\u3059\u3002\u4ECA\u306F\u6226\u95D8\u3092\u505C\u6B62\u3057\u3066\u3044\u307E\u3059\u3002", battle(2, 1)),
  S("06-04", 6, "\u4E2D\u592E3\u5217\u76EE\u306E\u81EA\u8ECD\u524D\u885B\u3092\u898B\u3066\u304F\u3060\u3055\u3044\u3002\u3053\u3053\u306B\u8010\u4E45\u529B\u306E\u9AD8\u3044\u300C\u91CD\u88C5\u6B69\u5175\u300D\u3092\u7F6E\u3051\u3070\u3001\u5F8C\u885B\u306E\u8EFD\u88C5\u6B69\u5175\u3092\u5B88\u308C\u307E\u3059\u3002", battle(2, 0)),
  S("06-05", 6, "\u307E\u305A\u91CD\u88C5\u6B69\u5175\u3092\u4F5C\u308A\u307E\u3059\u3002\u300C\u5DE5\u696D\u753B\u9762\u3078\u623B\u308B\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u6226\u95D8\u3060\u3051\u6B62\u3081\u3066\u3044\u308B\u306E\u3067\u3001\u5DE5\u5834\u306F\u52D5\u304D\u7D9A\u3051\u307E\u3059\u3002", ui("#battleButton"), "act", "factoryview"),
  S("06-06", 6, "\u91CD\u88C5\u6B69\u5175\u3092\u4F5C\u308B\u306B\u306F\u300C\u88C5\u7532\u677F\u300D1\u500B\u3068\u300C\u706B\u85AC\u300D1\u500B\u304C\u5FC5\u8981\u3067\u3059\u30022\u3064\u306E\u52A0\u5DE5\u7089\u3067\u7D20\u6750\u3092\u4F5C\u308A\u3001\u65E2\u5B58\u306E\u6B69\u5175\u5DE5\u5834\u3078\u5C4A\u3051\u307E\u3057\u3087\u3046\u3002", cell(6, 12, 3, 2)),
  S("06-06b", 6, "\u5148\u307B\u3069\u306E\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u304C\u6B8B\u3063\u3066\u3044\u308B\u5834\u5408\u306F\u3001\u300C\u30D9\u30EB\u30C8\u6577\u8A2D\u4E2D\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u901A\u5E38\u30E2\u30FC\u30C9\u306B\u306A\u3063\u305F\u3089\u300C\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u300D\u3092\u62BC\u3057\u307E\u3057\u3087\u3046\u3002", ui("#belts"), "observe", "beltoff"),
  S("06-07", 6, "\u5149\u308B\u30D9\u30EB\u30C8\u3092\u7D20\u65E9\u304F2\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u64A4\u53BB\u3057\u3066\u304F\u3060\u3055\u3044\u30021\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u300C\u{1F5D1}\u300D\u3067\u3082\u64A4\u53BB\u3067\u304D\u307E\u3059\u3002", cell(4, 12), "act", "removed:armor-slot", ["\u30D9\u30EB\u30C8\u6577\u8A2D\u4E2D\u306A\u3089\u5148\u306B\u6577\u8A2D\u30DC\u30BF\u30F3\u3092\u62BC\u3057\u3066\u89E3\u9664\u3057\u307E\u3059\u3002", "\u30D9\u30EB\u30C8\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u73FE\u308C\u308B\u300C\u{1F5D1}\u300D\u304B\u3089\u64A4\u53BB\u3057\u3066\u3082\u304B\u307E\u3044\u307E\u305B\u3093\u3002"]),
  S("06-08", 6, "\u5EFA\u7BC9\u30E1\u30CB\u30E5\u30FC\u306E\u300C\u52A0\u5DE5\u300D\u30BF\u30D6\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui('.tab[data-category="process"]'), "act", "tab:process"),
  S("06-09", 6, "\u300C\u52A0\u5DE5\u7089\u300D\uFF08\u5EFA\u7BC9\u8CC7\u675020\uFF09\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002", selected("smelter"), "act", "select:smelter"),
  S("06-10", 6, "\u7A7A\u3051\u305F\u5149\u308B\u30DE\u30B9\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u52A0\u5DE5\u7089\u3092\u4EEE\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(4, 12), "act", "pending:smelter@4,12"),
  S("06-11", 6, "\u52A0\u5DE5\u7089\u306E\u6A59\u8272\u306E\u51FA\u53E3\u3092\u53F3\u3078\u5411\u3051\u3001\u300C\u2713\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u5EFA\u7BC9\u3092\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#floatingActions"), "act", "placed:armor"),
  S("06-12", 6, "\u5149\u3063\u3066\u3044\u308B\u52A0\u5DE5\u7089\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3001\u65BD\u8A2D\u306E\u8A73\u7D30\u753B\u9762\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", cell(4, 12), "act", "facility:armor"),
  S("06-13", 6, "\u4E00\u89A7\u306E\u300C\u88C5\u7532\u677F\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u9244\u9271\u77F31\u500B\u304B\u30894\u79D2\u3067\u4F5C\u308C\u307E\u3059\u3002", panel(), "act", "recipe:armor"),
  S("06-14", 6, "\u8A73\u7D30\u753B\u9762\u53F3\u4E0A\u306E\u300C\xD7\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002", panel(), "act", "facilityclose"),
  S("06-15", 6, "\u52A0\u5DE5\u7089\u306E\u5DE6\u53F3\u306B\u306F\u65E2\u5B58\u306E\u30D9\u30EB\u30C8\u304C\u3042\u308A\u307E\u3059\u3002\u88C5\u7532\u677F\u304C\u6B69\u5175\u5DE5\u5834\u306B\u5C4A\u3044\u305F\u3089\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002", path([[3, 12], [5, 12]]), "observe", "infantry:has-armor"),
  S("06-16", 6, "\u6B21\u306F\u706B\u85AC\u3092\u4F5C\u308A\u307E\u3059\u3002\u300C\u63A1\u96C6\u300D\u30BF\u30D6\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui('.tab[data-category="gather"]'), "act", "tab:gather"),
  S("06-17", 6, "\u300C\u5316\u5B66\u8CC7\u6E90\u63A1\u96C6\u300D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", selected("chem"), "act", "select:chem"),
  S("06-18", 6, "\u5149\u308B\u5316\u5B66\u8CC7\u6E90\u30BE\u30FC\u30F3\u306E\u5DE6\u4E0A\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(2, 17, 2, 2), "act", "pending:chem@2,17"),
  S("06-19", 6, "\u300C\u2713\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3001\u5316\u5B66\u8CC7\u6E90\u63A1\u96C6\u65BD\u8A2D\u3092\u5EFA\u7BC9\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#floatingActions"), "act", "placed:chem"),
  S("06-20", 6, "\u3082\u3046\u4E00\u5EA6\u300C\u52A0\u5DE5\u300D\u30BF\u30D6\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui('.tab[data-category="process"]'), "act", "tab:process"),
  S("06-21", 6, "\u300C\u52A0\u5DE5\u7089\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002", selected("smelter"), "act", "select:smelter"),
  S("06-22", 6, "\u5149\u308B\u30DE\u30B9\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u706B\u85AC\u7528\u306E\u52A0\u5DE5\u7089\u3092\u4EEE\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(4, 13), "act", "pending:smelter@4,13"),
  S("06-23", 6, "\u51FA\u53E3\u3092\u53F3\u306B\u5411\u3051\u3001\u300C\u2713\u300D\u3067\u5EFA\u7BC9\u3092\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#floatingActions"), "act", "placed:gunpowder"),
  S("06-24", 6, "\u65B0\u3057\u3044\u52A0\u5DE5\u7089\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u8A73\u7D30\u753B\u9762\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", cell(4, 13), "act", "facility:gunpowder"),
  S("06-25", 6, "\u4E00\u89A7\u306E\u300C\u706B\u85AC\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5316\u5B66\u8CC7\u6E901\u500B\u304B\u30893\u79D2\u3067\u4F5C\u308C\u307E\u3059\u3002", panel(), "act", "recipe:gunpowder"),
  S("06-26", 6, "\u8A73\u7D30\u753B\u9762\u306E\u300C\xD7\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002", panel(), "act", "facilityclose"),
  S("06-27", 6, "\u300C\u30D9\u30EB\u30C8\u6577\u8A2D\u300D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u6577\u8A2D\u30E2\u30FC\u30C9\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#belts"), "act", "beltmode"),
  S("06-28", 6, "\u5316\u5B66\u8CC7\u6E90\u63A1\u96C6\u65BD\u8A2D\u306E\u4E0A\u7AEF\u3092\u59CB\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(3, 17), "act", "beltstart:chemical-vertical"),
  S("06-29", 6, "\u4E0A\u306E\u5149\u308B\u30DE\u30B9\u3092\u7D42\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5316\u5B66\u8CC7\u6E90\u304C\u4E0A\u3078\u6D41\u308C\u308B\u30D9\u30EB\u30C8\u306B\u306A\u308A\u307E\u3059\u3002", path([[3, 16], [3, 15], [3, 14], [3, 13]]), "act", "belt:chemical-vertical"),
  S("06-30", 6, "\u4ECA\u7F6E\u3044\u305F\u30D9\u30EB\u30C8\u306E\u7D42\u70B9\u3092\u59CB\u70B9\u3068\u3057\u3066\u3001\u3082\u30461\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(3, 13), "act", "beltstart:chemical-input"),
  S("06-31", 6, "\u53F3\u96A3\u306E\u706B\u85AC\u7528\u52A0\u5DE5\u7089\u3092\u7D42\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u7D20\u6750\u304C\u52A0\u5DE5\u7089\u306B\u5165\u308B\u5411\u304D\u306B\u306A\u308A\u307E\u3059\u3002", cell(4, 13), "act", "belt:chemical-input"),
  S("06-32", 6, "\u706B\u85AC\u7528\u52A0\u5DE5\u7089\u3092\u59CB\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(4, 13), "act", "beltstart:gunpowder-output"),
  S("06-33", 6, "\u6B69\u5175\u5DE5\u5834\u306E\u5DE6\u7AEF\u3092\u7D42\u70B9\u306B\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5DE5\u5834\u3078\u706B\u85AC\u3092\u9001\u308B\u30D9\u30EB\u30C8\u304C\u3067\u304D\u307E\u3059\u3002", cell(5, 13), "act", "belt:gunpowder-output"),
  S("06-34", 6, "\u300C\u30D9\u30EB\u30C8\u6577\u8A2D\u4E2D\u300D\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u3066\u901A\u5E38\u30E2\u30FC\u30C9\u306B\u623B\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#belts"), "observe", "beltoff"),
  S("06-35", 6, "\u6B69\u5175\u5DE5\u5834\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u8A73\u7D30\u753B\u9762\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", cell(6, 12, 3, 2), "act", "facility:infantry"),
  S("06-36", 6, "\u4E00\u89A7\u306E\u300C\u91CD\u88C5\u6B69\u5175\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u88C5\u7532\u677F\u3068\u706B\u85AC\u304C\u305D\u308D\u3046\u306814\u79D2\u3067\u88FD\u9020\u3057\u307E\u3059\u3002", panel(), "act", "recipe:heavy"),
  S("06-37", 6, "\u8A73\u7D30\u753B\u9762\u306E\u300C\xD7\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002", panel(), "act", "facilityclose"),
  S("06-38", 6, "\u91CD\u88C5\u6B69\u5175\u304C\u5009\u5EAB\u3092\u901A\u3063\u3066\u624B\u672D\u306B\u51FA\u8377\u3055\u308C\u308B\u307E\u3067\u898B\u5B88\u308A\u307E\u3057\u3087\u3046\u3002\u624B\u672D\u306B\u5C4A\u3044\u305F\u3089\u300C\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(10, 10), "observe", "shipped:heavy", ["\u5009\u5EAB\u306E\u51FA\u8377\u65B9\u5F0F\u304C\u300C\u7A2E\u985E\u6307\u5B9A\u2192\u30E6\u30CB\u30C3\u30C8\u300D\u304B\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "\u624B\u672D\u304C\u6E80\u676F\u306E\u5834\u5408\u306F\u6226\u95D8\u753B\u9762\u3067\u8EFD\u88C5\u6B69\u5175\u30921\u30FB4\u30FB5\u5217\u76EE\u306E\u7A7A\u304D\u67A0\u3078\u914D\u7F6E\u3057\u3001\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002\u5009\u5EAB\u306E\u30AB\u30FC\u30C9\u540D\u6307\u5B9A\u3067\u91CD\u88C5\u6B69\u5175\u3092\u512A\u5148\u3057\u3001\u5C4A\u3044\u305F\u3089\u30E6\u30CB\u30C3\u30C8\u6307\u5B9A\u306B\u623B\u305B\u307E\u3059\u3002"]),
  S("06-39", 6, "\u300C\u6226\u95D8\u753B\u9762\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u6226\u5834\u3078\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002", ui("#battleButton"), "act", "battleview"),
  S("06-40", 6, "\u624B\u672D\u306E\u91CD\u88C5\u6B69\u5175\u3092\u62BC\u3057\u305F\u307E\u307E\u3001\u4E2D\u592E3\u5217\u76EE\u30FB\u81EA\u8ECD\u524D\u885B\u306E\u5149\u308B\u67A0\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u3001\u6307\u3092\u96E2\u3057\u3066\u304F\u3060\u3055\u3044\u3002", battle(2, 0), "act", "deployed:heavy", ["\u91CD\u88C5\u6B69\u5175\u306F\u3001\u5F8C\u885B\u306E\u8EFD\u88C5\u6B69\u5175\u3068\u540C\u30583\u5217\u76EE\u306E\u300C\u524D\u885B\u300D\u3067\u3059\u3002"]),
  S("06-41", 6, "\u5F8C\u885B\u3092\u5B88\u308B\u6E96\u5099\u304C\u3067\u304D\u307E\u3057\u305F\u3002\u300C\u6B21\u3078\u300D\u3092\u62BC\u3059\u3068\u6226\u95D8\u3092\u518D\u958B\u3057\u307E\u3059\u3002\u524D\u885B\u304C\u653B\u6483\u3092\u53D7\u3051\u6B62\u3081\u308B\u69D8\u5B50\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", battle(2, 0)),
  S("06-42", 6, "\u91CD\u88C5\u6B69\u5175\u304C\u7A81\u6483\u73ED\u306E\u653B\u6483\u3092\u53D7\u3051\u305F\u3053\u3068\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u524D\u885B\u304C\u3044\u308B\u9593\u3001\u5F8C\u308D\u306E\u8EFD\u88C5\u6B69\u5175\u306F\u5B88\u3089\u308C\u307E\u3059\u3002", battle(2, 0), "observe", "heavy:damaged"),
  S("06-43", 6, "\u4ECA\u5EA6\u306F\u7A81\u6483\u73ED\u3092\u6483\u7834\u3059\u308B\u307E\u3067\u6226\u95D8\u3092\u7D9A\u3051\u307E\u3059\u3002\u6483\u7834\u3067\u304D\u305F\u3089\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u9032\u307F\u307E\u3057\u3087\u3046\u3002", battle(2, 0, 1), "observe", "assault:defeated"),
  S("06-44", 6, "\u91CD\u88C5\u6B69\u5175\u304C\u524D\u3067\u53D7\u3051\u6B62\u3081\u3001\u5F8C\u885B\u306E\u8EFD\u88C5\u6B69\u5175\u304C\u653B\u6483\u3092\u7D9A\u3051\u307E\u3057\u305F\u3002\u3053\u308C\u3067\u524D\u885B\u3068\u5F8C\u885B\u306E\u5F79\u5272\u3092\u5B66\u3079\u307E\u3057\u305F\u3002", battle(2, 0)),
  // Chapter 7: a separate lane and continued factory operation.
  S("07-01", 7, "\u6226\u5834\u306B\u306F\u6A2A\u306B5\u5217\u3042\u308A\u307E\u3059\u3002\u3053\u308C\u307E\u3067\u306F\u4E2D\u592E3\u5217\u76EE\u3067\u6226\u3044\u307E\u3057\u305F\u304C\u3001\u4ECA\u5EA6\u306F\u5225\u306E\u5217\u306B\u6575\u304C\u73FE\u308C\u307E\u3059\u3002", ui(".combat-battlefield")),
  S("07-02", 7, "2\u5217\u76EE\u306E\u6575\u524D\u885B\u306B\u6CE8\u76EE\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u540C\u3058\u5217\u306B\u5473\u65B9\u304C\u3044\u306A\u3051\u308C\u3070\u3001\u81EA\u8ECD\u672C\u4F53\u304C\u653B\u6483\u3055\u308C\u307E\u3059\u3002\u4ECA\u306F\u6226\u95D8\u3060\u3051\u3092\u505C\u6B62\u3057\u3066\u3044\u307E\u3059\u3002", battle(FINAL_TRAINING.column, 0, 1), "observe", "flank:spawn"),
  S("07-03", 7, "\u6226\u95D8\u4E2D\u3082\u5DE5\u5834\u306F\u52D5\u304D\u7D9A\u3051\u307E\u3059\u3002\u300C\u5DE5\u696D\u753B\u9762\u3078\u623B\u308B\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u3001\u8FFD\u52A0\u306E\u30E6\u30CB\u30C3\u30C8\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", ui("#battleButton"), "act", "factoryview"),
  S("07-04a", 7, "\u5C0F\u578B\u5009\u5EAB\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u8A73\u7D30\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", cell(10, 10), "act", "warehouse:open"),
  S("07-04b", 7, "\u51FA\u8377\u65B9\u5F0F\u304C\u300C\u7A2E\u985E\u6307\u5B9A\u300D\u3001\u7A2E\u985E\u304C\u300C\u30E6\u30CB\u30C3\u30C8\u300D\u306B\u306A\u3063\u3066\u3044\u308B\u3053\u3068\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002\u9055\u3063\u3066\u3044\u305F\u3089\u9078\u629E\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u3066\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", panel(), "observe", "warehouse:unit"),
  S("07-04c", 7, "\u8A73\u7D30\u753B\u9762\u306E\u300C\xD7\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002", panel(), "act", "facilityclose"),
  S("07-04d", 7, "\u624B\u672D\u306B\u30E6\u30CB\u30C3\u30C8\u304C\u5C4A\u304F\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002\u3059\u3067\u306B\u30E6\u30CB\u30C3\u30C8\u304C\u3042\u308C\u3070\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u9032\u3081\u307E\u3059\u3002", cell(6, 12, 3, 2), "observe", "hand:unit", ["\u624B\u672D\u304C\u88DC\u52A9\u30AB\u30FC\u30C9\u3067\u6E80\u676F\u306A\u3089\u6226\u95D8\u753B\u9762\u3067\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u3044\u3001\u5DE5\u5834\u3078\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002", "\u5009\u5EAB\u304C\u8CC7\u6750\u8ABF\u9054\u3067\u6E80\u676F\u306A\u3089\u3001\u4E00\u6642\u7684\u306B\u88DC\u52A9\u3092\u51FA\u8377\u3057\u3066\u624B\u672D\u304B\u3089\u4F7F\u7528\u3057\u3001\u518D\u3073\u30E6\u30CB\u30C3\u30C8\u6307\u5B9A\u306B\u623B\u3057\u307E\u3057\u3087\u3046\u3002"]),
  S("07-05a", 7, "\u300C\u6226\u95D8\u753B\u9762\u300D\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", ui("#battleButton"), "act", "battleview"),
  S("07-05b", 7, "\u624B\u672D\u306E\u30E6\u30CB\u30C3\u30C8\u3092\u62BC\u3057\u305F\u307E\u307E\u3001\u81EA\u8ECD2\u5217\u76EE\u306E\u5149\u3063\u3066\u3044\u308B\u5F8C\u885B\u67A0\u307E\u3067\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u6307\u3092\u96E2\u3057\u3066\u304F\u3060\u3055\u3044\u3002", battle(FINAL_TRAINING.column, FINAL_TRAINING.row), "act", "flank:deployed"),
  S("07-06", 7, "2\u5217\u76EE\u306B\u3082\u5473\u65B9\u3092\u914D\u7F6E\u3067\u304D\u307E\u3057\u305F\u3002\u6575\u3068\u540C\u3058\u5217\u3092\u5B88\u308B\u3053\u3068\u3067\u3001\u672C\u4F53\u3078\u306E\u653B\u6483\u3092\u9632\u3052\u307E\u3059\u3002", battle(FINAL_TRAINING.column, FINAL_TRAINING.row)),
  S("07-07", 7, "\u3053\u308C\u3067\u5DE5\u5834\u304B\u3089\u5FC5\u8981\u306A\u30AB\u30FC\u30C9\u3092\u51FA\u8377\u3057\u3001\u8907\u6570\u306E\u5217\u3092\u5B88\u308B\u57FA\u672C\u3092\u5B66\u3073\u307E\u3057\u305F\u3002", null),
  // Chapter 8: free play, tutorial-only short headquarters battle.
  S("08-01", 8, "\u6700\u5F8C\u306F\u81EA\u5206\u3067\u6575\u672C\u4F53\u3092\u6483\u7834\u3057\u307E\u3057\u3087\u3046\u3002\u6F14\u7FD2\u3092\u77ED\u304F\u3059\u308B\u305F\u3081\u3001\u3053\u3053\u304B\u3089\u4E21\u8ECD\u306E\u672C\u4F53HP\u3092400\u306B\u8A2D\u5B9A\u3057\u307E\u3059\u3002\u901A\u5E38\u5BFE\u6226\u306F10000\u3067\u3059\u3002", ui("#combatEnemy")),
  S("08-02", 8, "\u6575\u306E\u524D\u885B\u3068\u5F8C\u885B\u304C\u7A7A\u3044\u3066\u3044\u308B\u5217\u306A\u3089\u672C\u4F53\u3078\u653B\u6483\u3067\u304D\u307E\u3059\u3002\u5149\u3063\u3066\u3044\u308B\u5217\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", { type: "open-lane" }),
  S("08-03", 8, "\u6E96\u5099\u304C\u3067\u304D\u305F\u3089\u300C\u6226\u95D8\u518D\u958B\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u3053\u3053\u304B\u3089\u306F\u5DE5\u5834\u3082\u6226\u5834\u3082\u81EA\u7531\u306B\u64CD\u4F5C\u3067\u304D\u307E\u3059\u3002", null),
  S("08-04", 8, "\u6575\u672C\u4F53\u306EHP\u30920\u306B\u3057\u307E\u3057\u3087\u3046\u3002\u5FC5\u8981\u306A\u3089\u5DE5\u5834\u3078\u623B\u308A\u3001\u8FFD\u52A0\u306E\u30E6\u30CB\u30C3\u30C8\u3092\u751F\u7523\u3057\u3066\u304F\u3060\u3055\u3044\u3002", null, "observe", "final:won", ["\u6575\u306E\u3044\u306A\u3044\u5217\u306E\u7A7A\u304D\u67A0\u3078\u624B\u672D\u306E\u30E6\u30CB\u30C3\u30C8\u3092\u30C9\u30E9\u30C3\u30B0\u3059\u308B\u3068\u3001\u672C\u4F53\u3092\u76F4\u63A5\u653B\u6483\u3067\u304D\u307E\u3059\u3002", "\u624B\u672D\u304C\u8DB3\u308A\u306A\u3051\u308C\u3070\u5009\u5EAB\u3068\u91CD\u88C5\u6B69\u5175\u306E\u751F\u7523\u30E9\u30A4\u30F3\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"]),
  S("08-05", 8, "\u304A\u3081\u3067\u3068\u3046\u3054\u3056\u3044\u307E\u3059\u3002\u57FA\u790E\u6F14\u7FD2\u30AF\u30EA\u30A2\u3067\u3059\uFF01 \u65BD\u8A2D\u306E\u5EFA\u7BC9\u3001\u30D9\u30EB\u30C8\u306E\u63A5\u7D9A\u3068\u64A4\u53BB\u3001\u8CC7\u6750\u8ABF\u9054\u3001\u5009\u5EAB\u306E\u51FA\u8377\u8A2D\u5B9A\u3001\u524D\u885B\u30FB\u5F8C\u885B\u30015\u5217\u306E\u4F7F\u3044\u5206\u3051\u3092\u5B66\u3073\u307E\u3057\u305F\u3002", null),
  S("08-06", 8, "\u300C\u30E1\u30CB\u30E5\u30FC\u3078\u623B\u308B\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u6F14\u7FD2\u3092\u7D42\u4E86\u3057\u307E\u3057\u3087\u3046\u3002\u6B21\u306ECPU\u5BFE\u6226\u306F\u65B0\u3057\u3044\u5DE5\u5834\u304B\u3089\u59CB\u307E\u308A\u307E\u3059\u3002", null)
];

// src/advanced-factory-training.js
var ADVANCED_ID = "A-01";
var ADVANCED_ROUTES = Object.freeze([[[4, 4], [4, 8]], [[4, 8], [6, 8]], [[8, 9], [10, 9]]]);
var ADVANCED_STEPS = [
  S("A-01-01", 1, "\u88DC\u52A9\u5DE5\u5834\u3067\u306F\u8CC7\u6750\u8ABF\u9054\u3092\u88FD\u9020\u3067\u304D\u307E\u3059\u304C\u3001\u6B69\u5175\u5DE5\u5834\u306B\u306F\u7D20\u6750\u304C\u5C4A\u3044\u3066\u3044\u307E\u305B\u3093\u3002\u4ECA\u56DE\u306F\u5206\u5C90\u3068\u5408\u6D41\u3092\u4F7F\u3063\u3066\u4E21\u65B9\u306E\u30AB\u30FC\u30C9\u3092\u51FA\u8377\u3057\u307E\u3057\u3087\u3046\u3002", null),
  S("A-01-02", 1, "\u6B69\u5175\u5DE5\u5834\u306B\u9EC4\u8272\u3044\uFF01\u304C\u51FA\u3066\u3044\u305F\u3089\u7D20\u6750\u4E0D\u8DB3\u306E\u5408\u56F3\u3067\u3059\u3002\u5DE5\u5834\u3092\u30BF\u30C3\u30D7\u3057\u3066\u7406\u7531\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(6, 8, 3, 2), "act", "advanced:inspect"),
  S("A-01-03", 1, "\u8EFD\u88C5\u6B69\u5175\u306B\u306F\u9244\u9271\u77F3\u304C\u5FC5\u8981\u3067\u3059\u3002\u63A1\u96C6\u65BD\u8A2D\u3092\u5897\u3084\u3055\u305A\u3001\u65E2\u5B58\u306E\u30D9\u30EB\u30C8\u304B\u3089\u7D20\u6750\u3092\u5206\u3051\u3066\u307F\u307E\u3057\u3087\u3046\u3002", ui("#modalPanel")),
  S("A-01-04", 1, "\u8A73\u7D30\u753B\u9762\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002", ui("#modalPanel .modal-heading button"), "act", "facilityclose"),
  S("A-01-05", 1, "\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u958B\u304D\u307E\u3059\u3002\u65E2\u5B58\u30D9\u30EB\u30C8\u3092\u59CB\u70B9\u306B\u3059\u308B\u3068\u5206\u5C90\u3092\u4F5C\u308C\u307E\u3059\u3002", ui("#belts"), "act", "beltmode"),
  S("A-01-06", 1, "\u5149\u3063\u3066\u3044\u308B\u65E2\u5B58\u30D9\u30EB\u30C8\u3092\u59CB\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(4, 4), "act", "advanced:start:0", ["\u65E2\u5B58\u306E\u9244\u9271\u77F3\u30D9\u30EB\u30C8\u3092\u59CB\u70B9\u3068\u3057\u3066\u9078\u3076\u3068\u3001\u65B0\u3057\u3044\u5206\u5C90\u3092\u4F5C\u308C\u307E\u3059\u3002"]),
  S("A-01-07", 1, "\u4E0B\u306E\u5149\u308B\u30DE\u30B9\u3092\u7D42\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002\u5143\u306E\u30D9\u30EB\u30C8\u306F\u305D\u306E\u307E\u307E\u6B8B\u308A\u307E\u3059\u3002", cell(4, 8), "act", "advanced:route:0", ["\u5206\u5C90\u70B9\u304B\u3089\u771F\u4E0B\u3078\u30D9\u30EB\u30C8\u3092\u5F15\u304D\u307E\u3059\u3002\u59CB\u70B9\u304C\u89E3\u9664\u3055\u308C\u305F\u5834\u5408\u306F\u3001\u5143\u306E\u5149\u308B\u30D9\u30EB\u30C8\u304B\u3089\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002"]),
  S("A-01-08", 1, "\u65B0\u3057\u3044\u30D9\u30EB\u30C8\u306E\u7D42\u70B9\u3092\u59CB\u70B9\u306B\u3057\u3066\u3001\u6B69\u5175\u5DE5\u5834\u306E\u5DE6\u7AEF\u307E\u3067\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", cell(6, 8), "act", "advanced:route:1", ["\u4E0B\u306B\u4F38\u3070\u3057\u305F\u30D9\u30EB\u30C8\u306E\u7D42\u70B9\u3092\u30BF\u30C3\u30D7\u3057\u3001\u6B69\u5175\u5DE5\u5834\u306E\u5DE6\u4E0A\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002"]),
  S("A-01-09", 1, "\u9244\u9271\u77F3\u304C\u6B69\u5175\u5DE5\u5834\u306B\u5C4A\u3044\u3066\u3001\u8EFD\u88C5\u6B69\u5175\u306E\u88FD\u9020\u304C\u59CB\u307E\u308B\u307E\u3067\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", cell(6, 8, 3, 2), "observe", "advanced:production"),
  S("A-01-10", 1, "\u4ECA\u5EA6\u306F\u5408\u6D41\u3067\u3059\u3002\u6B69\u5175\u5DE5\u5834\u306E\u53F3\u4E0B\u306E\u30DE\u30B9\u3092\u59CB\u70B9\u306B\u3057\u3001\u53F3\u5074\u306E\u65E2\u5B58\u30D9\u30EB\u30C8\u3092\u7D42\u70B9\u306B\u3059\u308B\u3068\u3001\u5B8C\u6210\u30AB\u30FC\u30C9\u304C\u540C\u3058\u642C\u9001\u8DEF\u306B\u5165\u308A\u307E\u3059\u3002", cell(10, 9), "act", "advanced:route:2", ["\u6B69\u5175\u5DE5\u5834\u306E\u53F3\u4E0B\u304B\u3089\u3001\u53F3\u30782\u30DE\u30B9\u5148\u306E\u65E2\u5B58\u30D9\u30EB\u30C8\u307E\u3067\u76F4\u7DDA\u3092\u5F15\u304D\u307E\u3059\u3002"]),
  S("A-01-11", 1, "\u8CC7\u6750\u8ABF\u9054\u3068\u8EFD\u88C5\u6B69\u5175\u304C\u5B9F\u969B\u306B\u51FA\u8377\u3055\u308C\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002\u624B\u672D\u304C\u6E80\u676F\u306A\u3089\u6226\u95D8\u753B\u9762\u3067\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u3063\u3066\u7A7A\u304D\u3092\u4F5C\u308C\u307E\u3059\u3002", cell(11, 11, 2, 2), "observe", "advanced:shipment"),
  S("A-01-12", 1, "\u5206\u5C90\u3057\u3066\u3082\u63A1\u96C6\u91CF\u306F\u5897\u3048\u307E\u305B\u3093\u3002\u5408\u6D41\u5148\u306E\u30D9\u30EB\u30C8\u306B\u3082\u642C\u9001\u80FD\u529B\u306E\u9650\u754C\u304C\u3042\u308A\u307E\u3059\u3002\u7D20\u6750\u4E0D\u8DB3\u3084\u8A70\u307E\u308A\u306E\u8B66\u544A\u3092\u53C2\u8003\u306B\u8ABF\u6574\u3057\u307E\u3057\u3087\u3046\u3002", null),
  S("A-01-13", 1, "\u5206\u5C90\u3068\u5408\u6D41\u306E\u6F14\u7FD2\u306F\u5B8C\u4E86\u3067\u3059\u3002", null, "observe", "advanced:shipment")
];
function prepareAdvanced(factory2) {
  factory2.money = 1e3;
  placeTrainingBuildings(factory2, "\u5FDC\u7528\u6F14\u7FD2\u521D\u671F\u5316", [["iron", 2, 4], ["support", 6, 4, "card_1_support"], ["infantry", 6, 8, "card_2_infantry"]].map(([kind, x, y, recipe2]) => [kind, x, y, 0, recipe2]));
  placeTrainingRoutes(factory2, "\u5FDC\u7528\u6F14\u7FD2\u521D\u671F\u5316", FIRST_BELTS.map((s4) => [s4.from, s4.to]));
  factory2.money = 100;
}
__name(prepareAdvanced, "prepareAdvanced");
function edge(f, a8, b) {
  const p = beltAt(f, ...a8), q = beltAt(f, ...b);
  return !!(p && q && p.next.includes(q.id));
}
__name(edge, "edge");
function routeReady(f, i) {
  if (i === 0) return edge(f, [4, 4], [5, 4]) && [4, 5, 6, 7].every((y) => edge(f, [4, y], [4, y + 1]));
  if (i === 1) return edge(f, [4, 8], [5, 8]) && beltAt(f, 5, 8)?.outDirection === 0;
  if (i === 2) return edge(f, [9, 9], [10, 9]) && edge(f, [10, 8], [10, 9]) && edge(f, [10, 9], [10, 10]);
  return false;
}
__name(routeReady, "routeReady");
function advancedReady(f, check, ui2) {
  const b = f.buildings.find((b2) => b2.kind === "infantry" && b2.x === 6 && b2.y === 8);
  if (check === "advanced:inspect") return !!b && ui2.facilityId === b.id;
  if (check === "advanced:start:0") return ui2.beltStart?.x === 4 && ui2.beltStart?.y === 4;
  if (check.startsWith("advanced:route:")) return routeReady(f, Number(check.at(-1)));
  if (check === "advanced:production") return !!b && b.recipe === "card_2_infantry" && (b.progress > 0 || itemName(b.output) === "\u8EFD\u88C5\u6B69\u5175" || f.shipped.some((v) => itemName(v) === "\u8EFD\u88C5\u6B69\u5175"));
  if (check === "advanced:shipment") return [0, 1, 2].every((i) => routeReady(f, i)) && ["\u8CC7\u6750\u8ABF\u9054", "\u8EFD\u88C5\u6B69\u5175"].every((name) => f.shipped.some((v) => itemName(v) === name));
  return false;
}
__name(advancedReady, "advancedReady");
function advancedGuidance({ step: step2, ui: ui2, inBattle, modalVisible, factory: factory2 }) {
  const check = step2.check || "";
  const selector = /* @__PURE__ */ __name((s4) => ({ type: "ui", selector: s4 }), "selector");
  if (inBattle && check && check !== "advanced:shipment") return guidance(selector("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u3063\u3066\u6F14\u7FD2\u3092\u7D9A\u3051\u307E\u3057\u3087\u3046\u3002");
  if (modalVisible && (check.startsWith("advanced:route:") || check === "beltmode" || check === "advanced:start:0")) return guidance(selector("#modalPanel .modal-heading button"), "\u8A73\u7D30\u753B\u9762\u3092\u9589\u3058\u3066\u3001\u76E4\u9762\u306E\u64CD\u4F5C\u306B\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
  if (check.startsWith("advanced:route:")) {
    const [from, to] = ADVANCED_ROUTES[Number(check.at(-1))];
    if (ui2.tool !== "belt") return guidance(selector("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
    if (!ui2.beltStart) return guidance(cell(...from), check === "advanced:route:2" ? "\u5408\u6D41\u3092\u4F5C\u308A\u307E\u3059\u3002\u6B69\u5175\u5DE5\u5834\u306E\u53F3\u4E0B\u3092\u59CB\u70B9\u306B\u3057\u3001\u65E2\u5B58\u30D9\u30EB\u30C8\u3092\u7D42\u70B9\u306B\u9078\u3073\u307E\u3057\u3087\u3046\u3002" : "\u5149\u3063\u3066\u3044\u308B\u30D9\u30EB\u30C8\u3092\u59CB\u70B9\u3068\u3057\u3066\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    if (ui2.beltStart.x !== from[0] || ui2.beltStart.y !== from[1]) return guidance(selector("#belts"), "\u59CB\u70B9\u304C\u7570\u306A\u308A\u307E\u3059\u3002\u30D9\u30EB\u30C8\u6577\u8A2D\u30DC\u30BF\u30F3\u3067\u4E00\u5EA6\u89E3\u9664\u3057\u3066\u3001\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    return guidance(cell(...to), check === "advanced:route:2" ? "\u5149\u3063\u3066\u3044\u308B\u65E2\u5B58\u30D9\u30EB\u30C8\u3092\u7D42\u70B9\u306B\u30BF\u30C3\u30D7\u3059\u308B\u3068\u3001\u5B8C\u6210\u30AB\u30FC\u30C9\u306E\u7D4C\u8DEF\u304C\u5408\u6D41\u3057\u307E\u3059\u3002" : check === "advanced:route:1" ? "\u5149\u3063\u3066\u3044\u308B\u6B69\u5175\u5DE5\u5834\u306E\u5DE6\u7AEF\u3092\u7D42\u70B9\u306B\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002" : step2.text);
  }
  if (check === "advanced:start:0" && ui2.tool !== "belt") return guidance(selector("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
  if (check === "advanced:inspect" && ui2.tool === "belt") return guidance(selector("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u3057\u3066\u304B\u3089\u3001\u6B69\u5175\u5DE5\u5834\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
  if (check === "advanced:shipment" && inBattle) {
    if (advancedReady(factory2, check, ui2)) return guidance(selector("#battleButton"), "\u4E21\u65B9\u306E\u30AB\u30FC\u30C9\u304C\u51FA\u8377\u3055\u308C\u307E\u3057\u305F\u3002\u5DE5\u696D\u753B\u9762\u3078\u623B\u3063\u3066\u78BA\u8A8D\u3057\u3066\u3082\u3001\u3053\u3053\u304B\u3089\u6B21\u3078\u9032\u3093\u3067\u3082\u69CB\u3044\u307E\u305B\u3093\u3002");
    return guidance(selector("#combatHand"), "\u8CC7\u6750\u8ABF\u9054\u3092\u6226\u5834\u4E2D\u592E\u3078\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002\u6B21\u306E\u30AB\u30FC\u30C9\u304C\u5C4A\u3044\u3066\u6E80\u676F\u306B\u306A\u3063\u305F\u3089\u3001\u7E70\u308A\u8FD4\u3057\u4F7F\u3063\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  return null;
}
__name(advancedGuidance, "advancedGuidance");
function advancedFeedback(factory2, step2, outcomeReady) {
  if (step2.check === "advanced:shipment" && !outcomeReady && factory2.hand.every(Boolean)) return "\u624B\u672D\u304C\u6E80\u676F\u3067\u3059\u3002\u6226\u95D8\u753B\u9762\u3067\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u518D\u3073\u6E80\u676F\u306B\u306A\u3063\u305F\u3089\u7E70\u308A\u8FD4\u3057\u307E\u3057\u3087\u3046\u3002";
  return "";
}
__name(advancedFeedback, "advancedFeedback");

// src/advanced-assembly-training.js
function prepareAssembly(f) {
  f.zones = ASSEMBLY_ZONES.map((z) => ({ ...z }));
  f.money = 350;
}
__name(prepareAssembly, "prepareAssembly");
var a7 = /* @__PURE__ */ __name((n, text, check, focus2 = null, kind = "act") => S(`A-02-${String(n).padStart(2, "0")}`, 1, text, focus2, kind, check), "a");
var ASSEMBLY_STEPS = [
  a7(1, "\u4ECA\u56DE\u306F\u7A7A\u306E\u5DE5\u5834\u304B\u3089\u81EA\u8D70\u7832\u3092\u4F5C\u308A\u307E\u3059\u3002\u30AB\u30FC\u30C9\u8A73\u7D30\u3067\u4F5C\u308A\u65B9\u3092\u8ABF\u3079\u3001\u6700\u5F8C\u306B\u6226\u95D8\u3067\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002", null, null, "next"),
  a7(2, "\u8ECA\u4E21\u30FB\u91CD\u5DE5\u696D\u5DE5\u5834\u30921\u53F0\u5EFA\u7BC9\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5149\u3063\u3066\u3044\u308B\u63A8\u5968\u4F4D\u7F6E\u3078\u914D\u7F6E\u3057\u3001\u5411\u304D\u3092\u5408\u308F\u305B\u3066\u78BA\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002", "advanced:assembly:vehicle"),
  a7(3, "\u8ECA\u4E21\u5DE5\u5834\u3092\u958B\u304D\u3001\u81EA\u8D70\u7832\u306E\u30EC\u30B7\u30D4\u30AB\u30FC\u30C9\u3092\u9577\u62BC\u3057\u3057\u3066\u8A73\u7D30\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002", "advanced:assembly:detail:\u81EA\u8D70\u7832"),
  a7(22, "\u5DE6\u5074\u306E\u300C\u4F5C\u308A\u65B9\u300D\u3092\u898B\u3066\u307F\u307E\u3057\u3087\u3046\u3002\u81EA\u8D70\u7832\u306F\u7CBE\u5BC6\u6A5F\u68B0\u30FB\u9AD8\u6027\u80FD\u5F3E\u85AC\u30FB\u71C3\u6599\u3092\u8ECA\u4E21\u5DE5\u5834\u3067\u52A0\u5DE5\u3057\u3066\u4F5C\u308A\u307E\u3059\u3002", null, ui("#cardDetailPanel .card-detail-grid > section:first-child"), "next"),
  a7(4, "\u5DE6\u5074\u306E\u300C\u4F5C\u308A\u65B9\u300D\u304B\u3089\u7CBE\u5BC6\u6A5F\u68B0\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3057\u3087\u3046\u3002\u7D20\u6750\u306E\u4F5C\u308A\u65B9\u3082\u8ABF\u3079\u3089\u308C\u307E\u3059\u3002", "advanced:assembly:detail:\u7CBE\u5BC6\u6A5F\u68B0", ui('#cardDetailPanel .card-ingredient [aria-label="\u7CBE\u5BC6\u6A5F\u68B0 \u306E\u8A73\u7D30\u3092\u958B\u304F"]')),
  a7(23, "\u7CBE\u5BC6\u6A5F\u68B0\u306F\u9244\u6750\u3068\u9285\u7DDA\u3092\u7D44\u7ACB\u52A0\u5DE5\u6A5F\u3067\u7D44\u307F\u5408\u308F\u305B\u3066\u4F5C\u308B\u7D20\u6750\u3067\u3059\u3002\u7D44\u7ACB\u52A0\u5DE5\u6A5F\u306F\u5F8C\u3067\u5B9F\u969B\u306B\u4F7F\u3063\u3066\u307F\u307E\u3057\u3087\u3046\u3002", null, ui("#cardDetailPanel .card-detail-grid > section:first-child"), "next"),
  a7(5, "\u3055\u3089\u306B\u9244\u6750\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "advanced:assembly:detail:\u9244\u6750", ui('#cardDetailPanel .card-ingredient [aria-label="\u9244\u6750 \u306E\u8A73\u7D30\u3092\u958B\u304F"]')),
  a7(24, "\u9244\u6750\u306F\u9244\u9271\u77F3\u3092\u52A0\u5DE5\u7089\u3067\u52A0\u5DE5\u3059\u308B\u3068\u4F5C\u308C\u307E\u3059\u3002\u4F7F\u7528\u65BD\u8A2D\u3068\u88FD\u9020\u6642\u9593\u3082\u3053\u3053\u3067\u78BA\u8A8D\u3067\u304D\u307E\u3059\u3002", null, ui("#cardDetailPanel .card-detail-grid > section:first-child"), "next"),
  a7(6, "\u9244\u9271\u77F3\u307E\u3067\u3055\u304B\u306E\u307C\u308A\u307E\u3057\u3087\u3046\u3002\u539F\u6599\u306F\u63A1\u96C6\u65BD\u8A2D\u304B\u3089\u5165\u624B\u3067\u304D\u307E\u3059\u3002", "advanced:assembly:detail:\u9244\u9271\u77F3", ui('#cardDetailPanel .card-ingredient [aria-label="\u9244\u9271\u77F3 \u306E\u8A73\u7D30\u3092\u958B\u304F"]')),
  a7(25, "\u9244\u9271\u77F3\u306F\u63A1\u96C6\u65BD\u8A2D\u304B\u3089\u76F4\u63A5\u5165\u624B\u3059\u308B\u539F\u6599\u3067\u3059\u3002\u3053\u308C\u3067\u5B8C\u6210\u30AB\u30FC\u30C9\u304B\u3089\u539F\u6599\u307E\u3067\u8ABF\u3079\u3089\u308C\u307E\u3057\u305F\u3002", null, ui("#cardDetailPanel .card-detail-grid > section:first-child"), "next"),
  a7(7, "\u4E0A\u90E8\u306E\u623B\u308B\u30DC\u30BF\u30F3\u3092\u62BC\u3059\u3068\u3001\u524D\u306E\u7D20\u6750\u306B\u623B\u308C\u307E\u3059\u3002", "advanced:assembly:detail:\u9244\u6750", ui("#cardDetailPanel .card-detail-actions button:first-child")),
  a7(8, "\u623B\u308B\u30DC\u30BF\u30F3\u3067\u81EA\u8D70\u7832\u307E\u3067\u623B\u308A\u3001\u6B8B\u308A\u306E\u7D20\u6750\u3082\u540C\u3058\u65B9\u6CD5\u3067\u8ABF\u3079\u3066\u307F\u307E\u3057\u3087\u3046\u3002\u8ABF\u67FB\u306F\u4EFB\u610F\u3067\u3059\u3002\u5FC5\u8981\u306A\u60C5\u5831\u3092\u78BA\u8A8D\u3057\u305F\u3089\u6B21\u3078\u9032\u3093\u3067\u304F\u3060\u3055\u3044\u3002", "advanced:assembly:research", null, "next"),
  a7(9, "\u8A73\u7D30\u3092\u9589\u3058\u3001\u8ECA\u4E21\u5DE5\u5834\u306E\u81EA\u8D70\u7832\u30EC\u30B7\u30D4\u3092\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "advanced:assembly:recipe"),
  a7(10, "\u5DE5\u5834\u3092\u8A2D\u8A08\u3057\u307E\u3059\u3002\u539F\u65994\u7A2E\u985E\u3092\u52A0\u5DE5\u3057\u3001\u9244\u6750\u306F2\u7A2E\u985E\u306E\u7D44\u7ACB\u7D20\u6750\u306B\u4F7F\u3044\u307E\u3059\u3002\u3053\u3053\u304B\u3089\u306F\u81EA\u7531\u306B\u5EFA\u7BC9\u3067\u304D\u307E\u3059\u3002\u64CD\u4F5C\u30AC\u30A4\u30C9\u3068\u5B8C\u6210\u56F3\u306F\u5FC5\u8981\u306A\u3068\u304D\u3060\u3051\u4F7F\u3044\u307E\u3057\u3087\u3046\u3002", null, null, "next"),
  a7(11, "\u63A1\u96C6\u65BD\u8A2D\u3068\u52A0\u5DE5\u7089\u3092\u5EFA\u7BC9\u3057\u3001\u9244\u6750\u30FB\u9285\u7DDA\u30FB\u706B\u85AC\u30FB\u71C3\u6599\u3092\u5B9F\u969B\u306B\u88FD\u9020\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u9806\u756A\u3084\u914D\u7F6E\u306F\u81EA\u7531\u3067\u3059\u3002", "advanced:assembly:primary", null, "observe"),
  a7(26, "\u52A0\u5DE5\u7089\u306F\u539F\u6599\u3092\u52A0\u5DE5\u3057\u3001\u7D44\u7ACB\u52A0\u5DE5\u6A5F\u306F\u52A0\u5DE5\u6E08\u307F\u306E\u7D20\u6750\u306A\u3069\u3092\u7D44\u307F\u5408\u308F\u305B\u307E\u3059\u3002\u307E\u305A\u7CBE\u5BC6\u6A5F\u68B0\u7528\u306E\u7D44\u7ACB\u52A0\u5DE5\u6A5F\u30921\u53F0\u5EFA\u3066\u307E\u3057\u3087\u3046\u3002", null, null, "next"),
  a7(27, "\u7D44\u7ACB\u52A0\u5DE5\u6A5F\u3092\u5EFA\u3066\u3001\u7CBE\u5BC6\u6A5F\u68B0\uFF08\u9244\u6750\uFF0B\u9285\u7DDA\uFF09\u306E\u30EC\u30B7\u30D4\u3092\u8A2D\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002\u51FA\u53E3\u306E\u5411\u304D\u306B\u3082\u6CE8\u610F\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "advanced:assembly:assembler"),
  a7(28, "\u7CBE\u5BC6\u6A5F\u68B0\u306E\u30EC\u30B7\u30D4\u306B\u306F\u9244\u6750\u3068\u9285\u7DDA\u304C\u5FC5\u8981\u3067\u3059\u3002\u7247\u65B9\u3060\u3051\u3067\u306F\u88FD\u9020\u3067\u304D\u307E\u305B\u3093\u3002\u4E21\u65B9\u3092\u642C\u5165\u3057\u307E\u3057\u3087\u3046\u3002", "advanced:assembly:precision", null, "observe"),
  a7(12, "\u540C\u3058\u65B9\u6CD5\u3067\u9AD8\u6027\u80FD\u5F3E\u85AC\uFF08\u9244\u6750\uFF0B\u706B\u85AC\uFF09\u3082\u88FD\u9020\u3057\u307E\u3057\u3087\u3046\u3002\u9244\u6750\u306F\u5206\u5C90\u3067\u4F9B\u7D66\u3067\u304D\u307E\u3059\u3002", "advanced:assembly:secondary", null, "observe"),
  a7(13, "\u7CBE\u5BC6\u6A5F\u68B0\u30FB\u9AD8\u6027\u80FD\u5F3E\u85AC\u30FB\u71C3\u6599\u3092\u8ECA\u4E21\u5DE5\u5834\u3078\u9001\u308A\u3001\u81EA\u8D70\u7832\u3092\u51FA\u8377\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "advanced:assembly:shipment", null, "observe"),
  a7(14, "\u5B8C\u6210\u3057\u307E\u3057\u305F\uFF01 \u624B\u672D\u6574\u7406\u7528\u306E\u5473\u65B9\u306F\u6F14\u7FD2\u524D\u306B\u64A4\u53CE\u3057\u307E\u3059\u3002\u8A73\u7D30\u753B\u9762\u3092\u9589\u3058\u3001\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "advanced:assembly:battle", ui("#battleButton")),
  a7(15, "\u6575\u306E\u524D\u885B\u306F\u91CD\u88C5\u6B69\u5175\u3001\u5F8C\u885B\u306F\u8EFD\u88C5\u6B69\u5175\u3067\u3059\u3002\u624B\u672D\u306E\u81EA\u8D70\u7832\u3092\u30BF\u30C3\u30D7\u3057\u3001\u53F3\u5074\u306E\u52B9\u679C\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "advanced:assembly:combatdetail"),
  a7(29, "\u53F3\u5074\u306E\u52B9\u679C\u30FB\u8AAC\u660E\u3092\u898B\u3066\u304F\u3060\u3055\u3044\u3002\u81EA\u8D70\u7832\u306F\u524D\u885B\u3060\u3051\u3067\u306A\u304F\u3001\u5F8C\u308D\u306E\u30E6\u30CB\u30C3\u30C8\u306B\u3082\u540C\u6642\u306B\u653B\u6483\u3067\u304D\u308B\u307F\u305F\u3044\u3067\u3059\u306D\u3002\u5B9F\u969B\u306B\u8A66\u3057\u3066\u307F\u307E\u3057\u3087\u3046\u3002", null, ui("#cardDetailPanel .card-detail-effect"), "next"),
  a7(16, "\u81EA\u8D70\u7832\u306F\u540C\u3058\u5217\u306E\u524D\u885B\u3068\u5F8C\u885B\u3092\u540C\u6642\u653B\u6483\u3057\u307E\u3059\u3002\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3001\u5473\u65B9\u91CD\u88C5\u6B69\u5175\u306E\u5F8C\u308D\u306B\u81EA\u8D70\u7832\u3092\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "advanced:assembly:deploy", { type: "battle", team: 0, col: 2, row: 1 }),
  a7(17, "\u6E96\u5099\u6642\u9593\u3092\u7D42\u4E86\u3057\u3066\u6226\u95D8\u3092\u59CB\u3081\u307E\u3059\u3002\u81EA\u8D70\u7832\u306E\u653B\u6483\u3092\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", null, null, "next"),
  a7(18, "\u81EA\u8D70\u7832\u304C\u6575\u524D\u885B\u3068\u5F8C\u885B\u3092\u540C\u6642\u306B\u653B\u6483\u3059\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002", "advanced:assembly:hit", null, "observe"),
  a7(19, "\u4E21\u65B9\u306E\u6575\u306EHP\u304C\u6E1B\u308A\u307E\u3057\u305F\u3002\u6226\u95D8\u3092\u518D\u958B\u3057\u3001\u5F8C\u885B\u304C\u6483\u7834\u3055\u308C\u308B\u3068\u3053\u308D\u3092\u89B3\u5BDF\u3057\u307E\u3057\u3087\u3046\u3002", null, null, "next"),
  a7(20, "\u6575\u5F8C\u885B\u306E\u6483\u7834\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002", "advanced:assembly:kill", null, "observe"),
  a7(21, "\u6F14\u7FD2\u5B8C\u4E86\u3067\u3059\u3002\u30AB\u30FC\u30C9\u8A73\u7D30\u304B\u3089\u88FD\u9020\u65B9\u6CD5\u3068\u80FD\u529B\u3092\u8ABF\u3079\u308C\u3070\u3001\u5225\u306E\u30AB\u30FC\u30C9\u3082\u81EA\u5206\u3067\u4F5C\u308A\u3001\u6D3B\u7528\u3067\u304D\u307E\u3059\u3002", null, null, "next")
];
var primary = ["\u9244\u6750", "\u9285\u7DDA", "\u706B\u85AC", "\u71C3\u6599"];
var secondary = ["\u7CBE\u5BC6\u6A5F\u68B0", "\u9AD8\u6027\u80FD\u5F3E\u85AC"];
var research = ["\u81EA\u8D70\u7832", "\u7CBE\u5BC6\u6A5F\u68B0", "\u9244\u6750", "\u9244\u9271\u77F3", "\u9285\u7DDA", "\u9285\u9271\u77F3", "\u9AD8\u6027\u80FD\u5F3E\u85AC", "\u706B\u85AC", "\u5316\u5B66\u8CC7\u6E90", "\u71C3\u6599", "\u539F\u6CB9"];
function createAssemblySession() {
  return { seen: /* @__PURE__ */ new Set(), produced: /* @__PURE__ */ new Set(), hits: /* @__PURE__ */ new Set(), killed: false, cleanup: {} };
}
__name(createAssemblySession, "createAssemblySession");
function assemblyPulse(f, b, state2, session2) {
  clearPausedDebris(f, b, session2.cleanup, { includes: /* @__PURE__ */ __name((team, column) => column !== 2, "includes") });
  for (const n of state2.detailPath || []) if (research.includes(n)) session2.seen.add(n);
  for (const building of f.buildings) if (building.output) session2.produced.add(itemName(building.output));
  for (const belt of f.belts) if (belt.item) session2.produced.add(itemName(belt.item));
  for (const v of f.shipped) session2.produced.add(itemName(v));
  if (session2.hits.size === 2 && b.units[1][2][1]?.hp === 0) session2.killed = true;
}
__name(assemblyPulse, "assemblyPulse");
function assemblyReady(f, check, state2, b, session2) {
  const k = check.split(":")[2];
  switch (k) {
    case "vehicle":
      return f.buildings.some((v) => v.kind === "vehicle");
    case "detail":
      return state2.detailVisible !== false && state2.detailPath?.at(-1) === check.split(":")[3];
    case "research":
      return true;
    case "assembler":
      return f.buildings.some((v) => v.kind === "assembler" && v.recipe === "precision" && v.mode === "manual");
    case "precision":
      return session2.produced.has("\u7CBE\u5BC6\u6A5F\u68B0");
    case "recipe":
      return !state2.detailPath?.length && f.buildings.some((v) => v.kind === "vehicle" && v.recipe === "card_4_vehicle" && v.mode === "manual");
    case "primary":
    case "secondary":
      return assemblyTasks({ check }, f, session2).every((t) => t.done);
    case "shipment":
      return assemblyTasks({ check }, f, session2).every((t) => t.done);
    case "battle":
      return state2.inBattle;
    case "combatdetail":
      return state2.detailVisible !== false && state2.detailPath?.at(-1) === "\u81EA\u8D70\u7832" && state2.inBattle;
    case "deploy":
      return b.units[0][2][1]?.name === "\u81EA\u8D70\u7832" && !state2.detailPath?.length;
    case "hit":
      return session2.hits.size === 2;
    case "kill":
      return session2.killed;
    default:
      return false;
  }
}
__name(assemblyReady, "assemblyReady");
function assemblyEnter(step2, b) {
  if (step2.id === "A-02-14") {
    for (let c = 0; c < 5; c++) if (c !== 2) b.units[0][c] = [null, null];
    for (const [team, name, row] of [[0, "\u91CD\u88C5\u6B69\u5175", 0], [1, "\u91CD\u88C5\u6B69\u5175", 0], [1, "\u8EFD\u88C5\u6B69\u5175", 1]]) deploy(b, team, { name, mods: [] }, 2, row);
  }
  if (step2.id === "A-02-18") {
    b.time = b.ready;
    return false;
  }
  if (step2.id === "A-02-20") return false;
  return true;
}
__name(assemblyEnter, "assemblyEnter");
function assemblyEffect(effect, session2) {
  if (effect.kind === "damage" && effect.source.team === 0 && effect.source.name === "\u81EA\u8D70\u7832" && effect.source.column === 2 && effect.target.team === 1 && effect.target.column === 2) session2.hits.add(effect.target.row);
}
__name(assemblyEffect, "assemblyEffect");
function assemblyProgress(step2, session2) {
  const k = step2.check?.split(":")[2];
  const list2 = k === "primary" ? primary : k === "secondary" ? secondary : k === "research" ? research : null;
  return list2 ? list2.map((n) => `${(k === "research" ? session2.seen : session2.produced).has(n) ? "\u2713" : "\u25CB"} ${n}`).join("\u3000") : "";
}
__name(assemblyProgress, "assemblyProgress");
var target2 = /* @__PURE__ */ __name((f, p) => f.buildings.find((b) => b.kind === p[0] && (p[4] ? b.recipe === p[4] : true)) || f.buildings.find((b) => b.kind === p[0] && b.x === p[1] && b.y === p[2]), "target");
function buildGuide2(f, p, state2) {
  const [kind, x, y, rotation, recipe2] = p;
  const b = target2(f, p) || f.buildings.find((b2) => b2.kind === kind && !b2.recipe && !PLAN_BUILDINGS.some((q) => q !== p && q[0] === kind && q[1] === b2.x && q[2] === b2.y));
  if (b) {
    if (recipe2 && (b.recipe !== recipe2 || b.mode !== "manual")) {
      if (state2.facilityId === b.id) {
        const sel = `[data-recipe-id="${recipe2}"]`;
        return guidance(ui(globalThis.document?.querySelector?.(sel + ".selected") ? ".recipe-confirm" : sel), "\u30EC\u30B7\u30D4\u3092\u9078\u3073\u3001\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      }
      if (state2.detailPath?.length) return guidance(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002");
      if (state2.facilityId != null) return guidance(ui("#modalPanel .modal-heading button"), "\u73FE\u5728\u306E\u65BD\u8A2D\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002");
      if (state2.tool === "belt") return guidance(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      if (state2.tool === "build" && state2.pending) return guidance(ui("#floatingActions button:last-child"), "\u4EEE\u914D\u7F6E\u3092\u89E3\u9664\u3057\u3066\u65BD\u8A2D\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
      return guidance(cell(b.x, b.y), "\u65BD\u8A2D\u3092\u958B\u304D\u3001\u5FC5\u8981\u306A\u30EC\u30B7\u30D4\u3092\u8A2D\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    }
    return null;
  }
  if (state2.detailPath?.length) return guidance(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002");
  if (state2.facilityId != null) return guidance(ui("#modalPanel .modal-heading button"), "\u65BD\u8A2D\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002");
  if (state2.tool !== "build" || state2.kind !== kind) return guidance(ui(`#buildingCards [data-kind="${kind}"]`), `${catalog[kind].name}\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002`);
  if (!state2.pending && Array.from({ length: footprint(kind, rotation)[0] * footprint(kind, rotation)[1] }, (_, i) => [x + i % footprint(kind, rotation)[0], y + Math.floor(i / footprint(kind, rotation)[0])]).some(([a8, b2]) => buildingAt(f, a8, b2) || beltAt(f, a8, b2))) return guidance(null, "\u63A8\u5968\u4F4D\u7F6E\u304C\u57CB\u307E\u3063\u3066\u3044\u307E\u3059\u3002\u7A7A\u3044\u3066\u3044\u308B\u5834\u6240\u306B\u8A2D\u7F6E\u3057\u3001\u642C\u9001\u7D4C\u8DEF\u3092\u8ABF\u6574\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  if (!state2.pending) return guidance(cell(x, y, ...footprint(kind, rotation)), `\u63A8\u5968\u4F4D\u7F6E (${x}, ${y}) \u306B\u4EEE\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002`);
  if (state2.pending.x !== x || state2.pending.y !== y) return guidance(ui("#floatingActions button:first-child"), "\u72EC\u81EA\u306E\u914D\u7F6E\u3067\u3059\u3002\u642C\u51FA\u65B9\u5411\u3092\u78BA\u8A8D\u3057\u3066\u5EFA\u7BC9\u3092\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  if (state2.rotation !== rotation) return guidance(ui("#floatingActions button:nth-child(2)"), "\u56DE\u8EE2\u30DC\u30BF\u30F3\u3067\u642C\u51FA\u65B9\u5411\u3092\u5408\u308F\u305B\u3066\u304F\u3060\u3055\u3044\u3002");
  return guidance(ui("#floatingActions button:first-child"), "\u2713\u3067\u5EFA\u7BC9\u3092\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
}
__name(buildGuide2, "buildGuide");
var routeExists = /* @__PURE__ */ __name((f, a8, z) => referenceRouteConnected(f, a8, z, { skipFacilities: "all" }), "routeExists");
var primaryRoutes = PLAN_ROUTES.slice(0, 4);
var secondaryRoutes = [...PLAN_ROUTES.slice(4, 13), PLAN_ROUTES.at(-2)];
var finalRoutes = [...PLAN_ROUTES.slice(13, 20), PLAN_ROUTES.at(-1)];
var face = /* @__PURE__ */ __name((b, out = true) => {
  const [w, h] = footprint(b.kind, b.rotation);
  const r = (b.rotation + (out ? 0 : 2)) % 4;
  return [[b.x + w - 1, b.y], [b.x, b.y + h - 1], [b.x, b.y], [b.x, b.y]][r];
}, "face");
function alternateGuide(f, k, session2, selectedGoal) {
  const producer = /* @__PURE__ */ __name((name) => f.buildings.find((b) => catalog[b.kind].resource === name || recipes[b.kind]?.some((r) => r.id === b.recipe && r.name === name)), "producer");
  const names3 = selectedGoal && (primary.includes(selectedGoal) || secondary.includes(selectedGoal)) ? [selectedGoal] : k === "primary" ? primary : k === "secondary" ? secondary : ["\u81EA\u8D70\u7832"];
  for (const name of names3) {
    if (name !== "\u81EA\u8D70\u7832" && session2?.produced.has(name)) continue;
    const dst = producer(name);
    if (!dst) continue;
    const rec = recipes[dst.kind]?.find((r) => r.id === dst.recipe);
    for (const [material, qty] of Object.entries(rec?.input || {})) {
      if (inventoryCount(dst, material) >= qty) continue;
      const src = producer(material);
      if (!src) continue;
      return guidance({ type: "cells", coords: [face(src), face(dst, false)] }, `${material}\u306E\u4F9B\u7D66\u5143\u3068${name}\u306E\u642C\u5165\u53E3\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u72EC\u81EA\u914D\u7F6E\u306E\u305F\u3081\u7D4C\u8DEF\u306F\u81EA\u5206\u3067\u63A5\u7D9A\u3057\u307E\u3059\u3002`);
    }
    if (name === "\u81EA\u8D70\u7832") return guidance({ type: "cells", coords: [face(dst), [11, 11]] }, "\u8ECA\u4E21\u5DE5\u5834\u306E\u51FA\u53E3\u304B\u3089\u4E2D\u592E\u51FA\u8377\u53E3\u307E\u3067\u306E\u642C\u9001\u8DEF\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002");
  }
  return guidance(null, "\u72EC\u81EA\u914D\u7F6E\u306E\u642C\u9001\u7D4C\u8DEF\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u5B8C\u6210\u4E88\u5B9A\u56F3\u306F\u53C2\u8003\u4F8B\u3067\u3059\u3002");
}
__name(alternateGuide, "alternateGuide");
function assemblyGuidance({ step: step2, ui: state2, factory: f, inBattle, modalVisible, level = 0, session: session2, selectedGoal }) {
  const check = step2.check || "";
  const k = check.split(":")[2];
  if (!level) return null;
  if (k === "detail" && state2.detailPath?.length && state2.detailPath.at(-1) !== check.split(":")[3] && !step2.focus) return guidance(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u5225\u306E\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u3001\u81EA\u8D70\u7832\u306E\u8A73\u7D30\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
  if (k === "research") {
    const path2 = state2.detailPath || [];
    if (!path2.length) {
      const b = f.buildings.find((b2) => b2.kind === "vehicle");
      return guidance(modalVisible ? ui('[data-recipe-id="card_4_vehicle"] .fcg-card') : b ? cell(b.x, b.y) : null, "\u81EA\u8D70\u7832\u306E\u8A73\u7D30\u3092\u958B\u304D\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    }
    if (level === 2 && path2.length) {
      const name = path2.at(-1);
      if (selectedGoal && path2.length > 1 && path2[0] === "\u81EA\u8D70\u7832" && path2[1] !== selectedGoal) return guidance(ui("#cardDetailPanel .card-detail-actions button:first-child"), "\u9078\u3093\u3060\u7D20\u6750\u3078\u623B\u308A\u307E\u3057\u3087\u3046\u3002");
      const ingredients = /* @__PURE__ */ __name((n) => Object.keys(Object.values(recipes).flat().find((r) => r.name === n)?.input || {}), "ingredients");
      const unfinished = /* @__PURE__ */ __name((n, visited = /* @__PURE__ */ new Set()) => {
        if (visited.has(n)) return false;
        visited.add(n);
        return !session2?.seen.has(n) || ingredients(n).some((m) => unfinished(m, visited));
      }, "unfinished");
      const options = ingredients(name);
      const next = name === "\u81EA\u8D70\u7832" && options.includes(selectedGoal) && unfinished(selectedGoal) ? selectedGoal : options.find((n) => unfinished(n));
      if (next) return guidance(ui(`#cardDetailPanel .card-ingredient [aria-label="${next} \u306E\u8A73\u7D30\u3092\u958B\u304F"]`), `${next}\u306E\u4F5C\u308A\u65B9\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002`);
      if (path2.length > 1) return guidance(ui("#cardDetailPanel .card-detail-actions button:first-child"), "\u623B\u308B\u30DC\u30BF\u30F3\u3067\u672A\u8ABF\u67FB\u306E\u7D20\u6750\u3092\u63A2\u3057\u307E\u3057\u3087\u3046\u3002");
      if (name !== "\u81EA\u8D70\u7832") return guidance(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u8A73\u7D30\u3092\u9589\u3058\u3066\u81EA\u8D70\u7832\u3092\u958B\u304D\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
    }
    return guidance(null, "\u623B\u308B\u30DC\u30BF\u30F3\u3067\u81EA\u8D70\u7832\u307E\u3067\u623B\u308A\u3001\u672A\u8ABF\u67FB\u306E\u7D20\u6750\u3092\u5DE6\u5074\u304B\u3089\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  if (k === "detail" || k === "combatdetail") {
    if (k === "detail" && !state2.detailPath?.length && !modalVisible && state2.tool === "belt") return guidance(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u3092\u7D42\u4E86\u3057\u3066\u8ECA\u4E21\u5DE5\u5834\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
    if (k === "detail" && !state2.detailPath?.length && !modalVisible && state2.tool === "build" && state2.pending) return guidance(ui("#floatingActions button:last-child"), "\u4EEE\u914D\u7F6E\u3092\u89E3\u9664\u3057\u3066\u8ECA\u4E21\u5DE5\u5834\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
    if (step2.focus && state2.detailPath?.length) {
      const expected = check.split(":")[3];
      const prev = { "\u7CBE\u5BC6\u6A5F\u68B0": "\u81EA\u8D70\u7832", "\u9244\u6750": "\u7CBE\u5BC6\u6A5F\u68B0", "\u9244\u9271\u77F3": "\u9244\u6750" }[expected];
      if (step2.id === "A-02-07" && state2.detailPath.at(-1) === "\u9244\u9271\u77F3" || step2.id !== "A-02-07" && state2.detailPath.at(-1) === prev) return guidance(step2.focus, step2.text);
      const root = state2.detailPath.at(-1);
      const next = { "\u81EA\u8D70\u7832": "\u7CBE\u5BC6\u6A5F\u68B0", "\u7CBE\u5BC6\u6A5F\u68B0": "\u9244\u6750", "\u9244\u6750": "\u9244\u9271\u77F3" }[root];
      if (next && expected !== "\u81EA\u8D70\u7832") return guidance(ui(`#cardDetailPanel .card-ingredient [aria-label="${next} \u306E\u8A73\u7D30\u3092\u958B\u304F"]`), "\u7D20\u6750\u3092\u305F\u3069\u308A\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      return guidance(ui(state2.detailPath.length > 1 ? "#cardDetailPanel .card-detail-actions button:first-child" : "#cardDetailPanel .card-detail-actions button:last-child"), "\u623B\u308B\u304B\u8A73\u7D30\u3092\u9589\u3058\u3066\u3001\u7D20\u6750\u3092\u305F\u3069\u308A\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    }
    if (k === "combatdetail") return guidance(ui("#combatHand"), step2.text);
    const b = f.buildings.find((b2) => b2.kind === "vehicle");
    return guidance(modalVisible ? ui('[data-recipe-id="card_4_vehicle"] .fcg-card') : b ? cell(b.x, b.y) : null, step2.text);
  }
  if (k === "recipe") {
    const b = f.buildings.find((b2) => b2.kind === "vehicle");
    const sel = '[data-recipe-id="card_4_vehicle"]';
    return guidance(state2.detailPath?.length ? ui("#cardDetailPanel .card-detail-actions button:last-child") : !modalVisible && b ? cell(b.x, b.y) : ui(globalThis.document?.querySelector?.(sel + ".selected") ? ".recipe-confirm" : sel), "\u8A73\u7D30\u3092\u9589\u3058\u3001\u81EA\u8D70\u7832\u306E\u30EC\u30B7\u30D4\u3092\u9078\u629E\u30FB\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  if (k === "shipment" && f.hand.every(Boolean) && !f.hand.some((v) => itemName(v) === "\u81EA\u8D70\u7832")) {
    if (state2.detailVisible) return guidance(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u30AB\u30FC\u30C9\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002");
    if (modalVisible) return guidance(ui("#modalPanel .modal-heading button"), "\u65BD\u8A2D\u8A73\u7D30\u3092\u9589\u3058\u307E\u3057\u3087\u3046\u3002");
    if (!inBattle) return guidance(ui("#battleButton"), "\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u3066\u624B\u672D\u3092\u6574\u7406\u3057\u307E\u3057\u3087\u3046\u3002");
    return guidance(ui("#combatHand"), "\u7D20\u6750\u30FB\u88DC\u52A9\u30AB\u30FC\u30C9\u3092\u4F7F\u3046\u304B\u3001\u4E0D\u8981\u306A\u30E6\u30CB\u30C3\u30C8\u3092\u4E2D\u592E\u5217\u4EE5\u5916\u306B\u914D\u7F6E\u30FB\u81EA\u58CA\u3057\u3066\u7A7A\u304D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002");
  }
  if (k === "assembler" || k === "precision") {
    const phase = "secondary";
    const guide = assemblyGuidance({ step: { ...step2, check: "advanced:assembly:" + phase }, ui: state2, factory: f, inBattle, modalVisible, level, session: session2, selectedGoal: "\u7CBE\u5BC6\u6A5F\u68B0" });
    return guide;
  }
  let ps = k === "vehicle" ? [PLAN_BUILDINGS.at(-1)] : k === "primary" ? PLAN_BUILDINGS.slice(0, 8) : k === "secondary" ? PLAN_BUILDINGS.slice(8, 10) : k === "shipment" ? [PLAN_BUILDINGS.at(-1)] : [];
  let routes = k === "primary" ? primaryRoutes : k === "secondary" ? secondaryRoutes : k === "shipment" ? finalRoutes : [];
  if (k === "primary" && primary.includes(selectedGoal)) {
    const i = primary.indexOf(selectedGoal);
    const j = [1, 0, 2, 3][i];
    ps = [PLAN_BUILDINGS[j], PLAN_BUILDINGS[j + 4]];
    routes = [primaryRoutes[j]];
  }
  if (k === "secondary" && secondary.includes(selectedGoal)) {
    const i = secondary.indexOf(selectedGoal);
    ps = [PLAN_BUILDINGS[8 + i]];
    routes = i === 0 ? [...PLAN_ROUTES.slice(4, 8), PLAN_ROUTES.at(-2)] : [PLAN_ROUTES[5], ...PLAN_ROUTES.slice(8, 13)];
  }
  if (k === "deploy" && state2.detailPath?.length) return guidance(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u8A73\u7D30\u3092\u9589\u3058\u3066\u3001\u81EA\u8D70\u7832\u3092\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  if (k === "battle" && state2.detailPath?.length) return guidance(ui("#cardDetailPanel .card-detail-actions button:last-child"), "\u8A73\u7D30\u3092\u9589\u3058\u3066\u304F\u3060\u3055\u3044\u3002");
  if (k === "battle" && modalVisible) return guidance(ui("#modalPanel .modal-heading button"), "\u65BD\u8A2D\u8A73\u7D30\u3092\u9589\u3058\u3066\u304B\u3089\u6226\u95D8\u753B\u9762\u3078\u79FB\u52D5\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  if (!ps.length) return null;
  if (level === 1) return guidance(null, k === "vehicle" ? "\u8ECA\u4E21\u30FB\u91CD\u5DE5\u696D\u5DE5\u5834\u306F\u30AB\u30FC\u30C9\u88FD\u9020\u30BF\u30D6\u306B\u3042\u308A\u307E\u3059\u3002" : k === "primary" ? "\u63A1\u96C6\u65BD\u8A2D\u304B\u3089\u52A0\u5DE5\u7089\u3078\u539F\u6599\u3092\u9001\u308A\u30014\u7A2E\u985E\u306E\u30EC\u30B7\u30D4\u3092\u8A2D\u5B9A\u3057\u307E\u3057\u3087\u3046\u3002" : k === "secondary" ? "\u9244\u6750\u3092\u5206\u5C90\u3057\u3001\u9285\u7DDA\u3068\u706B\u85AC\u3092\u305D\u308C\u305E\u308C\u306E\u7D44\u7ACB\u52A0\u5DE5\u6A5F\u3078\u9001\u308A\u307E\u3057\u3087\u3046\u3002" : "3\u7A2E\u985E\u306E\u7D20\u6750\u3092\u8ECA\u4E21\u5DE5\u5834\u306B\u642C\u5165\u3057\u3001\u51FA\u8377\u53E3\u3078\u3064\u306A\u304E\u307E\u3057\u3087\u3046\u3002");
  if (inBattle) return guidance(ui("#battleButton"), "\u5DE5\u696D\u753B\u9762\u3078\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002");
  for (const p of ps) {
    const guide = buildGuide2(f, p, state2);
    if (guide) return guide;
  }
  if (modalVisible) return guidance(ui("#modalPanel .modal-heading button"), "\u65BD\u8A2D\u8A73\u7D30\u3092\u9589\u3058\u3066\u642C\u9001\u8DEF\u3092\u63A5\u7D9A\u3057\u307E\u3057\u3087\u3046\u3002");
  if (PLAN_BUILDINGS.some((p) => {
    const b = target2(f, p);
    return b && (b.x !== p[1] || b.y !== p[2] || b.rotation !== p[3]);
  })) return alternateGuide(f, k, session2, selectedGoal);
  for (const [a8, z] of routes) {
    if (routeExists(f, a8, z)) continue;
    if (state2.tool !== "belt") return guidance(ui("#belts"), "\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
    if (!state2.beltStart) return guidance(cell(...a8), "\u5149\u3063\u3066\u3044\u308B\u59CB\u70B9\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
    if (state2.beltStart.x !== a8[0] || state2.beltStart.y !== a8[1]) return guidance(ui("#belts"), "\u59CB\u70B9\u3092\u89E3\u9664\u3057\u3066\u9078\u3073\u76F4\u3059\u304B\u3001\u72EC\u81EA\u306E\u7D4C\u8DEF\u3092\u5B8C\u6210\u3055\u305B\u3066\u304F\u3060\u3055\u3044\u3002");
    return guidance(cell(...z), "\u5149\u3063\u3066\u3044\u308B\u7D42\u70B9\u3078\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  return guidance(null, "\u7D20\u6750\u304C\u6D41\u308C\u3066\u5B8C\u6210\u3059\u308B\u307E\u3067\u5F85\u3061\u307E\u3057\u3087\u3046\u3002\u8B66\u544A\u304C\u3042\u308C\u3070\u65BD\u8A2D\u8A73\u7D30\u3067\u539F\u56E0\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3059\u3002");
}
__name(assemblyGuidance, "assemblyGuidance");
function assemblyFeedback(f, step2, ready) {
  if (!ready && step2.check === "advanced:assembly:shipment" && f.hand.every(Boolean) && !f.hand.some((v) => itemName(v) === "\u81EA\u8D70\u7832")) return "\u624B\u672D\u304C\u6E80\u676F\u3067\u3059\u3002\u6226\u95D8\u753B\u9762\u3067\u7D20\u6750\u30FB\u88DC\u52A9\u30AB\u30FC\u30C9\u3092\u4F7F\u3046\u304B\u3001\u4E0D\u8981\u306A\u30E6\u30CB\u30C3\u30C8\u3092\u4E2D\u592E\u5217\u4EE5\u5916\u306B\u914D\u7F6E\u30FB\u81EA\u58CA\u3057\u3066\u7A7A\u304D\u3092\u4F5C\u308A\u307E\u3057\u3087\u3046\u3002";
  return "";
}
__name(assemblyFeedback, "assemblyFeedback");
function assemblyGhosts() {
  return { buildings: PLAN_BUILDINGS.map(([kind, x, y, r, recipe2]) => ({ x, y, w: footprint(kind, r)[0], h: footprint(kind, r)[1], label: recipes[kind]?.find((q) => q.id === recipe2)?.name || catalog[kind].resource || catalog[kind].name })), routes: PLAN_ROUTES };
}
__name(assemblyGhosts, "assemblyGhosts");
function assemblyTasks(step2, f, session2) {
  const k = step2.check?.split(":")[2];
  const recipeFor = /* @__PURE__ */ __name((n) => PLAN_BUILDINGS.find((p) => recipes[p[0]]?.some((r) => r.id === p[4] && r.name === n)), "recipeFor");
  const hasRecipe = /* @__PURE__ */ __name((n) => {
    const p = recipeFor(n);
    return !!p && f.buildings.some((b) => b.kind === p[0] && b.recipe === p[4]);
  }, "hasRecipe");
  const made = /* @__PURE__ */ __name((n) => session2.produced.has(n), "made");
  if (k === "research") return ["\u7CBE\u5BC6\u6A5F\u68B0", "\u9AD8\u6027\u80FD\u5F3E\u85AC", "\u71C3\u6599"].map((n) => {
    const children = n === "\u7CBE\u5BC6\u6A5F\u68B0" ? ["\u7CBE\u5BC6\u6A5F\u68B0", "\u9244\u6750", "\u9244\u9271\u77F3", "\u9285\u7DDA", "\u9285\u9271\u77F3"] : n === "\u9AD8\u6027\u80FD\u5F3E\u85AC" ? ["\u9AD8\u6027\u80FD\u5F3E\u85AC", "\u9244\u6750", "\u9244\u9271\u77F3", "\u706B\u85AC", "\u5316\u5B66\u8CC7\u6E90"] : ["\u71C3\u6599", "\u539F\u6CB9"];
    return { name: n, done: children.every((x) => session2.seen.has(x)), children: children.map((x) => ({ label: x, done: session2.seen.has(x) })) };
  });
  if (k === "primary" || k === "secondary") return (k === "primary" ? primary : secondary).map((n) => {
    const p = recipeFor(n), r = recipes[p[0]].find((r2) => r2.id === p[4]), inputs = Object.keys(r.input);
    const b = f.buildings.find((b2) => b2.kind === p[0] && b2.recipe === p[4]);
    const children = [];
    if (k === "primary") children.push({ label: inputs[0] + "\u306E\u63A1\u96C6\u65BD\u8A2D", done: f.buildings.some((b2) => catalog[b2.kind].resource === inputs[0]) });
    children.push({ label: "\u65BD\u8A2D\u30FB\u30EC\u30B7\u30D4\u8A2D\u5B9A", done: hasRecipe(n) }, ...inputs.map((x) => ({ label: x + "\u306E\u642C\u5165\u30FB\u4F7F\u7528\u5B9F\u7E3E", done: !!b && (b.progress > 0 || !!b.output || made(n) || inventoryCount(b, x) >= r.input[x]) })), { label: "\u88FD\u9020\u5B9F\u7E3E", done: made(n) });
    return { name: n, subtitle: "\uFF08" + inputs.join("\uFF0B") + "\uFF09", done: made(n) && hasRecipe(n) && (k !== "primary" || children[0].done), children };
  });
  if (k === "shipment") {
    const b = f.buildings.find((b2) => b2.kind === "vehicle" && b2.recipe === "card_4_vehicle");
    return [{ name: "\u81EA\u8D70\u7832\u306E\u51FA\u8377", done: f.hand.some((v) => itemName(v) === "\u81EA\u8D70\u7832"), children: [...["\u7CBE\u5BC6\u6A5F\u68B0", "\u9AD8\u6027\u80FD\u5F3E\u85AC", "\u71C3\u6599"].map((n) => ({ label: n + "\u306E\u642C\u5165\u30FB\u4F7F\u7528\u5B9F\u7E3E", done: made("\u81EA\u8D70\u7832") || f.hand.some((v) => itemName(v) === "\u81EA\u8D70\u7832") || !!b && (inventoryCount(b, n) > 0 || !!b.output) })), { label: "\u81EA\u8D70\u7832\u306E\u88FD\u9020\u5B9F\u7E3E", done: made("\u81EA\u8D70\u7832") || f.hand.some((v) => itemName(v) === "\u81EA\u8D70\u7832") }, { label: "\u624B\u672D\u306B\u51FA\u8377", done: f.hand.some((v) => itemName(v) === "\u81EA\u8D70\u7832") }] }];
  }
  return [];
}
__name(assemblyTasks, "assemblyTasks");

// src/training-catalog.js
var ADVANCED_COURSES = Object.freeze([
  Object.freeze({
    id: ADVANCED_ID,
    group: "\u5DE5\u5834\u5FDC\u7528",
    title: "\u30D9\u30EB\u30C8\u306E\u5206\u5C90\u3068\u5408\u6D41",
    description: "\u7D20\u6750\u306E\u5206\u914D\u3068\u5B8C\u6210\u30AB\u30FC\u30C9\u306E\u5408\u6D41",
    completion: "\u4E21\u65B9\u306E\u30AB\u30FC\u30C9\u3092\u51FA\u8377\u3067\u304D\u307E\u3057\u305F\u3002",
    steps: ADVANCED_STEPS,
    prepare: prepareAdvanced,
    ready: advancedReady,
    guidance: advancedGuidance,
    feedback: advancedFeedback
  }),
  Object.freeze({
    id: "A-02",
    group: "\u5DE5\u5834\u5FDC\u7528",
    title: "\u7D44\u7ACB\u52A0\u5DE5\u6A5F\u3068\u8907\u96D1\u306A\u30AB\u30FC\u30C9\u306E\u88FD\u9020",
    description: "\u7D20\u6750\u8ABF\u67FB\u30FB\u5DE5\u5834\u5EFA\u8A2D\u30FB\u81EA\u8D70\u7832\u306E\u5B9F\u6226\u6295\u5165",
    completion: "\u81EA\u8D70\u7832\u306E\u88FD\u9020\u3068\u5B9F\u6226\u6295\u5165\u3092\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002",
    steps: ASSEMBLY_STEPS,
    prepare: prepareAssembly,
    ready: assemblyReady,
    guidance: assemblyGuidance,
    session: createAssemblySession,
    pulse: assemblyPulse,
    enter: assemblyEnter,
    effect: assemblyEffect,
    progress: assemblyProgress,
    feedback: assemblyFeedback,
    ghosts: assemblyGhosts,
    tasks: assemblyTasks
  }),
  Object.freeze({
    id: "B-01",
    group: "\u51FA\u8377\u30FB\u5728\u5EAB\u7BA1\u7406",
    title: "\u51FA\u8377\u533A\u753B\u306E\u5206\u5272\u3068\u6226\u95D8\u652F\u63F4",
    description: "\u5FDC\u6025\u51E6\u7F6E\u306E\u4F9B\u7D66\u3068\u5BFE\u8C61\u6307\u5B9A",
    completion: "\u51FA\u8377\u533A\u753B\u3092\u5206\u5272\u3057\u3001\u5FDC\u6025\u51E6\u7F6E\u3067\u5473\u65B9\u3092\u652F\u63F4\u3067\u304D\u307E\u3057\u305F\u3002",
    steps: LOGISTICS_STEPS,
    prepare: prepareLogistics,
    session: createLogisticsSession,
    ready: logisticsReady,
    enter: logisticsEnter,
    effect: logisticsEffect,
    after: logisticsAfter,
    command: logisticsCommand,
    tasks: logisticsTasks,
    guidance: logisticsGuidance,
    view: "battle"
  }),
  Object.freeze({
    id: "B-02",
    group: "\u51FA\u8377\u30FB\u5728\u5EAB\u7BA1\u7406",
    title: "\u5009\u5EAB\u306B\u3088\u308B\u51FA\u8377\u7BA1\u7406",
    description: "\u51FA\u8377\u505C\u6B62\u30FB\u7A2E\u985E\u6307\u5B9A\u30FB\u30AB\u30FC\u30C9\u540D\u6307\u5B9A\u3068\u518D\u958B",
    completion: "\u5009\u5EAB\u3067\u5FC5\u8981\u306A\u30AB\u30FC\u30C9\u3092\u9078\u3073\u3001\u6226\u7DDA\u3092\u6574\u3048\u307E\u3057\u305F\u3002",
    steps: WAREHOUSE_STEPS,
    prepare: prepareWarehouse,
    session: createWarehouseSession,
    pulse: warehousePulse,
    ready: warehouseReady,
    enter: warehouseEnter,
    after: warehouseAfter,
    command: warehouseCommand,
    tasks: warehouseTasks,
    guidance: warehouseGuidance,
    snapshotSession: snapshotWarehouse,
    restoreSession: restoreWarehouse
  }),
  Object.freeze({
    id: "B-03",
    group: "\u51FA\u8377\u30FB\u5728\u5EAB\u7BA1\u7406",
    title: "\u4F9B\u7D66\u7BA1\u7406\u306E\u7DCF\u5408\u6F14\u7FD2",
    description: "\u5009\u5EAB\u3068\u51FA\u8377\u533A\u753B\u3092\u7D44\u307F\u5408\u308F\u305B\u305F\u4F9B\u7D66\u8A2D\u8A08\u30FB\u5B9F\u6226",
    completion: "\u72EC\u7ACB\u3057\u305F\u4F9B\u7D66\u533A\u753B\u3092\u69CB\u7BC9\u3057\u3001\u6226\u6CC1\u306B\u5408\u308F\u305B\u305F\u30E6\u30CB\u30C3\u30C8\u306E\u4F9B\u7D66\u3068\u88DC\u52A9\u30AB\u30FC\u30C9\u306E\u6D3B\u7528\u3092\u5B9F\u8DF5\u3057\u307E\u3057\u305F\u3002",
    steps: SUPPLY_STEPS,
    prepare: prepareSupply,
    session: createSupplySession,
    ready: supplyReady,
    pulse: supplyPulse,
    enter: supplyEnter,
    after: supplyAfter,
    command: supplyCommand,
    tasks: supplyTasks,
    guidance: supplyGuidance,
    ghosts: supplyGhosts,
    control: supplyControl,
    snapshotSession: snapshotSupply,
    restoreSession: restoreSupply,
    feedback: supplyFeedback
  }),
  Object.freeze({
    id: "C-01",
    group: "\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB",
    title: "\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u57FA\u790E",
    description: "\u653B\u6483\u30FB\u8010\u4E45\u30FB\u88C5\u586B\u306E\u5358\u4F53\u5F37\u5316\u3068\u5009\u5EAB\u3067\u306E\u78BA\u8A8D",
    completion: "3\u7A2E\u985E\u306E\u5F37\u5316\u3068\u3001\u540C\u7A2E\u5F37\u5316\u30FB\u30AB\u30FC\u30C9\u540D\u6307\u5B9A\u306E\u6CE8\u610F\u70B9\u3092\u5B66\u3073\u307E\u3057\u305F\u3002",
    steps: MODULE_STEPS,
    prepare: prepareModule,
    session: createModuleSession,
    ready: moduleReady,
    pulse: modulePulse,
    enter: moduleEnter,
    control: moduleControl,
    command: moduleCommand,
    guidance: moduleGuidance,
    feedback: moduleFeedback,
    snapshotSession: snapshotModule,
    restoreSession: restoreModule,
    view: "battle"
  }),
  Object.freeze({
    id: "C-02",
    group: "\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB",
    title: "\u8907\u6570\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u6D3B\u7528",
    description: "\u540C\u7A2E\u5F37\u5316\u306E\u91CD\u8907\u5B9F\u9A13\u3068\u8907\u6570\u5F37\u5316\u30E9\u30A4\u30F3\u306E\u8A2D\u8A08\u30FB\u5B9F\u6226",
    completion: "\u8907\u6570\u306E\u5F37\u5316\u3092\u7D44\u307F\u5408\u308F\u305B\u3066\u3001\u5F37\u5316\u6E08\u307F\u306E\u7DE8\u6210\u3067\u52DD\u5229\u3057\u307E\u3057\u305F\u3002",
    steps: COMBINATION_STEPS,
    prepare: prepareCombination,
    session: createCombinationSession,
    ready: combinationReady,
    pulse: combinationPulse,
    enter: combinationEnter,
    control: combinationControl,
    command: combinationCommand,
    guidance: combinationGuidance,
    tasks: combinationTasks,
    ghosts: combinationGhosts,
    feedback: combinationFeedback,
    snapshotSession: snapshotCombination,
    restoreSession: restoreCombination
  }),
  Object.freeze({
    id: "D-01",
    group: "\u6226\u95D8\u6226\u8853",
    title: "\u524D\u885B\u3068\u5F8C\u885B\u306E\u6D3B\u7528",
    description: "\u914D\u7F6E\u306E\u6BD4\u8F03\u6226\u95D8\u3068\u524D\u7DDA\u4EA4\u4EE3",
    completion: "\u524D\u885B\u3068\u5F8C\u885B\u306E\u5F79\u5272\u3001\u7279\u6B8A\u306A\u653B\u6483\u5BFE\u8C61\u3092\u5B66\u3073\u307E\u3057\u305F\u3002",
    steps: POSITION_STEPS,
    prepare: preparePosition,
    session: createPositionSession,
    ready: positionReady,
    enter: positionEnter,
    control: positionControl,
    command: positionCommand,
    after: positionAfter,
    guidance: positionGuidance,
    snapshotSession: snapshotPosition,
    restoreSession: restorePosition,
    view: "battle"
  }),
  Object.freeze({
    id: "D-02",
    group: "\u6226\u95D8\u6226\u8853",
    title: "\u6A2A\u306E\u6226\u8853\u30FB\u6226\u7DDA\u3068\u7A81\u7834",
    description: "\u96A3\u63A5\u652F\u63F4\u30FB\u5F31\u3044\u5217\u306E\u7A81\u7834\u30FB\u518D\u914D\u7F6E\u547D\u4EE4",
    completion: "\u5217\u3054\u3068\u306E\u5F79\u5272\u3068\u6226\u6CC1\u306B\u5FDC\u3058\u305F\u518D\u914D\u7F6E\u3092\u5B66\u3073\u307E\u3057\u305F\u3002",
    steps: LANE_STEPS,
    prepare: prepareLane,
    session: createLaneSession,
    ready: laneReady,
    enter: laneEnter,
    control: laneControl,
    command: laneCommand,
    after: laneAfter,
    guidance: laneGuidance,
    tasks: laneTasks,
    battleBlueprint: LANE_BLUEPRINT,
    snapshotSession: snapshotLane,
    restoreSession: restoreLane,
    view: "battle"
  }),
  Object.freeze({
    id: "D-03",
    group: "\u6226\u95D8\u6226\u8853",
    title: "\u30E1\u30BF\u30AB\u30FC\u30C9\u3068\u30E6\u30CB\u30C3\u30C8\u306E\u76F8\u6027",
    description: "\u30BF\u30B0\u30FB\u7279\u52B9\u30FB\u59A8\u5BB3\u3068\u5BFE\u7B56\u30E6\u30CB\u30C3\u30C8",
    completion: "\u6575\u306E\u30BF\u30B0\u306B\u5FDC\u3058\u305F\u5BFE\u7B56\u30AB\u30FC\u30C9\u3092\u6D3B\u7528\u3057\u307E\u3057\u305F\u3002",
    steps: META_STEPS,
    prepare: prepareMeta,
    session: createMetaSession,
    ready: metaReady,
    enter: metaEnter,
    control: metaControl,
    command: metaCommand,
    after: metaAfter,
    guidance: metaGuidance,
    tasks: metaTasks,
    pulse: metaPulse,
    battleBlueprint: META_BLUEPRINT,
    snapshotSession: snapshotMeta,
    restoreSession: restoreMeta,
    view: "battle"
  }),
  Object.freeze({
    id: "D-04",
    group: "\u6226\u95D8\u6226\u8853",
    title: "\u6226\u6CC1\u306B\u5FDC\u3058\u305F\u751F\u7523\u8EE2\u63DB",
    description: "\u5DE5\u5834\u6539\u9020\u30FB\u5BFE\u7B56\u30AB\u30FC\u30C9\u306E\u751F\u7523\u3068\u7DCF\u5408\u6226\u8853",
    completion: "\u6575\u306E\u7DE8\u6210\u306B\u5408\u308F\u305B\u3066\u5DE5\u5834\u3092\u6539\u9020\u3057\u3001\u5BFE\u7B56\u30AB\u30FC\u30C9\u3092\u5B9F\u6226\u3067\u6D3B\u7528\u3057\u307E\u3057\u305F\u3002",
    steps: ADAPTATION_STEPS,
    prepare: prepareAdaptation,
    session: createAdaptationSession,
    ready: adaptationReady,
    enter: adaptationEnter,
    control: adaptationControl,
    command: adaptationCommand,
    after: adaptationAfter,
    guidance: adaptationGuidance,
    tasks: adaptationTasks,
    pulse: adaptationPulse,
    ghosts: adaptationGhosts,
    snapshotSession: snapshotAdaptation,
    restoreSession: restoreAdaptation,
    view: "battle"
  })
]);
var getAdvancedCourse = /* @__PURE__ */ __name((id) => ADVANCED_COURSES.find((c) => c.id === id) || null, "getAdvancedCourse");
var key2 = /* @__PURE__ */ __name((id) => `fcg.training.advanced.${id}`, "key");
function advancedCompleted(id) {
  try {
    return !!getAdvancedCourse(id) && globalThis.localStorage?.getItem(key2(id)) === "1";
  } catch {
    return false;
  }
}
__name(advancedCompleted, "advancedCompleted");
function recordAdvanced(id) {
  if (getAdvancedCourse(id)) try {
    globalThis.localStorage?.setItem(key2(id), "1");
  } catch {
  }
}
__name(recordAdvanced, "recordAdvanced");

// src/tutorial-chapters.js
var titles = ["\u30B2\u30FC\u30E0\u306E\u57FA\u672C", "\u30AB\u30FC\u30C9\u306E\u88FD\u9020", "\u30AB\u30FC\u30C9\u306E\u4F7F\u7528", "\u5009\u5EAB\u306E\u6D3B\u7528", "\u6226\u95D8\u306E\u57FA\u672C", "\u5DE5\u5834\u306E\u767A\u5C55\u3068\u524D\u885B\u30FB\u5F8C\u885B", "\u8907\u6570\u5217\u3067\u306E\u6226\u95D8", "\u7DCF\u5408\u6F14\u7FD2"];
var descriptions = ["\u753B\u9762\u30FB\u5EFA\u7BC9\u8CC7\u6750\u30FB\u6E96\u5099\u6642\u9593", "\u63A1\u96C6\u30FB\u5DE5\u5834\u30FB\u30D9\u30EB\u30C8\u30FB\u51FA\u8377", "\u624B\u672D\u30FB\u30AB\u30FC\u30C9\u8A73\u7D30\u30FB\u88DC\u52A9\u30AB\u30FC\u30C9", "\u30D9\u30EB\u30C8\u64A4\u53BB\u30FB\u5009\u5EAB\u30FB\u8EFD\u88C5\u6B69\u5175", "\u914D\u7F6E\u30FB\u653B\u6483\u30FB\u30EA\u30ED\u30FC\u30C9", "\u52A0\u5DE5\u7089\u30FB\u91CD\u88C5\u6B69\u5175\u30FB\u524D\u885B\u9632\u5FA1", "\u5225\u5217\u3078\u306E\u5BFE\u5FDC", "\u81EA\u7531\u64CD\u4F5C\u3067\u52DD\u5229"];
var CHAPTERS = titles.map((title, i) => {
  const chapter = i + 1;
  return { chapter, title, description: descriptions[i], start: INTRO_STEPS.findIndex((s4) => s4.chapter === chapter), end: INTRO_STEPS.findLastIndex((s4) => s4.chapter === chapter) };
});
var KEY = "fcg.training.progress.v1";
function readProgress() {
  try {
    const p = JSON.parse(globalThis.localStorage?.getItem(KEY) || "{}");
    return { completedChapters: CHAPTERS.map((c) => c.chapter).filter((n) => Array.isArray(p.completedChapters) && p.completedChapters.includes(n)), fullTutorialCompleted: p.fullTutorialCompleted === true };
  } catch {
    return { completedChapters: [], fullTutorialCompleted: false };
  }
}
__name(readProgress, "readProgress");
function recordChapter(chapter, full = false) {
  const p = readProgress();
  if (!p.completedChapters.includes(chapter)) p.completedChapters.push(chapter);
  p.fullTutorialCompleted ||= full;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(p));
  } catch {
  }
  return p;
}
__name(recordChapter, "recordChapter");

// src/tutorial-presets.js
function prepareChapter(factory2, battle3, chapter) {
  const check = /* @__PURE__ */ __name((e2) => {
    if (e2) throw new Error("\u6F14\u7FD2\u521D\u671F\u5316: " + e2);
  }, "check");
  const build = /* @__PURE__ */ __name((kind, x, y, recipe2) => {
    check(place(factory2, kind, x, y, 0));
    const b = factory2.buildings.at(-1);
    if (recipe2) check(selectRecipe(factory2, b.id, recipe2));
    return b;
  }, "build");
  const belts = /* @__PURE__ */ __name((segments2) => segments2.forEach((s4) => check(beltLine(factory2, ...s4.from, ...s4.to))), "belts");
  const card = /* @__PURE__ */ __name((name) => handReceive(factory2, { name, mods: [] }), "card");
  const unit3 = /* @__PURE__ */ __name((team, name, col, row) => {
    if (!deploy(battle3, team, { name, mods: [] }, col, row)) throw new Error("\u6F14\u7FD2\u30E6\u30CB\u30C3\u30C8\u521D\u671F\u5316: " + name);
  }, "unit");
  factory2.money = 1e3;
  if (chapter >= 3) {
    build("iron", 2, 4);
    build("support", 6, 4, "card_1_support");
    belts(FIRST_BELTS);
  }
  if (chapter >= 5) {
    remove(factory2, 10, 10);
    const wh4 = build("warehouseSmall", 10, 10);
    check(setWarehouseMode(factory2, wh4.id, "type", "unit"));
    build("infantry", 6, 12, "card_2_infantry");
    belts(WAREHOUSE_BELTS);
  }
  if (chapter >= 7) {
    remove(factory2, 4, 12);
    build("smelter", 4, 12, "armor");
    build("chem", 2, 17);
    build("smelter", 4, 13, "gunpowder");
    belts(HEAVY_BELTS);
    check(selectRecipe(factory2, factory2.buildings.find((b) => b.kind === "infantry").id, "card_3_infantry"));
  }
  if (chapter === 3 || chapter === 4) {
    card("\u8CC7\u6750\u8ABF\u9054");
    card("\u8CC7\u6750\u8ABF\u9054");
  }
  if (chapter === 5 || chapter === 6) {
    card("\u8EFD\u88C5\u6B69\u5175");
    card("\u8EFD\u88C5\u6B69\u5175");
  }
  if (chapter >= 7) {
    card("\u91CD\u88C5\u6B69\u5175");
    card("\u91CD\u88C5\u6B69\u5175");
  }
  if (chapter === 4 || chapter === 5) unit3(1, "\u91CE\u6226\u6307\u63EE\u5B98", 2, 0);
  if (chapter >= 6) unit3(0, "\u8EFD\u88C5\u6B69\u5175", 2, 1);
  if (chapter >= 7) unit3(0, "\u91CD\u88C5\u6B69\u5175", 2, 0);
  if (chapter === 8) {
    unit3(1, "\u8EFD\u88C5\u6B69\u5175", 1, 0);
    unit3(0, "\u91CD\u88C5\u6B69\u5175", 1, 1);
  }
  factory2.money = [100, 100, 100, 150, 100, 120, 100, 100][chapter - 1];
  battle3.time = chapter >= 6 ? battle3.ready : chapter === 5 ? battle3.ready - 5 : chapter === 4 ? 120 : chapter === 3 ? 60 : 0;
  return { view: [6, 7, 8].includes(chapter) ? "battle" : "factory", released: chapter >= 6, combatHold: chapter >= 7, hasFrozenAtFive: chapter === 5 };
}
__name(prepareChapter, "prepareChapter");

// src/tutorial-dialogue.js
function instructionFor(step2, recipeConfirming = false) {
  if (step2.check?.startsWith("recipe:") && recipeConfirming)
    return "\u9078\u629E\u3067\u304D\u307E\u3057\u305F\u3002\u300C\u3053\u306E\u30EC\u30B7\u30D4\u3092\u78BA\u5B9A\u3059\u308B\u300D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
  return step2.text;
}
__name(instructionFor, "instructionFor");
function hintsFor(step2) {
  if (step2.hints?.length)
    return step2.hints;
  const check = step2.check || "";
  if (check.startsWith("tab:"))
    return ["\u5EFA\u7BC9\u30E1\u30CB\u30E5\u30FC\u306E\u30BF\u30D6\u3092\u30BF\u30C3\u30D7\u3059\u308B\u3068\u3001\u65BD\u8A2D\u306E\u4E00\u89A7\u304C\u5207\u308A\u66FF\u308F\u308A\u307E\u3059\u3002"];
  if (check.startsWith("select:"))
    return ["\u5149\u3063\u3066\u3044\u308B\u65BD\u8A2D\u540D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u76E4\u9762\u3092\u30BF\u30C3\u30D7\u3059\u308B\u306E\u306F\u305D\u306E\u5F8C\u3067\u3059\u3002", "\u5EFA\u7BC9\u8CC7\u6750\u304C\u8DB3\u308A\u306A\u3051\u308C\u3070\u81EA\u7136\u5897\u52A0\u3092\u5F85\u3061\u307E\u3057\u3087\u3046\u3002"];
  if (check.startsWith("pending:"))
    return ["\u5149\u3063\u3066\u3044\u308B\u7BC4\u56F2\u306E\u5DE6\u4E0A\u306E\u30DE\u30B9\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002\u534A\u900F\u660E\u306E\u65BD\u8A2D\u304C\u8868\u793A\u3055\u308C\u308C\u3070\u4EEE\u914D\u7F6E\u3067\u3059\u3002"];
  if (check.startsWith("placed:"))
    return ["\u6A59\u8272\u306E\u51FA\u53E3\u304C\u6307\u5B9A\u65B9\u5411\u3092\u5411\u3044\u3066\u3044\u308B\u304B\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u9055\u3046\u5834\u5408\u306F\u56DE\u8EE2\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002", "\u6D6E\u3044\u3066\u3044\u308B\u2713\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002\u5EFA\u7BC9\u8CC7\u6750\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u308B\u5834\u5408\u306F\u81EA\u7136\u5897\u52A0\u3092\u5F85\u3061\u307E\u3057\u3087\u3046\u3002"];
  if (check.startsWith("beltstart:"))
    return ["\u300C\u30D9\u30EB\u30C8\u6577\u8A2D\u4E2D\u300D\u306B\u306A\u3063\u3066\u3044\u308B\u304B\u78BA\u8A8D\u3057\u3001\u5149\u308B\u59CB\u70B9\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002"];
  if (check.startsWith("belt:"))
    return ["\u5149\u308B\u7D42\u70B9\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002\u59CB\u70B9\u304C\u89E3\u9664\u3055\u308C\u305F\u5834\u5408\u306F\u3001\u6848\u5185\u306B\u5F93\u3063\u3066\u59CB\u70B9\u304B\u3089\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002"];
  if (check.startsWith("recipe:"))
    return ["\u30EC\u30B7\u30D4\u4E00\u89A7\u3067\u6307\u5B9A\u3055\u308C\u305F\u30AB\u30FC\u30C9\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002", "\u53F3\u5074\u306E\u300C\u3053\u306E\u30EC\u30B7\u30D4\u3092\u78BA\u5B9A\u3059\u308B\u300D\u3092\u30BF\u30C3\u30D7\u3059\u308B\u3068\u751F\u7523\u8A2D\u5B9A\u304C\u5909\u308F\u308A\u307E\u3059\u3002"];
  if (check.startsWith("facility:") || check === "warehouse:open")
    return ["\u30D9\u30EB\u30C8\u6577\u8A2D\u30E2\u30FC\u30C9\u3067\u306F\u306A\u304F\u901A\u5E38\u30E2\u30FC\u30C9\u3067\u3001\u5149\u308B\u65BD\u8A2D\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002"];
  if (check === "facilityclose" || check.startsWith("detailclose"))
    return ["\u8A73\u7D30\u753B\u9762\u306E\xD7\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u307E\u3059\u3002"];
  if (check === "battleview" || check === "factoryview")
    return ["\u753B\u9762\u5207\u66FF\u30DC\u30BF\u30F3\u30921\u56DE\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u81EA\u52D5\u3067\u306F\u5207\u308A\u66FF\u308F\u308A\u307E\u305B\u3093\u3002"];
  if (check.startsWith("deployed:") || check === "flank:deployed")
    return ["\u624B\u672D\u3092\u62BC\u3057\u305F\u307E\u307E\u5149\u308B\u5473\u65B9\u306E\u67A0\u307E\u3067\u6307\u3092\u52D5\u304B\u3057\u3001\u67A0\u306E\u4E0A\u3067\u96E2\u3057\u3066\u304F\u3060\u3055\u3044\u3002"];
  if (check.startsWith("warehouse:"))
    return ["\u5C0F\u578B\u5009\u5EAB\u3092\u958B\u304D\u3001\u51FA\u8377\u65B9\u5F0F\u3068\u51FA\u8377\u3059\u308B\u7A2E\u985E\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"];
  if (step2.kind === "observe")
    return ["\u5BFE\u8C61\u306E\u5909\u5316\u3092\u5F85\u3061\u3001\u300C\u78BA\u8A8D\u3057\u3066\u6B21\u3078\u300D\u304C\u8868\u793A\u3055\u308C\u305F\u3089\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002"];
  return ["\u8AAC\u660E\u3092\u78BA\u8A8D\u3057\u305F\u3089\u300C\u6B21\u3078\u300D\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002"];
}
__name(hintsFor, "hintsFor");

// src/tutorial-balance-config.js
var TUTORIAL_BATTLE = Object.freeze({
  assaultUnit: "\u7A81\u6483\u73ED",
  firstPauseHits: 3,
  healingPauseFraction: 0.5
});

// src/tutorial-conditions.js
var segments = [...FIRST_BELTS, ...WAREHOUSE_BELTS, ...HEAVY_BELTS];
var buildings = { iron: ["iron", 2, 4], support: ["support", 6, 4], warehouse: ["warehouseSmall", 10, 10], infantry: ["infantry", 6, 12], armor: ["smelter", 4, 12], gunpowder: ["smelter", 4, 13], chem: ["chem", 2, 17] };
var recipeTargets = { material: ["support", "card_1_support"], infantry: ["infantry", "card_2_infantry"], armor: ["armor", "armor"], gunpowder: ["gunpowder", "gunpowder"], heavy: ["infantry", "card_3_infantry"] };
var findTarget = /* @__PURE__ */ __name((factory2, key4) => {
  const t = buildings[key4];
  return t && factory2.buildings.find((b) => b.kind === t[0] && b.x === t[1] && b.y === t[2]);
}, "findTarget");
function recipeReady(factory2, key4) {
  const t = recipeTargets[key4];
  const b = t && findTarget(factory2, t[0]);
  return !!b && b.mode === "manual" && b.recipe === t[1];
}
__name(recipeReady, "recipeReady");
function connectedSegment(factory2, seg) {
  const dx = Math.sign(seg.to[0] - seg.from[0]), dy = Math.sign(seg.to[1] - seg.from[1]);
  const direction = dx === 1 ? 0 : dy === 1 ? 1 : dx === -1 ? 2 : 3;
  const points = [...seg.cells];
  if (beltAt(factory2, ...seg.from) && !points.some((p) => p[0] === seg.from[0] && p[1] === seg.from[1]))
    points.unshift(seg.from);
  const belts = points.map((p) => beltAt(factory2, ...p));
  if (!belts.length || belts.some((b) => !b))
    return false;
  return belts.every((b, i) => i === belts.length - 1 ? b.outDirection === direction : b.next.includes(belts[i + 1].id));
}
__name(connectedSegment, "connectedSegment");
function tutorialCommandError(step2, factory2, type, p = {}) {
  if (!step2 || step2.id === "08-04" || step2.chapter === 8 && ["08-05", "08-06"].includes(step2.id))
    return null;
  const check = step2.check || "";
  const deny = "\u6F14\u7FD2\u4E2D\u306F\u5149\u3063\u3066\u3044\u308B\u5834\u6240\u3092\u3001\u6848\u5185\u306E\u9806\u756A\u306B\u64CD\u4F5C\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
  const recovery = ["shipped:infantry", "shipped:heavy", "hand:unit"].includes(check);
  if (type === "BUILD_FACILITY") {
    const t = check.startsWith("placed:") && buildings[check.slice(7)];
    return t && p.kind === t[0] && p.x === t[1] && p.y === t[2] && (p.rotation === 0 || ["iron", "chem"].includes(p.kind)) ? null : deny;
  }
  if (type === "REMOVE_AT") {
    const t = check === "removed:warehouse-slot" ? [10, 10] : check === "removed:armor-slot" ? [4, 12] : null;
    return t && p.x === t[0] && p.y === t[1] && beltAt(factory2, p.x, p.y) ? null : deny;
  }
  if (type === "PLACE_BELT") {
    const seg = check.startsWith("belt:") && segments.find((s4) => s4.id === check.slice(5));
    return seg && [p.x1, p.y1, p.x2, p.y2].join(",") === [...seg.from, ...seg.to].join(",") ? null : "\u5149\u3063\u3066\u3044\u308B\u59CB\u70B9\u3068\u7D42\u70B9\u3092\u9806\u756A\u306B\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
  }
  if (type === "SELECT_RECIPE") {
    const t = check.startsWith("recipe:") && recipeTargets[check.slice(7)];
    return t && findTarget(factory2, t[0])?.id === p.buildingId && t[1] === p.recipeId ? null : deny;
  }
  if (type === "SET_WAREHOUSE") {
    return findTarget(factory2, "warehouse")?.id === p.buildingId && (recovery || ["warehouse:type", "warehouse:unit"].includes(check)) ? null : deny;
  }
  if (type === "SET_SHIPPING_GROUPS" || type === "SELF_DESTRUCT")
    return deny;
  if (type === "PLAY_CARD") {
    return itemName(factory2.hand[p.slot]) === "\u8CC7\u6750\u8ABF\u9054" && (step2.id === "03-11" || step2.chapter >= 4) ? null : deny;
  }
  if (type === "DEPLOY_UNIT") {
    const name = itemName(factory2.hand[p.slot]);
    if (check === "deployed:infantry")
      return name === "\u8EFD\u88C5\u6B69\u5175" && p.column === 2 && p.row === 1 ? null : deny;
    if (check === "deployed:heavy")
      return name === "\u91CD\u88C5\u6B69\u5175" && p.column === 2 && p.row === 0 ? null : deny;
    if (check === "flank:deployed")
      return p.column === FINAL_TRAINING.column && p.row === FINAL_TRAINING.row ? null : deny;
    if (check === "shipped:heavy" && name === "\u8EFD\u88C5\u6B69\u5175" && p.column !== 2 && p.column !== FINAL_TRAINING.column)
      return null;
    return deny;
  }
  return null;
}
__name(tutorialCommandError, "tutorialCommandError");

// src/local-match-state.js
function resetLocalMatch(factory2, battle3, {
  zoneSeed,
  scriptedOpponents = false
} = {}) {
  const stats = battle3.stats || {};
  replaceState(factory2, initialState(zoneSeed));
  const freshBattle = createBattle(factory2);
  freshBattle.stats = stats;
  freshBattle.scriptedOpponents = scriptedOpponents;
  replaceState(battle3, freshBattle);
  clearBattleVisualEvents(battle3);
}
__name(resetLocalMatch, "resetLocalMatch");

// src/tutorial-step-readiness.js
var currentCardName = /* @__PURE__ */ __name((value) => value ? itemName(value) : "", "currentCardName");
function tutorialStepReady({
  step: s4,
  factory: factory2,
  battle: battle3,
  advanced,
  courseSession,
  courseUI,
  getUIState,
  isTabActive,
  selectedKind,
  beltMode,
  detailText,
  inBattle,
  isModalVisible,
  isDetailVisible,
  flags
}) {
  if (!s4) return false;
  const warehouse4 = /* @__PURE__ */ __name(() => findTarget(factory2, "warehouse"), "warehouse");
  const findBuilding = /* @__PURE__ */ __name((kind, x, y) => factory2.buildings.find((b) => b.kind === kind && b.x === x && b.y === y), "findBuilding");
  const {
    warehouseMaterialObserved,
    assaultWasSpawned,
    assaultHitCount,
    heavyStartingHP,
    flankSpawned,
    seenDetail,
    seenInfantryDetail,
    enemyFirstHP,
    materialUsed
  } = flags;
  const id = s4.check;
  if (!id) return true;
  if (advanced && id.startsWith("advanced:")) return advanced.ready(factory2, id, courseUI(), battle3, courseSession);
  if (id.startsWith("tab:")) return isTabActive(id.slice(4));
  if (id.startsWith("select:")) return getUIState().tool === "build" && selectedKind() === id.slice(7);
  if (id.startsWith("pending:")) {
    const [kind, position] = id.slice(8).split("@");
    const [x, y] = position ? position.split(",").map(Number) : [kind === "iron" ? 2 : 6, 4];
    const ui2 = getUIState();
    return ui2.tool === "build" && ui2.kind === kind && ui2.pending?.x === x && ui2.pending?.y === y;
  }
  if (id === "placed:iron") return !!findBuilding("iron", 2, 4);
  if (id === "placed:support") return findBuilding("support", 6, 4)?.rotation === 0;
  if (id === "facilityclose") return !isModalVisible();
  if (id === "beltoff") return beltMode() === "false";
  if (id === "removed:warehouse-slot") return !!factory2.buildings.some((b) => b.kind === "support") && !beltAt(factory2, 10, 10) && !!beltAt(factory2, 10, 9) && !!beltAt(factory2, 11, 10);
  if (id === "placed:warehouse") return warehouse4()?.rotation === 0;
  if (id === "warehouse:has-material") return warehouseMaterialObserved;
  if (id === "warehouse:open") return isModalVisible() && warehouse4()?.id === getUIState().facilityId;
  if (id === "warehouse:type") return warehouse4()?.warehouseMode === "type";
  if (id === "warehouse:unit") return warehouse4()?.warehouseMode === "type" && warehouse4()?.warehouseFilter === "unit";
  if (id === "removed:armor-slot") return !beltAt(factory2, 4, 12) && !!beltAt(factory2, 3, 12) && !!beltAt(factory2, 5, 12);
  if (id === "placed:armor") return findBuilding("smelter", 4, 12)?.rotation === 0;
  if (id === "placed:gunpowder") return findBuilding("smelter", 4, 13)?.rotation === 0;
  if (id === "placed:chem") return !!findBuilding("chem", 2, 17);
  if (id === "facility:armor") return isModalVisible() && findTarget(factory2, "armor")?.id === getUIState().facilityId;
  if (id === "facility:gunpowder") return isModalVisible() && findTarget(factory2, "gunpowder")?.id === getUIState().facilityId;
  if (id === "recipe:armor") return recipeReady(factory2, "armor");
  if (id === "recipe:gunpowder") return recipeReady(factory2, "gunpowder");
  if (id === "infantry:has-armor") return (findBuilding("infantry", 6, 12)?.inventory?.["\u88C5\u7532\u677F"] || 0) > 0;
  if (id === "recipe:heavy") return recipeReady(factory2, "heavy");
  if (id === "shipped:heavy") return warehouse4()?.warehouseMode === "type" && warehouse4()?.warehouseFilter === "unit" && factory2.hand.some((v) => currentCardName(v) === "\u91CD\u88C5\u6B69\u5175");
  if (id === "deployed:heavy") return battle3.units[0]?.[2]?.[0]?.name === "\u91CD\u88C5\u6B69\u5175" && battle3.units[0][2][0].hp > 0;
  if (id === "assault:spawn") return assaultWasSpawned && battle3.units[1]?.[2]?.[0]?.name === "\u7A81\u6483\u73ED";
  if (id === "assault:three-hits") return assaultHitCount >= TUTORIAL_BATTLE.firstPauseHits;
  if (id === "heavy:damaged") return heavyStartingHP != null && battle3.units[0]?.[2]?.[0]?.hp < heavyStartingHP;
  if (id === "assault:defeated") return assaultWasSpawned && (!battle3.units[1]?.[2]?.[0] || battle3.units[1]?.[2]?.[0]?.hp <= 0);
  if (id === "placed:infantry") return findBuilding("infantry", 6, 12)?.rotation === 0;
  if (id === "facility:infantry") return isModalVisible() && findTarget(factory2, "infantry")?.id === getUIState().facilityId;
  if (id === "recipe:infantry") return recipeReady(factory2, "infantry");
  if (id === "shipped:infantry") return warehouse4()?.warehouseMode === "type" && warehouse4()?.warehouseFilter === "unit" && factory2.hand.some((v) => currentCardName(v) === "\u8EFD\u88C5\u6B69\u5175");
  if (id === "facility:support") return isModalVisible() && findTarget(factory2, "support")?.id === getUIState().facilityId;
  if (id === "recipe:material") return recipeReady(factory2, "material");
  if (id === "beltmode") return beltMode() === "true";
  if (id.startsWith("beltstart:")) {
    const seg = segments.find((x) => x.id === id.slice(10));
    const ui2 = getUIState();
    return !!seg && ui2.tool === "belt" && ui2.beltStart?.x === seg.from[0] && ui2.beltStart?.y === seg.from[1];
  }
  if (id.startsWith("belt:")) {
    const seg = segments.find((x) => x.id === id.slice(5));
    if (!seg || !connectedSegment(factory2, seg)) return false;
    if (seg.id === "chemical-input") return beltAt(factory2, 3, 13)?.outDirection === 0;
    if (seg.id === "gunpowder-output") return beltAt(factory2, 5, 13)?.outDirection === 0;
    return true;
  }
  if (id === "flank:spawn") return flankSpawned;
  if (id === "hand:unit") return !inBattle() && warehouse4()?.warehouseMode === "type" && warehouse4()?.warehouseFilter === "unit" && factory2.hand.some((v) => v && isUnit2(currentCardName(v)));
  if (id === "flank:deployed") return living2(battle3.units[0][FINAL_TRAINING.column][FINAL_TRAINING.row]);
  if (id === "final:won") return battle3.victor === "player";
  if (id === "shipped:material") return factory2.hand.some((v) => currentCardName(v) === "\u8CC7\u6750\u8ABF\u9054");
  if (id === "battleview") return inBattle();
  if (id === "factoryview") return !inBattle();
  if (id === "detailopen:material") return isDetailVisible() && detailText().includes("\u8CC7\u6750\u8ABF\u9054");
  if (id === "detailclose") return seenDetail && !isDetailVisible();
  if (id === "detailopen:infantry") return isDetailVisible() && detailText().includes("\u8EFD\u88C5\u6B69\u5175");
  if (id === "detailclose:infantry") return seenInfantryDetail && !isDetailVisible();
  if (id === "deployed:infantry") return battle3.units[0]?.[2]?.[1]?.name === "\u8EFD\u88C5\u6B69\u5175" && battle3.units[0][2][1].hp > 0;
  if (id === "combat:opened") return battle3.time >= battle3.ready;
  if (id === "combat:first-hit") return enemyFirstHP != null && battle3.units[1]?.[2]?.[0]?.hp < enemyFirstHP;
  if (id === "combat:enemy-defeated") return battle3.units[1]?.[2]?.[0]?.hp === 0;
  if (id === "use:material") return materialUsed;
  return false;
}
__name(tutorialStepReady, "tutorialStepReady");

// src/tutorial-checkpoint.js
var copy = /* @__PURE__ */ __name((value) => JSON.parse(JSON.stringify(value)), "copy");
function captureTutorialCheckpoint({ factory: factory2, battle: battle3, index, flags, view, advanced, courseSession }) {
  const { factory: ignoredFactory, stats: ignoredStats, ...battleState } = battle3;
  const course = advanced?.snapshotSession?.(courseSession) ?? null;
  return {
    factory: copy(factory2),
    battle: copy(battleState),
    index,
    flags: copy(flags),
    view,
    course: copy(course)
  };
}
__name(captureTutorialCheckpoint, "captureTutorialCheckpoint");
function restoreTutorialCheckpoint({ factory: factory2, battle: battle3, advanced, checkpoint }) {
  const stats = battle3.stats;
  replaceState(factory2, copy(checkpoint.factory));
  replaceState(battle3, { ...copy(checkpoint.battle), factory: factory2, stats });
  const course = copy(checkpoint.course);
  if (advanced?.restoreSession && course) return advanced.restoreSession(course);
  return advanced?.session?.();
}
__name(restoreTutorialCheckpoint, "restoreTutorialCheckpoint");
var CHECKPOINT_GROUPS = [
  ["\u6226\u95D8\u958B\u59CB\u524D\u304B\u3089\u3084\u308A\u76F4\u3059", [
    "B-01-22",
    "B-02-24",
    "B-03-12",
    "B-03-19",
    "C-01-13",
    "C-02-18",
    "D-01-10",
    "D-03-06"
  ]],
  ["\u5009\u5EAB\u306E\u6F14\u7FD2\u304B\u3089\u3084\u308A\u76F4\u3059", ["C-01-15"]],
  ["\u81EA\u7531\u914D\u7F6E\u304B\u3089\u3084\u308A\u76F4\u3059", ["D-02-09", "D-03-15", "D-04-09", "D-04-21"]],
  ["\u751F\u7523\u8AB2\u984C\u304B\u3089\u3084\u308A\u76F4\u3059", ["B-03-06", "C-02-12", "D-04-06", "D-04-17"]],
  ["\u4F9B\u7D66\u5207\u308A\u66FF\u3048\u304B\u3089\u3084\u308A\u76F4\u3059", ["B-03-15"]]
];
var labels = new Map(CHECKPOINT_GROUPS.flatMap(([label, ids]) => ids.map((id) => [id, label])));
var intermediateCourses = new Set([...labels.keys()].map((id) => id.slice(0, 4)));
var checkpointLabel = /* @__PURE__ */ __name((stepId) => labels.get(stepId), "checkpointLabel");
var hasIntermediateCheckpoint = /* @__PURE__ */ __name((courseId) => intermediateCourses.has(courseId), "hasIntermediateCheckpoint");

// src/tutorial-focus.js
function intersect(a8, b) {
  return { left: Math.max(a8.left, b.left), top: Math.max(a8.top, b.top), right: Math.min(a8.right, b.right), bottom: Math.min(a8.bottom, b.bottom) };
}
__name(intersect, "intersect");
var area = /* @__PURE__ */ __name((r) => Math.max(0, r.right - r.left) * Math.max(0, r.bottom - r.top), "area");
function visibleFraction(box, clip) {
  return area(box) ? area(intersect(box, clip)) / area(box) : 0;
}
__name(visibleFraction, "visibleFraction");
function dimFor(step2, focus2, missing = false) {
  if (missing || !step2 || !focus2 || step2.chapter === 8 || step2.kind === "observe" || focus2.type !== "ui") return 0;
  if (step2.kind === "act") return /recipe|warehouse|\.tab|buildingCards/.test(focus2.selector || "") ? 0.18 : 0;
  return /#money|#preparationMini/.test(focus2.selector || "") ? 0.48 : 0;
}
__name(dimFor, "dimFor");
function dockCategory(selector = "") {
  const kind = selector.match(/data-kind="([^"]+)"/)?.[1];
  return { iron: "gather", copper: "gather", oil: "gather", chem: "gather", smelter: "process", assembler: "process", infantry: "factory", support: "factory", vehicle: "factory", special: "factory", warehouseSmall: "storage", warehouseLarge: "storage", moduleAttack: "boost", moduleHP: "boost", moduleReload: "boost" }[kind];
}
__name(dockCategory, "dockCategory");

// src/viewport-coordinates.js
function gameViewportElement() {
  return document.querySelector("#gameViewport") || document.documentElement;
}
__name(gameViewportElement, "gameViewportElement");
function isVirtualLandscape() {
  return matchMedia("(pointer:coarse) and (orientation:portrait) and (max-width:750px)").matches;
}
__name(isVirtualLandscape, "isVirtualLandscape");
function clientToGame(x, y, viewport = gameViewportElement(), rotated = isVirtualLandscape()) {
  const rect = viewport.getBoundingClientRect();
  return rotated ? { x: y - rect.top, y: rect.right - x } : { x: x - rect.left, y: y - rect.top };
}
__name(clientToGame, "clientToGame");
function elementCenterToGame(element3, viewport = gameViewportElement(), rotated = isVirtualLandscape()) {
  const r = element3.getBoundingClientRect();
  return clientToGame((r.left + r.right) / 2, (r.top + r.bottom) / 2, viewport, rotated);
}
__name(elementCenterToGame, "elementCenterToGame");

// src/tutorial-guidance-ui.js
var byId = /* @__PURE__ */ __name((id) => document.getElementById(id), "byId");
var currentCardName2 = /* @__PURE__ */ __name((value) => value ? itemName(value) : "", "currentCardName");
function createTutorialGuidance({
  factory: factory2,
  battle: battle3,
  viewport,
  overlay: overlay2,
  spotlight,
  ghostLayer,
  $,
  step: step2,
  getUIState,
  courseUI,
  optionalPhase,
  inBattle,
  isModalVisible,
  isDetailVisible,
  warehouse: warehouse4,
  clampPanelBottom,
  readContext
}) {
  const cellAt = /* @__PURE__ */ __name((x, y) => byId("board")?.querySelectorAll(":scope > .cell")[y * 24 + x], "cellAt");
  function visible(el) {
    return el && !el.hidden && (!el.getClientRects || el.getClientRects().length > 0) && (typeof getComputedStyle !== "function" || getComputedStyle(el).visibility !== "hidden");
  }
  __name(visible, "visible");
  function elementBox(el) {
    if (!visible(el)) return null;
    const r = el.getBoundingClientRect(), a8 = clientToGame(r.left, r.top, viewport), b = clientToGame(r.right, r.bottom, viewport);
    return { left: Math.min(a8.x, b.x), top: Math.min(a8.y, b.y), right: Math.max(a8.x, b.x), bottom: Math.max(a8.y, b.y) };
  }
  __name(elementBox, "elementBox");
  function focusBoxes(focus2) {
    if (!focus2) return [];
    if (focus2.type === "multiple") return focus2.targets.flatMap(focusBoxes);
    if (focus2.type === "open-lane") {
      const col = openEnemyColumn(battle3);
      return col < 0 ? focusBoxes({ type: "ui", selector: "#combatEnemy" }) : focusBoxes({ type: "battle", team: 0, col, row: 1 });
    }
    if (focus2.type === "battle") {
      const three = document.querySelector(".combat-three-container");
      if (visible(three) && three.trainingSlotBox) {
        const local = three.trainingSlotBox(focus2.team, focus2.col, focus2.row), base = elementBox(three);
        if (local && base) return [{ left: base.left + local.left, top: base.top + local.top, right: base.left + local.right, bottom: base.top + local.bottom }];
      }
      const selector = focus2.team === 1 ? "#combatEnemyBoard" : "#combatBoard";
      return [elementBox(document.querySelector(`${selector} .combat-slot[data-column="${focus2.col}"][data-row="${focus2.row}"]`))].filter(Boolean);
    }
    if (focus2.type === "cell") {
      const a8 = elementBox(cellAt(focus2.x, focus2.y)), b = elementBox(cellAt(focus2.x + focus2.w - 1, focus2.y + focus2.h - 1));
      return a8 && b ? [{ left: a8.left, top: a8.top, right: b.right, bottom: b.bottom }] : [];
    }
    if (focus2.type === "cells") return focus2.coords.map(([x, y]) => elementBox(cellAt(x, y))).filter(Boolean);
    return [elementBox(document.querySelector(focus2.selector))].filter(Boolean);
  }
  __name(focusBoxes, "focusBoxes");
  function currentFocus() {
    const { advanced } = readContext();
    const s4 = step2(), check = s4?.check || "";
    if (advanced?.session && check === "advanced:assembly:combatdetail") {
      const slot2 = factory2.hand.findIndex((v) => currentCardName2(v) === "\u81EA\u8D70\u7832");
      return slot2 < 0 ? null : { type: "ui", selector: `#combatHand [data-hand-slot="${slot2}"]` };
    }
    if (check === "warehouse:type") return { type: "ui", selector: ".warehouse-mode-select" };
    if (check === "warehouse:unit") return { type: "ui", selector: ".warehouse-type-select" };
    if (s4?.id === "01-10") return { type: "ui", selector: "#preparationMini" };
    if (check.startsWith("belt:")) {
      const seg = segments.find((v) => v.id === check.slice(5));
      if (seg) return { type: "cell", x: seg.to[0], y: seg.to[1], w: 1, h: 1 };
    }
    if (check.startsWith("recipe:")) {
      const id = recipeTargets[check.slice(7)]?.[1];
      if (id) {
        const selector = `[data-recipe-id="${id}"]`;
        return { type: "ui", selector: document.querySelector(selector + ".selected") ? ".recipe-confirm" : selector };
      }
    }
    if (check === "facilityclose") return { type: "ui", selector: "#modalPanel .modal-heading button" };
    if (check.startsWith("detailclose")) return { type: "ui", selector: "#cardDetailPanel .card-detail-actions button:last-child" };
    if (check.startsWith("placed:")) {
      const ui2 = getUIState();
      return { type: "ui", selector: ui2.rotation != null && ui2.rotation !== 0 && !["placed:iron", "placed:chem"].includes(check) ? "#floatingActions button:nth-child(2)" : "#floatingActions button:first-child" };
    }
    return s4?.focus;
  }
  __name(currentFocus, "currentFocus");
  function handFocus3() {
    const check = step2()?.check || "";
    if (check === "advanced:module:deploy" && !isDetailVisible() && inBattle() && battle3.units[1][2][0]?.hp > 0) {
      const slot3 = factory2.hand.findIndex((v) => itemName(v) === "\u8EFD\u88C5\u6B69\u5175" && itemMods(v).includes("attack"));
      return slot3 < 0 ? null : { type: "ui", selector: `#combatHand [data-hand-slot="${slot3}"]` };
    }
    if (["advanced:combination:heavyDeploy", "advanced:combination:artDeploy"].includes(check) && !isDetailVisible() && inBattle()) {
      const heavy = check.endsWith("heavyDeploy"), name = heavy ? "\u91CD\u88C5\u6B69\u5175" : "\u81EA\u8D70\u7832";
      const slot3 = factory2.hand.findIndex((v) => itemName(v) === name && itemMods(v).includes("attack") && itemMods(v).includes(heavy ? "hp" : "reload"));
      return slot3 < 0 ? null : { type: "ui", selector: `#combatHand [data-hand-slot="${slot3}"]` };
    }
    const names3 = { "advanced:assembly:deploy": "\u81EA\u8D70\u7832", "detailopen:material": "\u8CC7\u6750\u8ABF\u9054", "use:material": "\u8CC7\u6750\u8ABF\u9054", "detailopen:infantry": "\u8EFD\u88C5\u6B69\u5175", "deployed:infantry": "\u8EFD\u88C5\u6B69\u5175", "deployed:heavy": "\u91CD\u88C5\u6B69\u5175" };
    if (!names3[check] && check !== "flank:deployed") return null;
    const slot2 = factory2.hand.findIndex((v) => names3[check] ? currentCardName2(v) === names3[check] : isUnit2(currentCardName2(v)));
    return slot2 < 0 ? null : { type: "ui", selector: `#combatHand [data-hand-slot="${slot2}"]` };
  }
  __name(handFocus3, "handFocus");
  let lastRecipeFocus = "";
  let lastWarehouseFocus = "";
  let ghostKey = "";
  let lastBroadcastTarget = "";
  function drawGhosts() {
    const { advanced, active: active2, chapterDone, blueprintOpen } = readContext();
    const board = byId("board"), plan2 = advanced?.ghosts?.();
    if (!active2 || chapterDone || !blueprintOpen || !plan2 || inBattle() || isModalVisible() || isDetailVisible()) {
      ghostLayer.hidden = true;
      return;
    }
    const first = cellAt(0, 0), second2 = cellAt(1, 0), below = cellAt(0, 1);
    if (!first || !second2 || !below || !first.offsetWidth) {
      ghostLayer.hidden = true;
      return;
    }
    const dx = second2.offsetLeft - first.offsetLeft, dy = below.offsetTop - first.offsetTop;
    if (!dx || !dy) {
      ghostLayer.hidden = true;
      return;
    }
    const key4 = [advanced.id, first.offsetLeft, first.offsetTop, dx, dy, first.offsetWidth, first.offsetHeight].join(":");
    if (ghostKey !== key4) {
      ghostKey = key4;
      const center = /* @__PURE__ */ __name((x, y) => [first.offsetLeft + x * dx + first.offsetWidth / 2, first.offsetTop + y * dy + first.offsetHeight / 2], "center");
      const paths2 = plan2.routes.map(([a8, b]) => {
        const [x, y] = center(...a8), [u, v] = center(...b);
        return `<path d="M${x} ${y}L${u} ${v}" stroke="#ffd08a" stroke-width="${Math.min(dx, dy) * 0.28}" stroke-dasharray="5 4" fill="none" opacity=".75"/>`;
      });
      const blocks = plan2.buildings.map((p) => {
        const x = first.offsetLeft + p.x * dx, y = first.offsetTop + p.y * dy, w = (p.w - 1) * dx + first.offsetWidth, h = (p.h - 1) * dy + first.offsetHeight;
        return `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" fill="#5ce7ba24" stroke="#83efd1" stroke-dasharray="4 3"/><text x="${x + w / 2}" y="${y + h / 2}" fill="#eafff6" font-size="${Math.min(11, dx * 0.3)}" text-anchor="middle" dominant-baseline="middle">${p.label}</text>`;
      });
      ghostLayer.innerHTML = `<svg width="100%" height="100%" aria-hidden="true">${paths2.join("")}${blocks.join("")}</svg>`;
    }
    ghostLayer.hidden = false;
  }
  __name(drawGhosts, "drawGhosts");
  function drawSpotlight() {
    const { active: active2, chapterDone, advanced, courseSession, guideLevel, blueprintOpen, selectedGoal } = readContext();
    drawGhosts();
    if (!active2 || chapterDone) {
      spotlight.hidden = true;
      return;
    }
    let focus2 = currentFocus(), hand5 = handFocus3();
    const check = step2()?.check || "";
    let instruction = instructionFor(step2(), focus2?.selector === ".recipe-confirm");
    let fallback = false;
    const guidance2 = advanced?.guidance?.({ step: step2(), ui: courseUI(), inBattle: inBattle(), modalVisible: isModalVisible(), factory: factory2, battle: battle3, level: advanced?.tasks && !optionalPhase() ? 2 : guideLevel, session: courseSession, selectedGoal });
    if (guidance2) {
      focus2 = check === "advanced:assembly:combatdetail" ? currentFocus() : guidance2.focus;
      instruction = guidance2.instruction;
      if (focus2?.selector?.startsWith("#cardDetailPanel")) hand5 = null;
    }
    const selector = focus2?.selector || "";
    const dock = byId("dock");
    const needsDock = /^\.tab|^#buildingCards|^#belts$/.test(selector);
    if (needsDock && dock?.classList?.contains("dock-collapsed")) {
      focus2 = { type: "ui", selector: "#dockToggle" };
      hand5 = null;
      instruction = "\u5EFA\u7BC9\u30E1\u30CB\u30E5\u30FC\u3092\u958B\u304F\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
      fallback = true;
    } else if (needsDock && dockCategory(selector) && !visible(document.querySelector(selector))) {
      focus2 = { type: "ui", selector: `.tab[data-category="${dockCategory(selector)}"]` };
      instruction = "\u5149\u3063\u3066\u3044\u308B\u5EFA\u7BC9\u30BF\u30D6\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
      fallback = true;
    }
    if (!fallback && ["warehouse:type", "warehouse:unit"].includes(check) && !isModalVisible()) {
      focus2 = { type: "cell", x: 10, y: 10, w: 1, h: 1 };
      instruction = "\u5C0F\u578B\u5009\u5EAB\u3092\u30BF\u30C3\u30D7\u3057\u3066\u8A73\u7D30\u753B\u9762\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002";
      fallback = true;
    }
    if (!fallback && check === "warehouse:unit" && warehouse4()?.warehouseMode !== "type") {
      focus2 = { type: "ui", selector: visible(document.querySelector(".warehouse-mode-select .game-picker-options:not([hidden])")) ? '.warehouse-mode-select [data-value="type"]' : ".warehouse-mode-select" };
      instruction = "\u51FA\u8377\u65B9\u5F0F\u3092\u300C\u7A2E\u985E\u3067\u6307\u5B9A\u300D\u306B\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
      fallback = true;
    }
    if (!fallback && check === "warehouse:type" && visible(document.querySelector(".warehouse-mode-select .game-picker-options:not([hidden])"))) {
      focus2 = { type: "ui", selector: '.warehouse-mode-select [data-value="type"]' };
    }
    if (!fallback && check === "warehouse:unit" && visible(document.querySelector(".warehouse-type-select .game-picker-options:not([hidden])"))) {
      focus2 = { type: "ui", selector: '.warehouse-type-select [data-value="unit"]' };
    }
    if (advanced?.id === "A-02" && optionalPhase() && guideLevel) {
      const tasks = advanced.tasks(step2(), factory2, courseSession);
      if (tasks.find((t) => t.name === selectedGoal)?.done) {
        focus2 = null;
        instruction = selectedGoal + "\u306F\u9054\u6210\u6E08\u307F\u3067\u3059\u3002\u6B21\u306E\u76EE\u6A19\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002";
      }
    }
    if ($("trainingDescription").textContent !== instruction) $("trainingDescription").textContent = instruction;
    clampPanelBottom();
    const drag = ["advanced:combination:heavyDeploy", "advanced:combination:artDeploy"].includes(check) || check === "advanced:module:deploy" || check === "advanced:assembly:deploy" && !isDetailVisible() || check.startsWith("deployed:") || check === "flank:deployed" || check === "use:material";
    const target3 = check === "use:material" ? { type: "ui", selector: "#combatCast" } : focus2;
    if ((check.startsWith("recipe:") || check.startsWith("advanced:assembly:recipe") || check === "advanced:assembly:detail:\u81EA\u8D70\u7832" || advanced?.id === "D-04" && focus2?.selector?.startsWith("[data-recipe-id=")) && focus2?.selector && focus2.selector !== lastRecipeFocus) {
      lastRecipeFocus = focus2.selector;
      document.querySelector(focus2.selector)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }
    if (!check.startsWith("recipe:") && !check.startsWith("advanced:assembly:recipe") && check !== "advanced:assembly:detail:\u81EA\u8D70\u7832" && !(advanced?.id === "D-04" && focus2?.selector?.startsWith("[data-recipe-id="))) lastRecipeFocus = "";
    if (["B-02", "B-03", "C-01", "C-02"].includes(advanced?.id) && focus2?.selector?.startsWith(".warehouse-")) {
      if (focus2.selector !== lastWarehouseFocus) {
        lastWarehouseFocus = focus2.selector;
        document.querySelector(focus2.selector)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      }
    } else lastWarehouseFocus = "";
    const targetBoxes = focusBoxes(target3).map((b) => check === "use:material" ? { left: (b.left + b.right) / 2 - 25, right: (b.left + b.right) / 2 + 25, top: (b.top + b.bottom) / 2 - 20, bottom: (b.top + b.bottom) / 2 + 20 } : b), sourceBoxes = focusBoxes(hand5);
    const boxes = hand5 ? drag ? [...sourceBoxes, ...targetBoxes] : sourceBoxes : targetBoxes;
    const W4 = viewport.clientWidth, H4 = viewport.clientHeight;
    const screen3 = { left: 0, top: 0, right: W4, bottom: H4 };
    let clip = screen3;
    if (["cell", "cells"].includes(focus2?.type)) {
      const boardClip = elementBox(document.querySelector(".board-scroll"));
      if (boardClip) clip = intersect(screen3, boardClip);
    } else if (focus2?.selector) {
      const el = document.querySelector(focus2.selector);
      for (let p = el?.parentElement; p && p !== viewport; p = p.parentElement) {
        if (typeof getComputedStyle !== "function") break;
        const css = getComputedStyle(p);
        if (/auto|scroll|hidden|clip/.test(css.overflowX + " " + css.overflowY)) {
          const b = elementBox(p);
          if (b) clip = intersect(clip, b);
        }
      }
    }
    const battlePlan = blueprintOpen && inBattle() && !isDetailVisible() && !isModalVisible() ? advanced?.battleBlueprint : void 0;
    const planBoxes = (battlePlan || []).flatMap((p) => focusBoxes({ type: "battle", team: 0, col: p.col, row: p.row }).map((b) => ({ ...b, label: p.label })));
    const missing = !boxes.length || boxes.some((b) => visibleFraction(b, clip) < 0.85);
    const opacity = advanced ? 0 : dimFor(step2(), focus2, missing || fallback);
    if (missing && ["cell", "cells"].includes(focus2?.type)) $("trainingDescription").textContent = instruction + " \u5BFE\u8C61\u304C\u898B\u3048\u306A\u3044\u5834\u5408\u306F\u76E4\u9762\u3092\u79FB\u52D5\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
    const clipped = boxes.map((b) => intersect({ left: b.left - 4, top: b.top - 4, right: b.right + 4, bottom: b.bottom + 4 }, clip)).filter((b) => b.right > b.left && b.bottom > b.top);
    if (!clipped.length && !boxes.length && !planBoxes.length || isDetailVisible() && !focus2?.selector?.startsWith("#cardDetailPanel") || isModalVisible() && focus2?.type !== "ui") {
      spotlight.hidden = true;
      return;
    }
    spotlight.hidden = false;
    const xs = [.../* @__PURE__ */ new Set([0, W4, ...clipped.flatMap((b) => [b.left, b.right])])].sort((a8, b) => a8 - b);
    const ys = [.../* @__PURE__ */ new Set([0, H4, ...clipped.flatMap((b) => [b.top, b.bottom])])].sort((a8, b) => a8 - b);
    const shades = [];
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      const x = xs[i], y = ys[j], w = xs[i + 1] - x, h = ys[j + 1] - y;
      if (opacity > 0 && !clipped.some((b) => x >= b.left && x + w <= b.right && y >= b.top && y + h <= b.bottom)) shades.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="rgba(3,9,17,${opacity})"/>`);
    }
    const edges2 = clipped.map((b) => `<rect x="${b.left}" y="${b.top}" width="${b.right - b.left}" height="${b.bottom - b.top}" rx="4" fill="none" stroke="#ffe17d" stroke-width="2"/>`);
    let arrow = "";
    if (drag && !missing && sourceBoxes.length && targetBoxes.length) {
      const a8 = sourceBoxes[0], b = targetBoxes[0], x = (a8.left + a8.right) / 2, y = (a8.top + a8.bottom) / 2, u = (b.left + b.right) / 2, v = (b.top + b.bottom) / 2, angle = Math.atan2(v - y, u - x);
      arrow = `<path d="M ${x} ${y} L ${u} ${v} M ${u - 14 * Math.cos(angle - 0.5)} ${v - 14 * Math.sin(angle - 0.5)} L ${u} ${v} L ${u - 14 * Math.cos(angle + 0.5)} ${v - 14 * Math.sin(angle + 0.5)}" fill="none" stroke="#ffe17d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (missing && boxes.length && ["cell", "cells"].includes(focus2?.type) && clip.right - clip.left > 30 && clip.bottom - clip.top > 30) {
      const b = boxes[0], x = (b.left + b.right) / 2, y = (b.top + b.bottom) / 2;
      const u = Math.max(clip.left + 15, Math.min(clip.right - 15, x)), v = Math.max(clip.top + 15, Math.min(clip.bottom - 15, y));
      const a8 = Math.atan2(y - v, x - u);
      if (Math.hypot(x - u, y - v) > 2) {
        const q = u - 22 * Math.cos(a8), r = v - 22 * Math.sin(a8);
        arrow = `<path d="M ${q} ${r} L ${u} ${v} M ${u - 9 * Math.cos(a8 - 0.6)} ${v - 9 * Math.sin(a8 - 0.6)} L ${u} ${v} L ${u - 9 * Math.cos(a8 + 0.6)} ${v - 9 * Math.sin(a8 + 0.6)}" fill="none" stroke="#ffe17d" stroke-width="4" stroke-linecap="round"/>`;
      }
    }
    const planMarkup = planBoxes.map((b) => `<rect x="${b.left + 2}" y="${b.top + 2}" width="${Math.max(0, b.right - b.left - 4)}" height="${Math.max(0, b.bottom - b.top - 4)}" rx="4" fill="#5ce7ba18" stroke="#83efd1" stroke-dasharray="4 3"/><text x="${(b.left + b.right) / 2}" y="${b.top + 12}" font-size="10" font-weight="bold" text-anchor="middle" fill="#dfffee" stroke="#172b38" stroke-width="2" paint-order="stroke">${b.label}</text>`).join("");
    const markup = `<svg width="100%" height="100%" viewBox="0 0 ${W4} ${H4}" aria-hidden="true">${shades.join("")}${edges2.join("")}${arrow}${planMarkup}</svg>`;
    if (spotlight.innerHTML !== markup) spotlight.innerHTML = markup;
    if (!overlay2.dataset.dragged) {
      const w = overlay2.offsetWidth, h = overlay2.offsetHeight + ($("trainingPanelMode").hidden ? 0 : 19), m = 8;
      const choices = [[m, m], [W4 - w - m, m], [m, H4 - h - m], [W4 - w - m, H4 - h - m]].map(([x2, y2]) => [Math.max(0, x2), Math.max(0, y2)]);
      const score = /* @__PURE__ */ __name(([x2, y2]) => clipped.reduce((sum, b) => sum + Math.max(0, Math.min(x2 + w, b.right) - Math.max(x2, b.left)) * Math.max(0, Math.min(y2 + h, b.bottom) - Math.max(y2, b.top)), 0), "score");
      choices.sort((a8, b) => score(a8) - score(b));
      const [x, y] = choices[0];
      overlay2.style.left = x + "px";
      overlay2.style.top = y + "px";
      overlay2.style.transform = "none";
    }
  }
  __name(drawSpotlight, "drawSpotlight");
  function syncBattleTarget() {
    const { active: active2 } = readContext();
    const config = active2 && (step2()?.id === "A-02-16" ? { team: 0, col: 2, row: 1 } : step2()?.id === "05-06" ? { team: 0, col: 2, row: 1 } : step2()?.id === "06-40" ? { team: 0, col: 2, row: 0 } : step2()?.id === "07-05b" ? { team: 0, col: FINAL_TRAINING.column, row: FINAL_TRAINING.row } : null);
    const key4 = JSON.stringify(config);
    if (key4 === lastBroadcastTarget) return;
    lastBroadcastTarget = key4;
    byId("battlePreview")?.dispatchEvent(new CustomEvent("fcg:training-target", { detail: config }));
  }
  __name(syncBattleTarget, "syncBattleTarget");
  function resetGuidance() {
    lastRecipeFocus = "";
    lastWarehouseFocus = "";
    ghostKey = "";
    lastBroadcastTarget = "";
    ghostLayer.hidden = true;
    spotlight.hidden = true;
  }
  __name(resetGuidance, "resetGuidance");
  return { drawSpotlight, syncBattleTarget, resetGuidance };
}
__name(createTutorialGuidance, "createTutorialGuidance");

// src/tutorial-panel-ui.js
var byId2 = /* @__PURE__ */ __name((id) => document.getElementById(id), "byId");
function createTutorialPanel() {
  const viewport = byId2("gameViewport");
  const overlay2 = document.createElement("section");
  overlay2.id = "trainingOverlay";
  overlay2.hidden = true;
  overlay2.innerHTML = `
   <div class="training-head" id="trainingHandle"><strong id="trainingTitle">\u25A6 \u65B0\u30FB\u5DE5\u5834\u6F14\u7FD2</strong>
    <span id="trainingCount"></span><span id="trainingMiniProgress" hidden></span><button id="trainingMenu" type="button" aria-label="\u6F14\u7FD2\u30E1\u30CB\u30E5\u30FC">\u22EF</button></div>
   <div id="trainingMenuItems" hidden><button id="trainingRestart" type="button">\u3053\u306E\u7AE0\u3092\u3084\u308A\u76F4\u3059</button><button id="trainingExit" type="button">\u6F14\u7FD2\u3092\u4E2D\u65AD</button></div>
   <div id="trainingBody" class="training-body"><div id="trainingChapterResult" hidden><button id="trainingContinue" type="button">\u6B21\u306E\u7AE0\u3078</button><button id="trainingRetryChapter" type="button">\u3082\u3046\u4E00\u5EA6</button><button id="trainingChoose" type="button">\u30C1\u30E3\u30D7\u30BF\u30FC\u9078\u629E</button></div><p id="trainingDescription"></p><p id="trainingVisual" class="training-new-subtitle"></p>
   <div id="trainingTasks" hidden></div><div id="trainingHelp" hidden aria-live="polite"></div><div id="trainingGuideOptions" hidden><button id="trainingGuideMode" type="button">\u30AC\u30A4\u30C9\u306A\u3057</button><button id="trainingBlueprint" type="button">\u5B8C\u6210\u56F3</button></div>
   <p id="trainingFeedback" hidden role="status"></p>
   </div><div class="training-actions" id="trainingActions"><button id="trainingHint" type="button">\u30D2\u30F3\u30C8\u3092\u898B\u308B</button>
     <button id="trainingNext" type="button">\u6B21\u3078 \u203A</button></div><button id="trainingPanelMode" hidden type="button" aria-label="\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u3092\u6298\u308A\u305F\u305F\u3080" aria-expanded="true" title="\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u3092\u6298\u308A\u305F\u305F\u3080">\u2303</button>`;
  viewport.append(overlay2);
  const ghostLayer = document.createElement("div");
  ghostLayer.className = "training-ghost-layer assembly-ghost-layer";
  ghostLayer.hidden = true;
  byId2("board")?.append(ghostLayer);
  const spotlight = document.createElement("div");
  spotlight.className = "training-spotlight";
  spotlight.hidden = true;
  viewport.insertBefore(spotlight, overlay2);
  const $ = /* @__PURE__ */ __name((id) => overlay2.querySelector("#" + id), "$");
  function clampPanelBottom() {
    const extra = $("trainingPanelMode").hidden ? 0 : 19;
    const max = Math.max(0, viewport.clientHeight - overlay2.offsetHeight - extra);
    if (overlay2.offsetTop > max) overlay2.style.top = max + "px";
  }
  __name(clampPanelBottom, "clampPanelBottom");
  function updatePanelToggle(panelMode) {
    const button3 = $("trainingPanelMode"), collapsed = panelMode === "mini";
    button3.textContent = collapsed ? "\u2304" : "\u2303";
    button3.title = collapsed ? "\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u3092\u958B\u304F" : "\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u3092\u6298\u308A\u305F\u305F\u3080";
    button3.setAttribute?.("aria-label", button3.title);
    button3.setAttribute?.("aria-expanded", String(!collapsed));
  }
  __name(updatePanelToggle, "updatePanelToggle");
  let drag = null;
  $("trainingHandle").addEventListener("pointerdown", (e2) => {
    if (e2.target.closest("button")) return;
    const p = clientToGame(e2.clientX, e2.clientY, viewport);
    drag = { x: p.x, y: p.y, left: overlay2.offsetLeft, top: overlay2.offsetTop };
    overlay2.setPointerCapture(e2.pointerId);
    e2.preventDefault();
  });
  overlay2.addEventListener("pointermove", (e2) => {
    if (!drag) return;
    overlay2.dataset.dragged = "true";
    const p = clientToGame(e2.clientX, e2.clientY, viewport);
    overlay2.style.left = Math.max(0, Math.min(viewport.clientWidth - overlay2.offsetWidth, drag.left + p.x - drag.x)) + "px";
    overlay2.style.top = Math.max(0, Math.min(viewport.clientHeight - overlay2.offsetHeight - ($("trainingPanelMode").hidden ? 0 : 19), drag.top + p.y - drag.y)) + "px";
    overlay2.style.transform = "none";
  });
  overlay2.addEventListener("pointerup", () => drag = null);
  overlay2.addEventListener("pointercancel", () => drag = null);
  function resetPanelDrag() {
    drag = null;
    overlay2.dataset.dragged = "";
    overlay2.style.left = "";
    overlay2.style.top = "";
  }
  __name(resetPanelDrag, "resetPanelDrag");
  function renderTasks({ tasks, phase, courseId, guideLevel, panelMode, selectedGoal, taskMarkup }) {
    const root = $("trainingTasks"), mini = $("trainingMiniProgress");
    root.hidden = !tasks.length || panelMode === "mini";
    mini.hidden = panelMode !== "mini" || !tasks.length;
    const required = tasks.filter((task) => !task.optional);
    mini.textContent = tasks.length ? `${PHASE_LABELS[phase] || "\u76EE\u6A19"} ${required.filter((task) => task.done).length}/${required.length} \u5B8C\u4E86` : "";
    if (!tasks.length) return { selectedGoal, taskMarkup };
    const current2 = tasks.find((task) => task.name === selectedGoal);
    const next = required.find((task) => !task.done);
    if (!current2 || courseId === "B-03" && guideLevel && current2.done && next) {
      selectedGoal = next?.name || tasks[0].name;
    }
    const markup = tasks.map((task, i) => taskRow(task, i, selectedGoal, panelMode)).join("");
    if (taskMarkup !== markup) root.innerHTML = markup;
    return { selectedGoal, taskMarkup: markup };
  }
  __name(renderTasks, "renderTasks");
  return { viewport, overlay: overlay2, spotlight, ghostLayer, $, clampPanelBottom, updatePanelToggle, resetPanelDrag, renderTasks };
}
__name(createTutorialPanel, "createTutorialPanel");
var OPTIONAL_PHASES = /* @__PURE__ */ new Set([
  "research",
  "primary",
  "secondary",
  "shipment",
  "clear",
  "space",
  "practice",
  "supplyBuild",
  "lightMode",
  "full",
  "lightDeploy",
  "lightSupports",
  "heavyMode",
  "heavySupply",
  "heavyDeploy",
  "supports",
  "refill",
  "comboBuild",
  "formation",
  "firstRecipes",
  "firstSupply",
  "firstFormation",
  "conversion",
  "secondRecipes",
  "secondSupply",
  "secondFormation"
]);
var BLUEPRINT_PHASES = /* @__PURE__ */ new Set(["primary", "secondary", "shipment", "supplyBuild", "comboBuild", "formation", "conversion"]);
var PHASE_LABELS = { research: "\u7D20\u6750\u8ABF\u67FB", primary: "\u4E00\u6B21\u52A0\u5DE5", secondary: "\u4E8C\u6B21\u52A0\u5DE5", shipment: "\u51FA\u8377" };
function isOptionalGuidePhase(course, step2) {
  if (!course?.tasks) return false;
  return course.id === "C-02" ? step2?.check === "advanced:combination:comboBuild" : OPTIONAL_PHASES.has(step2?.check?.split(":")[2]);
}
__name(isOptionalGuidePhase, "isOptionalGuidePhase");
function isBlueprintPhase(course, step2) {
  return isOptionalGuidePhase(course, step2) && BLUEPRINT_PHASES.has(step2?.check?.split(":")[2]);
}
__name(isBlueprintPhase, "isBlueprintPhase");
function taskRow(task, index, selectedGoal, panelMode) {
  const selected2 = task.name === selectedGoal;
  const mark = task.done ? "\u2713" : "\u25CB";
  const subtitle = task.subtitle ? `<span class="training-task-recipe">${task.subtitle}</span>` : "";
  const completed = task.children.filter((child) => child.done).length;
  const children = panelMode === "full" && selected2 ? `<div class="training-task-sub">${task.children.map((child) => `<div>${child.done ? "\u2713" : "\u25CB"} ${child.label}</div>`).join("")}</div>` : "";
  return `<div class="training-task"><button type="button" data-training-goal="${index}" aria-pressed="${selected2}">${mark} ${task.name}${subtitle} <small>${completed}/${task.children.length}</small></button>${children}</div>`;
}
__name(taskRow, "taskRow");

// src/tutorial.js
var PREPARATION_HOLD_SECONDS = 5;
var byId3 = /* @__PURE__ */ __name((id) => document.getElementById(id), "byId");
function createTutorial({ factory: factory2, battle: battle3, openBattle, openFactory, draw: draw2, updateDock, getUIState = /* @__PURE__ */ __name(() => ({}), "getUIState"), resetUI = /* @__PURE__ */ __name(() => {
}, "resetUI"), openChapterMenu = /* @__PURE__ */ __name(() => byId3("openMenuButton")?.click(), "openChapterMenu") }) {
  let materialUsed = false;
  let advanced = null, courseSession = null, guideLevel = 0, blueprintOpen = false, selectedGoal = "", panelMode = "normal", expandedPanelMode = "normal", taskMarkup = "";
  let individual = false, chapterDone = false, checkpoint = null, initialCourseCheckpoint = null;
  let active2 = false, completed = false, index = 0, outcomeReady = false, enteredAt = 0;
  let seenDetail = false, seenInfantryDetail = false;
  let hasFrozenAtFive = false, released = false, hintLevel = 0;
  let combatHold = false, enemyFirstHP = null, flankSpawned = false;
  let warehouseMaterialObserved = false, heavyStartingHP = null, assaultHitCount = 0, assaultWasSpawned = false;
  const progressFlags = /* @__PURE__ */ __name(() => ({
    materialUsed,
    released,
    hasFrozenAtFive,
    combatHold,
    enemyFirstHP,
    seenDetail,
    seenInfantryDetail,
    flankSpawned,
    warehouseMaterialObserved,
    heavyStartingHP,
    assaultHitCount,
    assaultWasSpawned
  }), "progressFlags");
  function saveCheckpoint() {
    checkpoint = captureTutorialCheckpoint({
      factory: factory2,
      battle: battle3,
      index,
      flags: progressFlags(),
      view: inBattle(),
      advanced,
      courseSession
    });
  }
  __name(saveCheckpoint, "saveCheckpoint");
  function retry() {
    if (!checkpoint) return;
    guideLevel = 0;
    blueprintOpen = false;
    selectedGoal = "";
    panelMode = "normal";
    expandedPanelMode = "normal";
    taskMarkup = "";
    resetUI();
    courseSession = restoreTutorialCheckpoint({ factory: factory2, battle: battle3, advanced, checkpoint });
    ({
      materialUsed,
      released,
      hasFrozenAtFive,
      combatHold,
      enemyFirstHP,
      seenDetail,
      seenInfantryDetail,
      flankSpawned,
      warehouseMaterialObserved,
      heavyStartingHP,
      assaultHitCount,
      assaultWasSpawned
    } = checkpoint.flags);
    index = checkpoint.index;
    chapterDone = false;
    completed = false;
    resetGuidance();
    resetPanelDrag();
    $("trainingMenuItems").hidden = true;
    $("trainingChapterResult").hidden = true;
    $("trainingHint").hidden = false;
    checkpoint.view ? openBattle() : openFactory();
    updateDock();
    draw2();
    enter();
  }
  __name(retry, "retry");
  const { viewport, overlay: overlay2, spotlight, ghostLayer, $, clampPanelBottom, updatePanelToggle, resetPanelDrag, renderTasks } = createTutorialPanel();
  const courseUI = /* @__PURE__ */ __name(() => ({ ...getUIState(), inBattle: inBattle(), detailVisible: isDetailVisible() }), "courseUI");
  const optionalPhase = /* @__PURE__ */ __name(() => isOptionalGuidePhase(advanced, step2()), "optionalPhase");
  const buildPhase = /* @__PURE__ */ __name(() => isBlueprintPhase(advanced, step2()), "buildPhase");
  const currentTasks = /* @__PURE__ */ __name(() => advanced?.tasks?.(step2(), factory2, courseSession, battle3, courseUI()) || [], "currentTasks");
  function updateTaskPanel() {
    const result2 = renderTasks({
      tasks: currentTasks(),
      phase: step2()?.check?.split(":")[2],
      courseId: advanced?.id,
      guideLevel,
      panelMode,
      selectedGoal,
      taskMarkup
    });
    selectedGoal = result2.selectedGoal;
    taskMarkup = result2.taskMarkup;
  }
  __name(updateTaskPanel, "updateTaskPanel");
  $("trainingTasks").addEventListener("click", (e2) => {
    const button3 = e2.target.closest?.("[data-training-goal]");
    if (!button3) return;
    const task = currentTasks()[Number(button3.dataset.trainingGoal)];
    if (!task) return;
    const same = selectedGoal === task.name;
    selectedGoal = task.name;
    panelMode = same && panelMode === "full" ? "normal" : "full";
    overlay2.dataset.panelMode = panelMode;
    updateTaskPanel();
    drawSpotlight();
  });
  const steps2 = /* @__PURE__ */ __name(() => advanced ? advanced.steps : INTRO_STEPS, "steps");
  const step2 = /* @__PURE__ */ __name(() => steps2()[index], "step");
  const warehouse4 = /* @__PURE__ */ __name(() => findTarget(factory2, "warehouse"), "warehouse");
  const inBattle = /* @__PURE__ */ __name(() => !byId3("battlePreview")?.hidden, "inBattle");
  const isModalVisible = /* @__PURE__ */ __name(() => !byId3("uiOverlay")?.hidden, "isModalVisible");
  const isDetailVisible = /* @__PURE__ */ __name(() => !byId3("cardDetailOverlay")?.hidden, "isDetailVisible");
  function notify(text) {
    const el = $("trainingFeedback");
    el.textContent = text;
    el.hidden = false;
  }
  __name(notify, "notify");
  function clearNotification() {
    $("trainingFeedback").hidden = true;
  }
  __name(clearNotification, "clearNotification");
  const { drawSpotlight, syncBattleTarget, resetGuidance } = createTutorialGuidance({
    factory: factory2,
    battle: battle3,
    viewport,
    overlay: overlay2,
    spotlight,
    ghostLayer,
    $,
    step: step2,
    getUIState,
    courseUI,
    optionalPhase,
    inBattle,
    isModalVisible,
    isDetailVisible,
    warehouse: warehouse4,
    clampPanelBottom,
    readContext: /* @__PURE__ */ __name(() => ({ active: active2, chapterDone, advanced, courseSession, guideLevel, blueprintOpen, selectedGoal }), "readContext")
  });
  function ensureEnemy() {
    if (!active2 || step2()?.id !== "03-14") return;
    if (battle3.units[1][2][0]) return;
    const ok = deploy(battle3, 1, { name: "\u91CE\u6226\u6307\u63EE\u5B98", mods: [] }, 2, 0);
    if (!ok) notify("\u8A13\u7DF4\u7528\u306E\u6575\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u30AB\u30FC\u30C9\u30C7\u30FC\u30BF\u306E\u8AAD\u307F\u8FBC\u307F\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  __name(ensureEnemy, "ensureEnemy");
  function stepReady() {
    return tutorialStepReady({
      step: step2(),
      factory: factory2,
      battle: battle3,
      advanced,
      courseSession,
      courseUI,
      getUIState,
      isTabActive: /* @__PURE__ */ __name((category) => !!document.querySelector(`.tab[data-category="${category}"].active`), "isTabActive"),
      selectedKind: /* @__PURE__ */ __name(() => byId3("kind")?.value, "selectedKind"),
      beltMode: /* @__PURE__ */ __name(() => byId3("belts")?.getAttribute("aria-pressed"), "beltMode"),
      detailText: /* @__PURE__ */ __name(() => byId3("cardDetailPanel")?.textContent || "", "detailText"),
      inBattle,
      isModalVisible,
      isDetailVisible,
      flags: progressFlags()
    });
  }
  __name(stepReady, "stepReady");
  function enter() {
    outcomeReady = false;
    hintLevel = 0;
    enteredAt = Date.now();
    clearNotification();
    const s4 = step2();
    if (!s4) return;
    if (advanced?.enter) {
      combatHold = advanced.enter(s4, battle3, courseSession);
      if (!combatHold || battle3.time >= battle3.ready) {
        released = true;
        hasFrozenAtFive = false;
      }
    }
    if (!optionalPhase()) {
      guideLevel = 0;
      blueprintOpen = false;
    }
    if (!buildPhase()) blueprintOpen = false;
    $("trainingGuideOptions").hidden = !optionalPhase();
    $("trainingBlueprint").hidden = !buildPhase();
    ghostLayer.hidden = true;
    $("trainingGuideMode").textContent = "\u64CD\u4F5C\u30AC\u30A4\u30C9 " + (guideLevel ? "ON" : "OFF");
    $("trainingBlueprint").textContent = "\u5B8C\u6210\u56F3 " + (blueprintOpen ? "ON" : "OFF");
    $("trainingGuideMode").setAttribute?.("aria-pressed", String(!!guideLevel));
    $("trainingBlueprint").setAttribute?.("aria-pressed", String(blueprintOpen));
    $("trainingPanelMode").hidden = false;
    if (!optionalPhase()) {
      panelMode = "normal";
      expandedPanelMode = "normal";
    }
    updatePanelToggle(panelMode);
    overlay2.dataset.panelMode = panelMode;
    overlay2.dataset.assembly = advanced?.tasks ? "1" : "";
    selectedGoal = "";
    taskMarkup = "";
    updateTaskPanel();
    overlay2.dataset.dragged = "";
    $("trainingDescription").textContent = s4.text;
    $("trainingCount").textContent = advanced ? `\u5FDC\u7528 ${advanced.id} \xB7 ${s4.id}\uFF08${index + 1}/${steps2().length}\uFF09` : `\u7B2C${s4.chapter}\u7AE0 \xB7 ${s4.id}\uFF08${index + 1}/${INTRO_STEPS.length}\uFF09`;
    $("trainingVisual").textContent = s4.kind === "act" ? "\u5149\u3063\u3066\u3044\u308B\u5834\u6240\u3092\u64CD\u4F5C\u3059\u308B\u3068\u9032\u307F\u307E\u3059\u3002" : s4.kind === "observe" ? "\u3067\u304D\u305F\u3053\u3068\u3092\u78BA\u8A8D\u3057\u3066\u304B\u3089\u9032\u307F\u307E\u3057\u3087\u3046\u3002" : "\u6587\u7AE0\u3092\u8AAD\u3093\u3060\u3089\u300C\u6B21\u3078\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002";
    if (s4.id === "03-11") materialUsed = false;
    const retryLabel = checkpointLabel(s4.id);
    if (retryLabel) {
      saveCheckpoint();
      $("trainingRestart").textContent = retryLabel;
    } else if (checkpoint?.index === index) {
      $("trainingRestart").textContent = "\u3053\u306E\u7AE0\u3092\u3084\u308A\u76F4\u3059";
    }
    if (s4.id === "03-14") ensureEnemy();
    if (s4.id === "05-04" && isDetailVisible()) seenInfantryDetail = true;
    if (s4.id === "05-06") syncBattleTarget();
    if (s4.id === "05-08") {
      combatHold = true;
      released = false;
      battle3.time = battle3.ready - PREPARATION_HOLD_SECONDS;
      hasFrozenAtFive = true;
    }
    if (s4.id === "06-01") {
      combatHold = false;
    }
    if (s4.id === "06-02") {
      combatHold = false;
      assaultHitCount = 0;
    }
    if (s4.id === "06-42") {
      combatHold = false;
      heavyStartingHP = battle3.units[0]?.[2]?.[0]?.hp ?? null;
    }
    if (s4.id === "06-43") {
      combatHold = false;
    }
    if (s4.id === "07-01") {
      combatHold = true;
    }
    if (s4.id === "07-02") {
      flankSpawned = deploy(battle3, 1, { name: FINAL_TRAINING.enemy, mods: [] }, FINAL_TRAINING.column, 0);
      if (!flankSpawned) notify("\u6575\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3002\u6F14\u7FD2\u3092\u518D\u958B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    }
    if (s4.id === "08-01") startFinalExercise(battle3);
    if (s4.id === "05-10") enemyFirstHP ??= battle3.units[1]?.[2]?.[0]?.hp ?? null;
    const help = $("trainingHelp");
    help.hidden = true;
    help.textContent = "";
    $("trainingHint").hidden = !!advanced?.tasks;
    $("trainingHint").textContent = "\u30D2\u30F3\u30C8\u3092\u898B\u308B";
    if (advanced?.session) $("trainingVisual").textContent = optionalPhase() ? "\u76EE\u6A19\u3092\u9078\u629E\u3057\u3066\u4F5C\u696D\u3067\u304D\u307E\u3059\u3002" : "\u76EE\u6A19\u9054\u6210\u3092\u78BA\u8A8D\u3057\u3066\u9032\u307F\u307E\u3057\u3087\u3046\u3002";
    $("trainingBody").scrollTop = 0;
    render2();
  }
  __name(enter, "enter");
  function render2() {
    overlay2.hidden = !active2;
    if (!active2) {
      spotlight.hidden = true;
      syncBattleTarget();
      return;
    }
    const s4 = step2();
    const canAdvance = s4.kind === "next" || outcomeReady;
    $("trainingNext").hidden = !canAdvance;
    $("trainingNext").disabled = !canAdvance;
    $("trainingNext").textContent = (advanced ? index === steps2().length - 1 : individual && index === CHAPTERS[s4.chapter - 1].end) ? advanced ? "\u6F14\u7FD2\u3092\u7D42\u4E86" : "\u7AE0\u3092\u7D42\u4E86" : ["B-03-12", "D-01-05", "D-01-13", "D-02-06", "D-02-10", "D-03-16", "D-04-10", "D-04-22"].includes(s4.id) ? "\u6226\u95D8\u958B\u59CB" : ["B-03-19", "D-01-07", "D-02-12"].includes(s4.id) ? "\u6226\u95D8\u518D\u958B" : s4.id === "08-03" ? "\u6226\u95D8\u518D\u958B" : s4.id === "08-06" ? "\u30E1\u30CB\u30E5\u30FC\u3078\u623B\u308B" : s4.id === "A-02-08" ? "\u8ABF\u67FB\u3092\u7D42\u4E86\u3057\u3066\u6B21\u3078" : s4.kind === "next" ? "\u6B21\u3078 \u203A" : "\u78BA\u8A8D\u3057\u3066\u6B21\u3078 \u203A";
    clampPanelBottom();
    drawSpotlight();
    syncBattleTarget();
  }
  __name(render2, "render");
  function advance() {
    const chapter = step2().chapter;
    if (advanced) {
      if (index === steps2().length - 1) {
        recordAdvanced(advanced.id);
        chapterDone = true;
        spotlight.hidden = true;
        $("trainingDescription").textContent = advanced.id === "D-04" && ADVANCED_COURSES.every((c) => advancedCompleted(c.id)) ? "\u5FDC\u7528\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u5B8C\u4E86\uFF01 \u516811\u6F14\u7FD2\u30AF\u30EA\u30A2" : `${advanced.id} \u30AF\u30EA\u30A2\uFF01 ${advanced.title}`;
        $("trainingVisual").textContent = advanced.id === "D-04" ? `${advanced.completion}\u3000\u5FDC\u7528\u6F14\u7FD2 ${ADVANCED_COURSES.filter((c) => advancedCompleted(c.id)).length}/${ADVANCED_COURSES.length} \u30AF\u30EA\u30A2` : advanced.completion;
        $("trainingNext").hidden = true;
        $("trainingHint").hidden = true;
        $("trainingChapterResult").hidden = false;
        $("trainingContinue").hidden = true;
        $("trainingGuideOptions").hidden = true;
        $("trainingTasks").hidden = true;
        $("trainingPanelMode").hidden = true;
        ghostLayer.hidden = true;
        return;
      }
      index++;
      enter();
      return;
    }
    if (index === CHAPTERS[chapter - 1].end) {
      recordChapter(chapter, !individual && chapter === 8);
      if (individual) {
        chapterDone = true;
        $("trainingPanelMode").hidden = true;
        spotlight.hidden = true;
        $("trainingDescription").textContent = `\u7B2C${chapter}\u7AE0 \u30AF\u30EA\u30A2\uFF01 ${CHAPTERS[chapter - 1].title}`;
        $("trainingVisual").textContent = CHAPTERS[chapter - 1].description;
        $("trainingNext").hidden = true;
        $("trainingHint").hidden = true;
        $("trainingChapterResult").hidden = false;
        $("trainingContinue").hidden = chapter === 8;
        return;
      }
    }
    if (index >= INTRO_STEPS.length - 1) {
      finish();
      return;
    }
    const leaving = step2()?.id;
    if (leaving === "05-08") {
      released = true;
      combatHold = false;
      battle3.time = battle3.ready - PREPARATION_HOLD_SECONDS;
    }
    if (leaving === "05-09") combatHold = false;
    if (leaving === "05-13") combatHold = false;
    if (leaving === "06-41") combatHold = false;
    if (leaving === "06-42") combatHold = false;
    if (leaving === "08-03") combatHold = false;
    index++;
    if (step2().chapter !== chapter) saveCheckpoint();
    enter();
  }
  __name(advance, "advance");
  function finish() {
    exit();
    completed = true;
    byId3("openMenuButton")?.click();
  }
  __name(finish, "finish");
  function begin(chapter = 0) {
    advanced = getAdvancedCourse(chapter);
    courseSession = advanced?.session?.();
    guideLevel = 0;
    blueprintOpen = false;
    selectedGoal = "";
    panelMode = "normal";
    expandedPanelMode = "normal";
    taskMarkup = "";
    if (!advanced && (!Number.isInteger(chapter) || chapter < 0 || chapter > 8)) throw new Error("Invalid chapter");
    individual = chapter !== 0;
    chapterDone = false;
    $("trainingChapterResult").hidden = true;
    resetUI();
    $("trainingMenuItems").hidden = true;
    resetLocalMatch(factory2, battle3, { zoneSeed: 1, scriptedOpponents: true });
    factory2.zones = TRAINING_ZONES.map((z) => ({ ...z }));
    active2 = true;
    completed = false;
    materialUsed = false;
    index = 0;
    flankSpawned = false;
    seenDetail = false;
    seenInfantryDetail = false;
    heavyStartingHP = null;
    assaultHitCount = 0;
    assaultWasSpawned = false;
    hasFrozenAtFive = false;
    released = false;
    warehouseMaterialObserved = false;
    combatHold = false;
    enemyFirstHP = null;
    resetGuidance();
    resetPanelDrag();
    $("trainingHint").hidden = false;
    $("trainingTitle").textContent = advanced ? "\u25A6 " + advanced.group : "\u25A6 \u65B0\u30FB\u5DE5\u5834\u6F14\u7FD2";
    if (advanced) {
      advanced.prepare(factory2, battle3);
      combatHold = true;
    }
    const preset = !advanced && chapter ? prepareChapter(factory2, battle3, chapter) : null;
    if (preset) {
      index = CHAPTERS[chapter - 1].start;
      released = preset.released;
      combatHold = preset.combatHold;
      hasFrozenAtFive = preset.hasFrozenAtFive;
    }
    preset?.view === "battle" || advanced?.view === "battle" ? openBattle() : openFactory();
    updateDock();
    draw2();
    saveCheckpoint();
    initialCourseCheckpoint = checkpoint;
    enter();
  }
  __name(begin, "begin");
  function exit() {
    ghostLayer.hidden = true;
    advanced = null;
    checkpoint = null;
    initialCourseCheckpoint = null;
    chapterDone = false;
    active2 = false;
    completed = false;
    combatHold = false;
    $("trainingMenuItems").hidden = true;
    spotlight.hidden = true;
    overlay2.hidden = true;
    syncBattleTarget();
  }
  __name(exit, "exit");
  $("trainingNext").onclick = () => {
    if (chapterDone) return;
    if (hasIntermediateCheckpoint(advanced?.id) && courseSession.failed) {
      retry();
      return;
    }
    if (step2().kind === "next" || outcomeReady && stepReady()) advance();
    else if (outcomeReady) {
      outcomeReady = false;
      render2();
      notify("\u6761\u4EF6\u304C\u5909\u308F\u308A\u307E\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    }
  };
  $("trainingGuideMode").onclick = () => {
    if (!optionalPhase()) return;
    guideLevel = guideLevel ? 0 : 2;
    $("trainingGuideMode").textContent = "\u64CD\u4F5C\u30AC\u30A4\u30C9 " + (guideLevel ? "ON" : "OFF");
    $("trainingGuideMode").setAttribute?.("aria-pressed", String(!!guideLevel));
    drawSpotlight();
  };
  $("trainingPanelMode").onclick = () => {
    if (panelMode === "mini") panelMode = expandedPanelMode;
    else {
      expandedPanelMode = panelMode;
      panelMode = "mini";
    }
    overlay2.dataset.panelMode = panelMode;
    updatePanelToggle(panelMode);
    updateTaskPanel();
    clampPanelBottom();
    drawSpotlight();
  };
  $("trainingBlueprint").onclick = () => {
    if (!buildPhase()) return;
    blueprintOpen = !blueprintOpen;
    $("trainingBlueprint").textContent = "\u5B8C\u6210\u56F3 " + (blueprintOpen ? "ON" : "OFF");
    $("trainingBlueprint").setAttribute?.("aria-pressed", String(blueprintOpen));
    drawSpotlight();
  };
  $("trainingHint").onclick = () => {
    if (advanced?.tasks) return;
    const s4 = step2(), list2 = hintsFor(s4);
    hintLevel = (hintLevel + 1) % (list2.length + 1);
    $("trainingHelp").hidden = hintLevel === 0;
    $("trainingHelp").textContent = hintLevel ? list2[hintLevel - 1] : "";
    $("trainingHint").textContent = hintLevel === list2.length ? "\u30D2\u30F3\u30C8\u3092\u9589\u3058\u308B" : hintLevel ? "\u6B21\u306E\u30D2\u30F3\u30C8" : "\u30D2\u30F3\u30C8\u3092\u898B\u308B";
    drawSpotlight();
  };
  $("trainingMenu").onclick = () => {
    $("trainingMenuItems").hidden = !$("trainingMenuItems").hidden;
  };
  $("trainingRestart").onclick = () => {
    if (window.confirm(hasIntermediateCheckpoint(advanced?.id) && checkpoint?.index > 0 ? "\u76F4\u8FD1\u306E\u30C1\u30A7\u30C3\u30AF\u30DD\u30A4\u30F3\u30C8\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3059\u304B\uFF1F" : "\u3053\u306E\u7AE0\u3092\u6700\u521D\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3059\u304B\uFF1F")) retry();
  };
  $("trainingContinue").onclick = () => {
    if (!chapterDone || advanced || step2().chapter === 8) return;
    chapterDone = false;
    index++;
    $("trainingChapterResult").hidden = true;
    $("trainingHint").hidden = false;
    saveCheckpoint();
    enter();
  };
  $("trainingRetryChapter").onclick = () => {
    if (chapterDone) {
      if (hasIntermediateCheckpoint(advanced?.id) && initialCourseCheckpoint) checkpoint = initialCourseCheckpoint;
      retry();
    }
  };
  $("trainingChoose").onclick = () => {
    exit();
    openChapterMenu();
  };
  $("trainingExit").onclick = () => {
    if (window.confirm("\u6F14\u7FD2\u3092\u4E2D\u65AD\u3057\u3066\u30E1\u30CB\u30E5\u30FC\u3078\u623B\u308A\u307E\u3059\u304B\uFF1F")) {
      exit();
      byId3("openMenuButton")?.click();
    }
  };
  let lastSpotlight = 0;
  function onPulse() {
    if (!active2 || completed || chapterDone) return;
    if (advanced?.pulse || advanced?.tasks) {
      advanced.pulse?.(factory2, battle3, courseUI(), courseSession);
      if (advanced.tasks) updateTaskPanel();
      else {
        const progress = advanced.progress?.(step2(), courseSession);
        if (progress && $("trainingVisual").textContent !== progress) $("trainingVisual").textContent = progress;
      }
    }
    if (advanced?.control) {
      const result2 = advanced.control(step2(), factory2, battle3, courseSession);
      if (result2?.hold) combatHold = true;
      if (result2?.failed) {
        combatHold = true;
        courseSession.failed = true;
        panelMode = "normal";
        overlay2.dataset.panelMode = panelMode;
        updatePanelToggle(panelMode);
        notify(result2.message || "\u524D\u7DDA\u304C\u5D29\u308C\u307E\u3057\u305F\u3002\u6226\u95D8\u958B\u59CB\u524D\u304B\u3089\u3084\u308A\u76F4\u305B\u307E\u3059\u3002");
        $("trainingNext").hidden = false;
        $("trainingNext").disabled = false;
        $("trainingNext").textContent = result2.retryLabel || "\u6226\u95D8\u3092\u3084\u308A\u76F4\u3059";
        clampPanelBottom();
        return;
      }
    }
    if (!released && battle3.time >= battle3.ready - PREPARATION_HOLD_SECONDS) {
      battle3.time = battle3.ready - PREPARATION_HOLD_SECONDS;
      hasFrozenAtFive = true;
    }
    if (step2()?.id === "03-14") ensureEnemy();
    if (step2()?.id === "08-04" && ["cpu", "draw"].includes(battle3.victor)) {
      combatHold = true;
      notify("\u7DCF\u5408\u6F14\u7FD2\u3067\u6557\u5317\u3057\u307E\u3057\u305F\u3002\u6F14\u7FD2\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u3053\u306E\u7AE0\u3092\u3084\u308A\u76F4\u305B\u307E\u3059\u3002");
    }
    if (step2()?.id === "06-01" && !assaultWasSpawned) {
      const slot2 = battle3.units[1]?.[2]?.[0];
      if (!slot2) {
        assaultWasSpawned = deploy(battle3, 1, { name: "\u7A81\u6483\u73ED", mods: [] }, 2, 0);
        if (assaultWasSpawned) {
          combatHold = true;
        }
      }
    }
    if (warehouse4() && warehouseStock(warehouse4()).some((x) => x.item.name === "\u8CC7\u6750\u8ABF\u9054" && x.count > 0)) warehouseMaterialObserved = true;
    if (step2()?.id === "03-07" && isDetailVisible()) seenDetail = true;
    if (step2()?.id === "03-10" && isDetailVisible()) seenDetail = true;
    if (step2()?.id === "05-05" && isDetailVisible()) seenInfantryDetail = true;
    if (step2()?.id === "05-10" && enemyFirstHP == null) enemyFirstHP = battle3.units[1]?.[2]?.[0]?.hp ?? null;
    if (step2()?.check?.startsWith("belt:") && !stepReady() && !getUIState().beltStart) {
      index--;
      enter();
      notify("\u59CB\u70B9\u3092\u9078\u3073\u76F4\u3057\u3066\u304B\u3089\u3001\u7D42\u70B9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      return;
    }
    if (step2()?.kind === "observe" && outcomeReady && !stepReady()) {
      outcomeReady = false;
      render2();
    }
    if (step2()?.kind !== "next" && !outcomeReady && stepReady()) {
      if (advanced?.session && ["advanced:assembly:hit", "advanced:assembly:kill", "advanced:logistics:damage", "advanced:logistics:win", "advanced:warehouse:win", "advanced:supply:firstWin", "advanced:supply:heal", "advanced:supply:win"].includes(step2()?.check)) combatHold = true;
      if (["05-09", "05-10", "05-14", "06-02", "06-42", "06-43", "08-04"].includes(step2()?.id)) combatHold = true;
      if (step2().kind === "act") advance();
      else {
        outcomeReady = true;
        render2();
      }
      return;
    }
    if (Date.now() - enteredAt > 1500 && ["shipped:infantry", "shipped:heavy", "hand:unit"].includes(step2()?.check) && !outcomeReady) {
      const wh4 = warehouse4();
      const full = factory2.hand.every(Boolean);
      const stock5 = wh4 ? warehouseStock(wh4).reduce((sum, x) => sum + x.count, 0) : 0;
      if (stock5 >= FACTORY_ECONOMY.warehouseCapacity[wh4?.kind]) notify("\u5009\u5EAB\u304C\u6E80\u676F\u3067\u3059\u3002\u6577\u8A2D\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u3057\u3001\u5009\u5EAB\u3067\u4E00\u6642\u7684\u306B\u88DC\u52A9\u3092\u51FA\u8377\u3057\u3066\u4F7F\u3044\u3001\u30E6\u30CB\u30C3\u30C8\u6307\u5B9A\u3078\u623B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      else if (full) notify(step2().check === "shipped:heavy" ? "\u624B\u672D\u304C\u6E80\u676F\u3067\u3059\u3002\u307E\u305A\u5009\u5EAB\u3092\u51FA\u8377\u505C\u6B62\u306B\u3057\u3001\u6226\u95D8\u753B\u9762\u3067\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u3046\u304B\u8EFD\u88C5\u6B69\u5175\u30921\u30FB4\u30FB5\u5217\u76EE\u306E\u7A7A\u304D\u67A0\u3078\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u91CD\u88C5\u6B69\u5175\u304C\u5009\u5EAB\u306B\u5165\u3063\u305F\u3089\u30AB\u30FC\u30C9\u540D\u6307\u5B9A\u3067\u51FA\u8377\u3057\u3001\u5C4A\u3044\u305F\u3089\u30E6\u30CB\u30C3\u30C8\u6307\u5B9A\u3078\u623B\u3057\u3066\u304F\u3060\u3055\u3044\u3002" : "\u624B\u672D\u304C\u6E80\u676F\u3067\u3059\u3002\u6226\u95D8\u753B\u9762\u3067\u8CC7\u6750\u8ABF\u9054\u3092\u4F7F\u3063\u3066\u7A7A\u304D\u3092\u4F5C\u308A\u3001\u5DE5\u5834\u3078\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002");
      else if (wh4?.warehouseMode !== "type" || wh4?.warehouseFilter !== "unit") notify("\u5FC5\u8981\u306A\u30AB\u30FC\u30C9\u304C\u5C4A\u3044\u305F\u3089\u5009\u5EAB\u3092\u300C\u7A2E\u985E\u6307\u5B9A\uFF1A\u30E6\u30CB\u30C3\u30C8\u300D\u306B\u623B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    }
    if (advanced?.id === "B-01" && step2()?.id === "B-01-23" && !(battle3.units[0][2][0]?.hp > 0)) {
      combatHold = true;
      courseSession.failed = true;
      notify("\u91CD\u88C5\u6B69\u5175\u304C\u6483\u7834\u3055\u308C\u307E\u3057\u305F\u3002\u6226\u95D8\u3092\u3084\u308A\u76F4\u3057\u307E\u3057\u3087\u3046\u3002");
      $("trainingNext").hidden = false;
      $("trainingNext").disabled = false;
      $("trainingNext").textContent = "\u6226\u95D8\u3092\u3084\u308A\u76F4\u3059";
      clampPanelBottom();
      return;
    }
    if (advanced?.id === "B-02" && step2()?.id === "B-02-25" && [1, 2, 3].some((c) => !(battle3.units[0][c][0]?.hp > 0))) {
      combatHold = true;
      courseSession.failed = true;
      panelMode = "normal";
      overlay2.dataset.panelMode = panelMode;
      updatePanelToggle(panelMode);
      notify("\u524D\u7DDA\u304C\u5D29\u308C\u307E\u3057\u305F\u3002\u6226\u95D8\u958B\u59CB\u524D\u304B\u3089\u3084\u308A\u76F4\u305B\u307E\u3059\u3002");
      $("trainingNext").hidden = false;
      $("trainingNext").disabled = false;
      $("trainingNext").textContent = "\u6226\u95D8\u3092\u3084\u308A\u76F4\u3059";
      clampPanelBottom();
      return;
    }
    if (advanced) {
      const feedback = advanced.feedback?.(factory2, step2(), outcomeReady, battle3, courseSession, courseUI());
      if (feedback) notify(feedback);
      else clearNotification();
    }
    if (Date.now() - lastSpotlight > 250) {
      lastSpotlight = Date.now();
      drawSpotlight();
    }
  }
  __name(onPulse, "onPulse");
  function beforeCommand(type, payload) {
    const error = active2 && chapterDone ? "\u30C1\u30E3\u30D7\u30BF\u30FC\u7D42\u4E86\u753B\u9762\u304B\u3089\u6B21\u306E\u64CD\u4F5C\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002" : active2 && !advanced ? tutorialCommandError(step2(), factory2, type, payload) : active2 && advanced?.command ? advanced.command(step2(), type, payload, factory2, battle3) : active2 && advanced?.id === "A-02" && type === "SELF_DESTRUCT" && !(step2()?.check === "advanced:assembly:shipment" && payload.column !== 2) ? "\u6F14\u7FD2\u4E2D\u306F\u4E2D\u592E\u5217\u306E\u81EA\u58CA\u306F\u3067\u304D\u307E\u305B\u3093\u3002" : active2 && advanced?.id === "A-02" && type === "DEPLOY_UNIT" && !(step2()?.check === "advanced:assembly:shipment" && payload.column !== 2) && (step2()?.check !== "advanced:assembly:deploy" || payload.column !== 2 || payload.row !== 1 || itemName(factory2.hand[payload.slot]) !== "\u81EA\u8D70\u7832") ? "\u4ECA\u56DE\u306F\u6307\u5B9A\u3055\u308C\u305F\u5F8C\u885B\u306B\u81EA\u8D70\u7832\u3092\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002" : null;
    if (error) notify(error);
    return error;
  }
  __name(beforeCommand, "beforeCommand");
  function onCombatEffect(effect) {
    if (active2 && advanced?.effect) advanced.effect(effect, courseSession);
    if (active2 && step2()?.id === "06-02" && effect.kind === "damage" && effect.source.team === 1 && effect.source.name === TUTORIAL_BATTLE.assaultUnit && effect.target === battle3.units[0][2][1]) assaultHitCount++;
  }
  __name(onCombatEffect, "onCombatEffect");
  function afterCommand(type, name, result2, payload) {
    if (active2 && advanced?.after) advanced.after(type, name, result2, factory2, battle3, courseSession, payload);
    if (active2 && step2()?.check === "use:material" && type === "PLAY_CARD" && name === "\u8CC7\u6750\u8ABF\u9054" && result2.ok) materialUsed = true;
  }
  __name(afterCommand, "afterCommand");
  function battleFrozen() {
    if (active2 && !chapterDone && advanced?.id === "B-02" && combatHold && step2()?.id !== "B-02-25" && battle3.time < battle3.ready - PREPARATION_HOLD_SECONDS && battle3.units[0].flat().some((u) => u && u.hp <= 0)) return false;
    return active2 && (chapterDone || completed || combatHold || hasFrozenAtFive && !released);
  }
  __name(battleFrozen, "battleFrozen");
  window.addEventListener("resize", () => {
    if (active2) drawSpotlight();
  });
  return { begin, exit, onPulse, isChapterDone: /* @__PURE__ */ __name(() => chapterDone, "isChapterDone"), battleFrozen, beforeCommand, afterCommand, onCombatEffect, isActive: /* @__PURE__ */ __name(() => active2, "isActive"), isAssembly: /* @__PURE__ */ __name(() => active2 && advanced?.id === "A-02", "isAssembly") };
}
__name(createTutorial, "createTutorial");

// src/card-art.js
var CARD_ARTWORK = Object.freeze({
  "\u9244\u9271\u77F3": Object.freeze({
    default: "./assets/cards/artwork/iron-ore/illustration.webp"
  }),
  "\u9244\u6750": Object.freeze({
    default: "./assets/cards/artwork/iron-bar/illustration.webp"
  }),
  "\u8EFD\u88C5\u6B69\u5175": Object.freeze({
    default: "./assets/cards/artwork/light-infantry/illustration.webp",
    battlefield: "./assets/cards/artwork/light-infantry/battlefield.webp"
  }),
  "\u91CD\u6226\u8ECA": Object.freeze({
    default: "./assets/cards/artwork/heavy-tank/illustration.webp",
    battlefield: "./assets/cards/artwork/heavy-tank/battlefield.webp"
  }),
  "\u8CC7\u6750\u8ABF\u9054": Object.freeze({
    default: "./assets/cards/artwork/material-procurement/illustration.webp",
    battlefield: "./assets/cards/artwork/material-procurement/battlefield.webp"
  }),
  "\u9285\u9271\u77F3": Object.freeze({
    default: "./assets/cards/artwork/copper-ore/illustration.webp"
  }),
  "\u539F\u6CB9": Object.freeze({
    default: "./assets/cards/artwork/crude-oil/illustration.webp"
  }),
  "\u5316\u5B66\u8CC7\u6E90": Object.freeze({
    default: "./assets/cards/artwork/chemical-resource/illustration.webp"
  }),
  "\u9285\u7DDA": Object.freeze({
    default: "./assets/cards/artwork/copper-wire/illustration.webp"
  }),
  "\u71C3\u6599": Object.freeze({
    default: "./assets/cards/artwork/fuel/illustration.webp"
  }),
  "\u88C5\u7532\u677F": Object.freeze({
    default: "./assets/cards/artwork/armor-plate/illustration.webp"
  }),
  "\u96FB\u5B50\u90E8\u54C1": Object.freeze({
    default: "./assets/cards/artwork/electronics/illustration.webp"
  }),
  "\u6A39\u8102": Object.freeze({
    default: "./assets/cards/artwork/resin/illustration.webp"
  }),
  "\u706B\u85AC": Object.freeze({
    default: "./assets/cards/artwork/gunpowder/illustration.webp"
  }),
  "\u85AC\u5264": Object.freeze({
    default: "./assets/cards/artwork/medicine/illustration.webp"
  }),
  "\u7CBE\u5BC6\u6A5F\u68B0": Object.freeze({
    default: "./assets/cards/artwork/precision-machinery/illustration.webp"
  }),
  "\u5F37\u5316\u88C5\u7532": Object.freeze({
    default: "./assets/cards/artwork/reinforced-armor/illustration.webp"
  }),
  "\u5236\u5FA1\u88C5\u7F6E": Object.freeze({
    default: "./assets/cards/artwork/control-device/illustration.webp"
  }),
  "\u9AD8\u6027\u80FD\u5F3E\u85AC": Object.freeze({
    default: "./assets/cards/artwork/advanced-ammo/illustration.webp"
  }),
  "\u63A8\u9032\u88C5\u7F6E": Object.freeze({
    default: "./assets/cards/artwork/propulsion-unit/illustration.webp"
  }),
  "\u6B69\u5175\u5206\u968A": Object.freeze({
    default: "./assets/cards/artwork/infantry-squad/illustration.webp",
    battlefield: "./assets/cards/artwork/infantry-squad/battlefield.webp"
  }),
  "\u91CD\u88C5\u6B69\u5175": Object.freeze({
    default: "./assets/cards/artwork/heavy-infantry/illustration.webp",
    battlefield: "./assets/cards/artwork/heavy-infantry/battlefield.webp"
  }),
  "\u6A5F\u95A2\u9283\u73ED": Object.freeze({
    default: "./assets/cards/artwork/machine-gun-team/illustration.webp",
    battlefield: "./assets/cards/artwork/machine-gun-team/battlefield.webp"
  }),
  "\u72D9\u6483\u73ED": Object.freeze({
    default: "./assets/cards/artwork/sniper-team/illustration.webp",
    battlefield: "./assets/cards/artwork/sniper-team/battlefield.webp"
  }),
  "\u885B\u751F\u5175": Object.freeze({
    default: "./assets/cards/artwork/combat-medic/illustration.webp",
    battlefield: "./assets/cards/artwork/combat-medic/battlefield.webp"
  }),
  "\u91CE\u6226\u6307\u63EE\u5B98": Object.freeze({
    default: "./assets/cards/artwork/field-commander/illustration.webp",
    battlefield: "./assets/cards/artwork/field-commander/battlefield.webp"
  }),
  "\u88DC\u7D66\u73ED": Object.freeze({
    default: "./assets/cards/artwork/supply-team/illustration.webp",
    battlefield: "./assets/cards/artwork/supply-team/battlefield.webp"
  }),
  "\u706B\u708E\u653E\u5C04\u73ED": Object.freeze({
    default: "./assets/cards/artwork/flame-team/illustration.webp",
    battlefield: "./assets/cards/artwork/flame-team/battlefield.webp"
  }),
  "\u7A81\u6483\u73ED": Object.freeze({
    default: "./assets/cards/artwork/assault-team/illustration.webp",
    battlefield: "./assets/cards/artwork/assault-team/battlefield.webp"
  }),
  "\u6F5C\u5165\u73ED": Object.freeze({
    default: "./assets/cards/artwork/infiltration-team/illustration.webp",
    battlefield: "./assets/cards/artwork/infiltration-team/battlefield.webp"
  }),
  "\u5BFE\u6226\u8ECA\u73ED": Object.freeze({
    default: "./assets/cards/artwork/anti-tank-team/illustration.webp",
    battlefield: "./assets/cards/artwork/anti-tank-team/battlefield.webp"
  }),
  "\u5BFE\u6B69\u5175\u9283\u5EA7": Object.freeze({
    default: "./assets/cards/artwork/anti-infantry-emplacement/illustration.webp",
    battlefield: "./assets/cards/artwork/anti-infantry-emplacement/battlefield.webp"
  }),
  "\u6574\u5099\u8ECA\u4E21": Object.freeze({
    default: "./assets/cards/artwork/maintenance-vehicle/illustration.webp",
    battlefield: "./assets/cards/artwork/maintenance-vehicle/battlefield.webp"
  }),
  "\u8EFD\u6226\u8ECA": Object.freeze({
    default: "./assets/cards/artwork/light-tank/illustration.webp",
    battlefield: "./assets/cards/artwork/light-tank/battlefield.webp"
  }),
  "\u81EA\u8D70\u7832": Object.freeze({
    default: "./assets/cards/artwork/self-propelled-artillery/illustration.webp",
    battlefield: "./assets/cards/artwork/self-propelled-artillery/battlefield.webp"
  }),
  "\u9632\u885B\u6307\u63EE\u8ECA": Object.freeze({
    default: "./assets/cards/artwork/defense-command-vehicle/illustration.webp",
    battlefield: "./assets/cards/artwork/defense-command-vehicle/battlefield.webp"
  }),
  "\u96FB\u5B50\u6226\u8ECA\u4E21": Object.freeze({
    default: "./assets/cards/artwork/electronic-warfare-vehicle/illustration.webp",
    battlefield: "./assets/cards/artwork/electronic-warfare-vehicle/battlefield.webp"
  }),
  "\u8EFD\u5EA6EMP": Object.freeze({
    default: "./assets/cards/artwork/light-emp/illustration.webp",
    battlefield: "./assets/cards/artwork/light-emp/battlefield.webp"
  }),
  "\u7DCA\u6025\u8CC7\u6750\u8ABF\u9054": Object.freeze({
    default: "./assets/cards/artwork/emergency-procurement/illustration.webp",
    battlefield: "./assets/cards/artwork/emergency-procurement/battlefield.webp"
  }),
  "\u5927\u898F\u6A21\u8ABF\u9054": Object.freeze({
    default: "./assets/cards/artwork/large-procurement/illustration.webp",
    battlefield: "./assets/cards/artwork/large-procurement/battlefield.webp"
  }),
  "\u7A81\u8CAB\u5DE5\u4E8B": Object.freeze({
    default: "./assets/cards/artwork/rapid-construction/illustration.webp",
    battlefield: "./assets/cards/artwork/rapid-construction/battlefield.webp"
  }),
  "\u751F\u7523\u52A0\u901F": Object.freeze({
    default: "./assets/cards/artwork/production-boost/illustration.webp",
    battlefield: "./assets/cards/artwork/production-boost/battlefield.webp"
  }),
  "\u7DCA\u6025\u642C\u9001": Object.freeze({
    default: "./assets/cards/artwork/emergency-transport/illustration.webp",
    battlefield: "./assets/cards/artwork/emergency-transport/battlefield.webp"
  }),
  "\u5FDC\u6025\u51E6\u7F6E": Object.freeze({
    default: "./assets/cards/artwork/first-aid/illustration.webp",
    battlefield: "./assets/cards/artwork/first-aid/battlefield.webp"
  }),
  "\u96C6\u4E2D\u7832\u6483": Object.freeze({
    default: "./assets/cards/artwork/focused-bombardment/illustration.webp",
    battlefield: "./assets/cards/artwork/focused-bombardment/battlefield.webp"
  }),
  "\u5236\u5727\u5C04\u6483": Object.freeze({
    default: "./assets/cards/artwork/suppression-fire/illustration.webp",
    battlefield: "./assets/cards/artwork/suppression-fire/battlefield.webp"
  }),
  "\u7159\u5E55": Object.freeze({
    default: "./assets/cards/artwork/smoke-screen/illustration.webp",
    battlefield: "./assets/cards/artwork/smoke-screen/battlefield.webp"
  }),
  "\u518D\u914D\u7F6E\u547D\u4EE4": Object.freeze({
    default: "./assets/cards/artwork/redeployment-order/illustration.webp",
    battlefield: "./assets/cards/artwork/redeployment-order/battlefield.webp"
  }),
  "\u524D\u7DDA\u4EA4\u4EE3": Object.freeze({
    default: "./assets/cards/artwork/frontline-rotation/illustration.webp",
    battlefield: "./assets/cards/artwork/frontline-rotation/battlefield.webp"
  }),
  "\u5BFE\u88C5\u7532\u30ED\u30B1\u30C3\u30C8": Object.freeze({
    default: "./assets/cards/artwork/anti-armor-rocket/illustration.webp",
    battlefield: "./assets/cards/artwork/anti-armor-rocket/battlefield.webp"
  }),
  "\u5BFE\u6B69\u5175\u7206\u6483": Object.freeze({
    default: "./assets/cards/artwork/anti-infantry-bombardment/illustration.webp",
    battlefield: "./assets/cards/artwork/anti-infantry-bombardment/battlefield.webp"
  })
});

// src/card-frames.js
var CARD_FRAMES = Object.freeze({
  standard: Object.freeze({ image: null })
  // commemorative: Object.freeze({ image: './assets/cards/frames/commemorative.webp' }),
});

// src/card-skins.js
var CARD_APPEARANCE_DEFAULTS = Object.freeze({});
var own = /* @__PURE__ */ __name((object, key4) => object && typeof key4 === "string" && Object.hasOwn(object, key4) ? object[key4] : void 0, "own");
var artworkLabels = Object.freeze({ default: "\u901A\u5E38", battlefield: "\u6226\u5834" });
var frameLabels = Object.freeze({ standard: "\u6A19\u6E96" });
function listCardAppearanceOptions(name, kind = "artwork") {
  if (kind === "frame") {
    return ["standard", ...Object.keys(CARD_FRAMES).filter((id) => id !== "standard" && cardAssetUrl(CARD_FRAMES[id].image))].map((id) => ({ id, label: own(frameLabels, id) || id }));
  }
  const variants = own(CARD_ARTWORK, name) || {};
  return ["default", ...Object.keys(variants).filter((id) => id !== "default" && cardAssetUrl(variants[id]))].map((id) => ({ id, label: own(artworkLabels, id) || id }));
}
__name(listCardAppearanceOptions, "listCardAppearanceOptions");
function cardAssetUrl(path2) {
  if (typeof path2 !== "string" || !/^\.\/assets\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:webp|png|jpg|jpeg|avif)$/i.test(path2)) return null;
  return new URL("../" + path2.slice(2), import.meta.url).href;
}
__name(cardAssetUrl, "cardAssetUrl");
function resolveCardAppearance(name, selection = {}, {
  artwork = CARD_ARTWORK,
  frames = CARD_FRAMES,
  defaults = CARD_APPEARANCE_DEFAULTS
} = {}) {
  const variants = own(artwork, name);
  const preferred = own(defaults, name);
  const requestedArt = selection?.artworkId ?? preferred?.artworkId ?? "default";
  const requestedFrame = selection?.frameId ?? preferred?.frameId ?? "standard";
  const defaultArtworkUrl = cardAssetUrl(own(variants, "default"));
  const chosenArtworkUrl = cardAssetUrl(own(variants, requestedArt));
  const chosenFrame = own(frames, requestedFrame);
  const validFrame = requestedFrame === "standard" || cardAssetUrl(chosenFrame?.image);
  const standardFrameUrl = cardAssetUrl(own(frames, "standard")?.image);
  const frameUrl = validFrame ? cardAssetUrl(chosenFrame?.image) : standardFrameUrl;
  return Object.freeze({
    artworkId: chosenArtworkUrl ? requestedArt : "default",
    artworkUrl: chosenArtworkUrl || defaultArtworkUrl,
    fallbackArtworkUrl: defaultArtworkUrl,
    frameId: validFrame ? requestedFrame : "standard",
    frameUrl
  });
}
__name(resolveCardAppearance, "resolveCardAppearance");
function cardAppearanceKey(appearance) {
  return JSON.stringify([appearance.artworkId, appearance.artworkUrl, appearance.fallbackArtworkUrl, appearance.frameId, appearance.frameUrl]);
}
__name(cardAppearanceKey, "cardAppearanceKey");

// src/card-appearance-dom.js
function appendCardAppearance(root, { artworkUrl, fallbackArtworkUrl, frameUrl }) {
  function layer(url, className, readyClass, fallback) {
    if (!url) return;
    const image = document.createElement("img");
    image.className = className;
    image.alt = "";
    image.draggable = false;
    image.hidden = true;
    image.decoding = "async";
    image.setAttribute("aria-hidden", "true");
    let triedFallback = false;
    image.addEventListener("load", () => {
      if (!image.naturalWidth || !image.naturalHeight) return;
      image.hidden = false;
      root.classList.add(readyClass);
    });
    image.addEventListener("error", () => {
      image.hidden = true;
      root.classList.remove(readyClass);
      if (!triedFallback && fallback && fallback !== url) {
        triedFallback = true;
        image.src = fallback;
      }
    });
    root.append(image);
    image.src = url;
  }
  __name(layer, "layer");
  layer(artworkUrl, "card-artwork-layer", "card-art-ready", fallbackArtworkUrl);
  layer(frameUrl, "card-frame-layer", "card-frame-ready");
}
__name(appendCardAppearance, "appendCardAppearance");

// src/card-appearance-preferences.js
var APPEARANCE_STORAGE_KEY = "fcg-card-appearance-v1";
var own2 = /* @__PURE__ */ __name((object, key4) => object && typeof key4 === "string" && Object.hasOwn(object, key4), "own");
function browserStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return void 0;
  }
}
__name(browserStorage, "browserStorage");
function createCardAppearanceStore({
  storage = browserStorage(),
  artwork = CARD_ARTWORK,
  frames = CARD_FRAMES,
  defaults = CARD_APPEARANCE_DEFAULTS
} = {}) {
  const catalog2 = { artwork, frames, defaults };
  const selected2 = /* @__PURE__ */ new Map();
  const resolve = /* @__PURE__ */ __name((name, selection) => resolveCardAppearance(name, selection, catalog2), "resolve");
  const ids = /* @__PURE__ */ __name((appearance) => ({ artworkId: appearance.artworkId, frameId: appearance.frameId }), "ids");
  function sanitize(name, selection) {
    if (!own2(artwork, name) || !selection || typeof selection !== "object") return null;
    return ids(resolve(name, selection));
  }
  __name(sanitize, "sanitize");
  try {
    const data = JSON.parse(storage?.getItem(APPEARANCE_STORAGE_KEY) || "null");
    if (data?.version === 1 && data.cards && typeof data.cards === "object" && !Array.isArray(data.cards)) {
      for (const [name, selection] of Object.entries(data.cards)) {
        const safe = sanitize(name, selection);
        if (safe) selected2.set(name, safe);
      }
    }
  } catch {
  }
  function get(name) {
    return resolve(name, selected2.get(name));
  }
  __name(get, "get");
  function set(name, selection) {
    if (!selection || typeof selection !== "object" || Array.isArray(selection)) return { ok: false, persisted: false };
    const safe = sanitize(name, { ...ids(get(name)), ...selection });
    if (!safe || selection.artworkId !== void 0 && safe.artworkId !== selection.artworkId || selection.frameId !== void 0 && safe.frameId !== selection.frameId) return { ok: false, persisted: false };
    const standard = ids(resolve(name));
    if (safe.artworkId === standard.artworkId && safe.frameId === standard.frameId) selected2.delete(name);
    else selected2.set(name, safe);
    try {
      if (!storage) return { ok: true, persisted: false };
      storage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify({ version: 1, cards: Object.fromEntries(selected2) }));
      return { ok: true, persisted: true };
    } catch {
      return { ok: true, persisted: false };
    }
  }
  __name(set, "set");
  return Object.freeze({ get, set });
}
__name(createCardAppearanceStore, "createCardAppearanceStore");
var store;
var currentStore = /* @__PURE__ */ __name(() => store ??= createCardAppearanceStore(), "currentStore");
var preferredCardAppearance = /* @__PURE__ */ __name((name) => currentStore().get(name), "preferredCardAppearance");
var applyCardAppearance = /* @__PURE__ */ __name((name, selection) => currentStore().set(name, selection), "applyCardAppearance");
var battleCardAppearance = /* @__PURE__ */ __name((name, ownUnit) => ownUnit ? preferredCardAppearance(name) : resolveCardAppearance(name), "battleCardAppearance");

// src/card-customize-ui.js
var element = /* @__PURE__ */ __name((tag, className = "", text = "") => {
  const node3 = document.createElement(tag);
  node3.className = className;
  if (text) node3.textContent = text;
  return node3;
}, "element");
function button(text, action, className = "") {
  const node3 = element("button", className, text);
  node3.type = "button";
  node3.onclick = action;
  return node3;
}
__name(button, "button");
function openCardCustomizer({ panel: panel2, name, makePreviewCard, onBack, onClose, onApplied }) {
  let tab = "artwork";
  let draft = null;
  let notice = "";
  const property = /* @__PURE__ */ __name(() => tab === "frame" ? "frameId" : "artworkId", "property");
  const options = /* @__PURE__ */ __name(() => listCardAppearanceOptions(name, tab), "options");
  const selection = /* @__PURE__ */ __name(() => {
    const current2 = preferredCardAppearance(name);
    return { artworkId: current2.artworkId, frameId: current2.frameId };
  }, "selection");
  const back = /* @__PURE__ */ __name(() => {
    if (draft !== null) {
      draft = null;
      notice = "";
      render2();
    } else onBack();
  }, "back");
  function render2() {
    const committed = selection();
    const isPreview = draft !== null;
    panel2.classList.add("card-customizing");
    panel2.replaceChildren();
    const header = element("header", "skin-heading");
    const titles2 = element("div", "skin-title");
    titles2.append(
      element("div", "card-detail-breadcrumb", "\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA / " + name),
      element("h2", "", isPreview ? options().find((option) => option.id === draft)?.label || draft : "\u5916\u89B3\u4E00\u89A7")
    );
    const controls = element("div", "skin-header-actions");
    controls.append(button("\u2190 \u623B\u308B", back), button("\xD7 \u9589\u3058\u308B", onClose));
    header.append(titles2, controls);
    panel2.append(header);
    if (!isPreview) {
      const tabs = element("div", "skin-tabs");
      for (const [id, label] of [["artwork", "\u30A4\u30E9\u30B9\u30C8"], ["frame", "\u30D5\u30EC\u30FC\u30E0"]]) {
        const node3 = button(label, () => {
          tab = id;
          notice = "";
          render2();
        });
        node3.setAttribute("aria-pressed", String(tab === id));
        tabs.append(node3);
      }
      panel2.append(tabs);
      const list2 = element("div", "skin-grid");
      list2.setAttribute("aria-label", "\u30B9\u30AD\u30F3\u4E00\u89A7");
      for (const option of options()) {
        const tile = button("", () => {
          draft = option.id;
          notice = "";
          render2();
        }, "skin-option");
        tile.setAttribute("aria-label", option.label + (option.id === committed[property()] ? "\uFF08\u9069\u7528\u4E2D\uFF09" : ""));
        tile.dataset.variant = option.id;
        const appearance = resolveCardAppearance(name, { ...committed, [property()]: option.id });
        tile.append(makePreviewCard(appearance), element("span", "skin-option-name", option.label));
        if (option.id === committed[property()]) tile.append(element("span", "skin-current", "\u9069\u7528\u4E2D"));
        list2.append(tile);
      }
      panel2.append(list2);
      if (notice) {
        const status2 = element("div", "skin-status", notice);
        status2.setAttribute("role", "status");
        panel2.append(status2);
      }
      return;
    }
    const preview = element("div", "skin-enlarged");
    const choice = { ...committed, [property()]: draft };
    preview.append(makePreviewCard(resolveCardAppearance(name, choice)));
    panel2.append(preview);
    const footer = element("div", "skin-footer");
    const alreadyApplied = draft === committed[property()];
    const apply = button(alreadyApplied ? "\u9069\u7528\u4E2D" : "\u9069\u7528", () => {
      const result2 = applyCardAppearance(name, choice);
      if (!result2.ok) {
        notice = "\u3053\u306E\u5916\u89B3\u306F\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002";
        draft = null;
        render2();
        return;
      }
      onApplied?.(name);
      notice = result2.persisted ? "\u9069\u7528\u3057\u307E\u3057\u305F\u3002" : "\u9069\u7528\u3057\u307E\u3057\u305F\uFF08\u3053\u306E\u30DA\u30FC\u30B8\u5185\u306E\u307F\u3002\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\uFF09\u3002";
      draft = null;
      render2();
    }, "skin-apply");
    apply.disabled = alreadyApplied;
    footer.append(apply);
    panel2.append(footer);
  }
  __name(render2, "render");
  render2();
  return { back };
}
__name(openCardCustomizer, "openCardCustomizer");

// src/card-ui.js
var normalName = /* @__PURE__ */ __name((item) => {
  const raw = itemName(item);
  if (typeof raw === "string" && raw.trim().startsWith("{")) {
    try {
      return JSON.parse(raw).name || raw;
    } catch {
    }
  }
  return raw;
}, "normalName");
var entries = Object.entries(recipes).flatMap(([kind, rs]) => rs.map((r) => ({ ...r, kind })));
var byName2 = new Map(entries.map((r) => [r.name, r]));
var basicNames = new Map(Object.values(catalog).filter((b) => b.resource).map((b) => [b.resource, b.name]));
var fullData = /* @__PURE__ */ new Map();
var unitStats = /* @__PURE__ */ new Map();
var marks = { attack: "\u2694", hp: "\u2665", reload: "\u21BB" };
var stack = [];
var detailContext = {};
var customizer = null;
var getCardDetailPath = /* @__PURE__ */ __name(() => stack.map(normalName), "getCardDetailPath");
var getCardDetailItem = /* @__PURE__ */ __name(() => stack.length ? { name: normalName(stack.at(-1)), mods: [...itemMods(stack.at(-1))] } : null, "getCardDetailItem");
async function registerCardData() {
  try {
    const response = await fetch("./data/card-details.json");
    if (response.ok) {
      const rows = await response.json();
      fullData = new Map(rows.map((r) => [r["\u30AB\u30FC\u30C9\u540D"], r]));
      const statsResponse = await fetch("./data/unit-stats.json");
      if (statsResponse.ok) unitStats = new Map(Object.entries(await statsResponse.json()));
    }
  } catch (error) {
    console.warn("Card catalog metadata unavailable:", error);
  }
}
__name(registerCardData, "registerCardData");
function cardKind(name) {
  const r = byName2.get(name);
  if (r?.cardType === "\u30E6\u30CB\u30C3\u30C8") return "unit";
  if (r?.cardType === "\u88DC\u52A9") return /偵察|傍受|調査/.test(name) ? "recon" : "support";
  return "material";
}
__name(cardKind, "cardKind");
function bindCardHold(element3, action, { longPressOnly = false } = {}) {
  let timer = null, sx = 0, sy = 0, suppress = false, opened = false;
  const clear = /* @__PURE__ */ __name(() => {
    clearTimeout(timer);
    timer = null;
  }, "clear");
  const openOnce = /* @__PURE__ */ __name(() => {
    if (opened) return;
    opened = true;
    suppress = true;
    action();
  }, "openOnce");
  element3.addEventListener("pointerdown", (e2) => {
    opened = false;
    suppress = false;
    if (e2.button !== 0) return;
    sx = e2.clientX;
    sy = e2.clientY;
    clear();
    timer = setTimeout(openOnce, 520);
  });
  element3.addEventListener("pointermove", (e2) => {
    if (Math.hypot(e2.clientX - sx, e2.clientY - sy) > 12) clear();
  });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) element3.addEventListener(ev, clear);
  element3.addEventListener("click", (e2) => {
    if (suppress) {
      e2.preventDefault();
      e2.stopImmediatePropagation();
      suppress = false;
      return;
    }
    if (!longPressOnly) {
      action();
      e2.preventDefault();
    }
  }, true);
  element3.addEventListener("contextmenu", (e2) => {
    e2.preventDefault();
    clear();
    openOnce();
  });
}
__name(bindCardHold, "bindCardHold");
function makeCard(item, {
  compact = false,
  onOpen = null,
  longPressOnly = false,
  bindInteraction = true,
  appearanceSelection = null,
  appearance = null
} = {}) {
  const name = normalName(item) || "\u4E0D\u660E";
  const mods2 = itemMods(item);
  const kind = cardKind(name);
  const root = document.createElement("div");
  root.className = `fcg-card ${kind}${compact ? " compact" : ""}`;
  root.setAttribute("role", "button");
  root.tabIndex = 0;
  root.setAttribute("aria-label", `${name} \u306E\u8A73\u7D30\u3092\u958B\u304F`);
  appendCardAppearance(root, appearance || (appearanceSelection === null ? preferredCardAppearance(name) : resolveCardAppearance(name, appearanceSelection)));
  const type = document.createElement("small");
  type.className = "fcg-type";
  type.textContent = kind === "unit" ? "\u30E6\u30CB\u30C3\u30C8" : kind === "material" ? "\u7D20\u6750" : "\u88DC\u52A9";
  root.append(type);
  const label = document.createElement("div");
  label.className = "fcg-name";
  label.textContent = name;
  root.append(label);
  if (mods2.length) {
    const group2 = document.createElement("div");
    group2.className = "fcg-mods";
    for (const mod of mods2) {
      const sign = document.createElement("span");
      sign.textContent = marks[mod] || "\u2605";
      sign.title = { attack: "\u653B\u6483\u5F37\u5316", hp: "\u8010\u4E45\u5F37\u5316", reload: "\u88C5\u586B\u5F37\u5316" }[mod] || mod;
      group2.append(sign);
    }
    root.append(group2);
  }
  if (bindInteraction) {
    const fn = onOpen || (() => openCardDetail(item));
    bindCardHold(root, fn, { longPressOnly });
    root.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        fn();
      }
    });
  }
  return root;
}
__name(makeCard, "makeCard");
var element2 = /* @__PURE__ */ __name((tag, cls = "", content = "") => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (content) el.textContent = content;
  return el;
}, "element");
function sourceOf(name) {
  const r = byName2.get(name), data = fullData.get(name);
  return { r, data };
}
__name(sourceOf, "sourceOf");
function extractStats(item, data) {
  const name = normalName(item);
  const unit3 = unitStats.get(name) || {};
  const mods2 = itemMods(item);
  const stat = item && typeof item === "object" ? item.stats || {} : {};
  const hp = stat.hp ?? data?.HP ?? unit3.hp;
  const attack = stat.attack ?? data?.["\u653B\u6483\u529B"] ?? unit3.attack;
  const interval = stat.interval ?? data?.["\u57FA\u672C\u653B\u6483\u9593\u9694"] ?? unit3.interval;
  const format = /* @__PURE__ */ __name((value, suffix = "") => value == null || value === "" ? "\u2014" : String(value) + suffix, "format");
  const number = /* @__PURE__ */ __name((value) => value == null || value === "" ? null : Number(value), "number");
  const hpNum = number(hp), atkNum = number(attack), timeNum = number(interval);
  const rows = [
    ["HP", format(hp), hpNum == null ? "\u2014" : format(Math.floor(hpNum * (mods2.includes("hp") ? 1.2 : 1)))],
    ["\u653B\u6483\u529B", format(attack), atkNum == null ? "\u2014" : format(Math.floor(atkNum * (mods2.includes("attack") ? 1.2 : 1)))],
    ["\u30EA\u30ED\u30FC\u30C9\u6642\u9593", timeNum == null ? "\u2014" : timeNum.toFixed(2) + "\u79D2", timeNum == null ? "\u2014" : (timeNum / (mods2.includes("reload") ? 1.2 : 1)).toFixed(2) + "\u79D2"]
  ];
  return rows.map(([label, base, current2]) => ({ label, base, current: current2, improved: label === "\u30EA\u30ED\u30FC\u30C9\u6642\u9593" ? current2 !== base : current2 !== base }));
}
__name(extractStats, "extractStats");
function exitCustomization(panel2) {
  if (!customizer) return;
  customizer = null;
  panel2?.classList.remove("card-customizing");
  panel2?.setAttribute("aria-label", "\u30AB\u30FC\u30C9\u8A73\u7D30");
}
__name(exitCustomization, "exitCustomization");
function showCustomization(panel2, item) {
  if (detailContext.origin !== "database") return;
  const name = normalName(item);
  panel2.scrollTop = 0;
  panel2.setAttribute("aria-label", "\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA");
  customizer = openCardCustomizer({
    panel: panel2,
    name,
    makePreviewCard: /* @__PURE__ */ __name((appearance) => {
      const card = makeCard(item, { appearance, bindInteraction: false });
      card.setAttribute("role", "img");
      card.setAttribute("aria-label", name);
      card.tabIndex = -1;
      return card;
    }, "makePreviewCard"),
    onBack: render,
    onClose: closeCardDetail,
    onApplied: detailContext.onAppearanceApplied
  });
}
__name(showCustomization, "showCustomization");
function render() {
  const overlay2 = document.getElementById("cardDetailOverlay"), panel2 = document.getElementById("cardDetailPanel");
  if (!overlay2 || !panel2 || !stack.length) return;
  const item = stack[stack.length - 1], name = normalName(item), { r, data } = sourceOf(name);
  exitCustomization(panel2);
  overlay2.hidden = false;
  panel2.replaceChildren();
  const header = element2("div", "card-detail-header");
  const actions2 = element2("div", "card-detail-actions");
  const back = element2("button", "", "\u2190 \u623B\u308B");
  back.disabled = stack.length < 2;
  back.onclick = () => {
    stack.pop();
    render();
  };
  const exit = element2("button", "", "\xD7 \u9589\u3058\u308B");
  exit.onclick = closeCardDetail;
  if (detailContext.origin === "database") {
    header.classList.add("has-customize");
    const customize = element2("button", "card-customize-open", "\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA");
    customize.type = "button";
    customize.onclick = () => showCustomization(panel2, item);
    actions2.append(customize);
  }
  actions2.append(back, exit);
  header.append(element2("div", "card-detail-breadcrumb", `\u30AB\u30FC\u30C9\u8A73\u7D30 / ${stack.map(normalName).join(" \u2192 ")}`), actions2);
  panel2.append(header);
  const grid = element2("div", "card-detail-grid");
  panel2.append(grid);
  const left = element2("section", "card-detail-side");
  left.append(element2("h3", "", "\u4F5C\u308A\u65B9"));
  grid.append(left);
  const factory2 = r ? catalog[r.kind]?.name : basicNames.get(name) || data?.["\u88FD\u9020\u5DE5\u5834"] || "\u88FD\u9020\u60C5\u5831\u306A\u3057";
  left.append(element2("div", "card-detail-muted", `\u4F7F\u7528\u65BD\u8A2D\uFF1A${factory2}`));
  if (r) {
    left.append(element2("p", "card-detail-muted", `\u88FD\u9020\u6642\u9593\uFF1A${r.seconds}\u79D2\uFF08\u66AB\u5B9A\uFF09`));
    const ingredients = Object.entries(r.input || {});
    if (!ingredients.length) left.append(element2("p", "card-detail-muted", "\u8FFD\u52A0\u7D20\u6750\u306A\u3057"));
    for (const [ingredient, count3] of ingredients) {
      const group2 = element2("div", "card-ingredient");
      group2.append(makeCard(ingredient, { compact: true, onOpen: /* @__PURE__ */ __name(() => openCardDetail(ingredient), "onOpen") }), element2("b", "", `\xD7${count3}`));
      left.append(group2);
    }
  } else if (basicNames.has(name)) left.append(element2("p", "card-detail-muted", "\u8CC7\u6E90\u30BE\u30FC\u30F3\u4E0A\u3067\u63A1\u96C6\u3057\u307E\u3059\u3002"));
  else left.append(element2("p", "card-detail-muted", "\u30EC\u30B7\u30D4\u60C5\u5831\u306F\u672A\u767B\u9332\u3067\u3059\u3002"));
  const center = element2("section", "card-detail-center");
  center.append(makeCard(item, { onOpen: /* @__PURE__ */ __name(() => {
  }, "onOpen"), appearance: detailContext.standardAppearance ? resolveCardAppearance(name) : null }));
  grid.append(center);
  const right = element2("section", "card-detail-right");
  grid.append(right);
  const stats = element2("div", "card-detail-side");
  stats.append(element2("h3", "", "\u57FA\u672C\u30B9\u30C6\u30FC\u30BF\u30B9"));
  for (const s4 of extractStats(item, data)) {
    const line = element2("div", "card-detail-stat");
    line.setAttribute("data-stat", { "HP": "hp", "\u653B\u6483\u529B": "attack", "\u30EA\u30ED\u30FC\u30C9\u6642\u9593": "reload" }[s4.label]);
    line.append(element2("span", "", s4.label));
    const val = element2("span");
    if (String(s4.base) !== String(s4.current)) {
      const base = element2("del", "", String(s4.base));
      val.append(base, document.createTextNode("  "));
      const revised = element2("b", s4.improved ? "positive" : "negative", String(s4.current));
      val.append(revised);
    } else val.textContent = String(s4.base);
    line.append(val);
    stats.append(line);
  }
  if (!unitStats.has(name) && !item?.stats && !data?.HP) stats.append(element2("p", "card-detail-muted", "\u6570\u5024\u672A\u767B\u9332\u3002\u6226\u95D8\u30C7\u30FC\u30BF\u304C\u6574\u5099\u3055\u308C\u308B\u307E\u3067\u300C\u2014\u300D\u3068\u8868\u793A\u3057\u307E\u3059\u3002"));
  right.append(stats);
  const effect = element2("div", "card-detail-side");
  effect.append(element2("h3", "", "\u52B9\u679C\u30FB\u8AAC\u660E"));
  effect.append(element2("div", "card-detail-effect", r?.effect || data?.["\u73FE\u5728\u306E\u52B9\u679C"] || (basicNames.has(name) ? "\u57FA\u790E\u539F\u6599\u3002\u7D20\u6750\u30AB\u30FC\u30C9\u3068\u3057\u3066\u624B\u672D\u306B\u5C4A\u3044\u305F\u5834\u5408\u306F\u7834\u68C4\u3067\u304D\u307E\u3059\u3002" : "\u7279\u6B8A\u52B9\u679C\u306A\u3057")));
  const mod = itemMods(item);
  if (mod.length) effect.append(element2("p", "card-detail-muted", `\u5F37\u5316\uFF1A${mod.map((x) => ({ attack: "\u653B\u6483\u529B+20%", hp: "\u6700\u5927HP+20%", reload: "\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6+20%" })[x] || x).join("\u3001")}`));
  const tags = r?.tags || data?.["\u30BF\u30B0"];
  if (tags) {
    const tagLine = element2("p", "card-detail-muted", `\u30BF\u30B0\uFF1A${tags}`);
    tagLine.setAttribute("data-card-tags", "");
    effect.append(tagLine);
  }
  right.append(effect);
}
__name(render, "render");
function openCardDetail(item, options = null) {
  if (!item) return;
  if (options || !stack.length) {
    detailContext = options || {};
  }
  stack.push(item);
  render();
}
__name(openCardDetail, "openCardDetail");
function openDatabaseCardDetail(item, onAppearanceApplied = null) {
  closeCardDetail();
  openCardDetail(item, { origin: "database", onAppearanceApplied });
}
__name(openDatabaseCardDetail, "openDatabaseCardDetail");
function closeCardDetail() {
  const overlay2 = document.getElementById("cardDetailOverlay");
  if (overlay2) overlay2.hidden = true;
  if (customizer) exitCustomization(document.getElementById("cardDetailPanel"));
  stack = [];
  detailContext = {};
}
__name(closeCardDetail, "closeCardDetail");
if (typeof document !== "undefined") {
  document.addEventListener("click", (e2) => {
    if (e2.target?.id === "cardDetailOverlay") closeCardDetail();
  });
  document.addEventListener("keydown", (e2) => {
    if (e2.key === "Escape" && stack.length) {
      if (customizer) customizer.back();
      else closeCardDetail();
    }
  });
}

// src/factory-guide-demo.js
var W3 = 13;
var H3 = 9;
var node = /* @__PURE__ */ __name((tag, cls, text = "") => {
  const n = document.createElement(tag);
  n.className = cls;
  if (text) n.textContent = text;
  return n;
}, "node");
var key3 = /* @__PURE__ */ __name((x, y) => y * W3 + x, "key");
var miner = /* @__PURE__ */ __name((kind) => Boolean(catalog[kind]?.resource), "miner");
var warehouse3 = /* @__PURE__ */ __name((kind) => kind.startsWith("warehouse"), "warehouse");
var booster = /* @__PURE__ */ __name((kind) => Boolean(catalog[kind]?.module), "booster");
var factory = /* @__PURE__ */ __name((kind) => ["infantry", "vehicle", "special", "support"].includes(kind), "factory");
function group(kind) {
  return miner(kind) ? "gather" : warehouse3(kind) ? "store" : booster(kind) ? "boost" : factory(kind) ? "factory" : "process";
}
__name(group, "group");
var steps = {
  gather: ["\u8CC7\u6E90\u30BE\u30FC\u30F3\u3092\u78BA\u8A8D", "\u8CC7\u6E90\u30BE\u30FC\u30F3\u306E\u4E0A\u306B\u63A1\u96C6\u65BD\u8A2D\u3092\u8A2D\u7F6E", "\u65BD\u8A2D\u306E\u51FA\u53E3\u304B\u3089\u30D9\u30EB\u30C8\u3092\u4F38\u3070\u3059", "\u8CC7\u6E90\u304C\u30D9\u30EB\u30C8\u3078\u9806\u756A\u306B\u6D41\u308C\u308B"],
  process: ["\u65BD\u8A2D\u3092\u8A2D\u7F6E\u3059\u308B", "\u5165\u529B\u5074\u3068\u51FA\u529B\u5074\u306B\u30D9\u30EB\u30C8\u3092\u63A5\u7D9A", "\u7D20\u6750\u3092\u65BD\u8A2D\u3078\u642C\u5165\u3059\u308B", "\u52A0\u5DE5\u6E08\u307F\u306E\u30AB\u30FC\u30C9\u3092\u642C\u51FA\u3059\u308B"],
  factory: ["\u30AB\u30FC\u30C9\u88FD\u9020\u5DE5\u5834\u3092\u8A2D\u7F6E", "\u5FC5\u8981\u7D20\u6750\u3054\u3068\u306B\u5165\u529B\u30D9\u30EB\u30C8\u3092\u3064\u306A\u3050", "\u8907\u6570\u306E\u7D20\u6750\u304C\u5DE5\u5834\u306B\u642C\u5165\u3055\u308C\u308B", "\u88FD\u9020\u3057\u305F\u30AB\u30FC\u30C9\u3092\u4E00\u672C\u306E\u51FA\u53E3\u304B\u3089\u642C\u51FA"],
  store: ["\u5009\u5EAB\u3092\u8A2D\u7F6E", "\u8907\u6570\u306E\u5165\u53E3\u3068\u4E00\u672C\u306E\u51FA\u53E3\u3092\u63A5\u7D9A", "\u30AB\u30FC\u30C9\u3092\u53D7\u3051\u53D6\u3063\u3066\u4FDD\u7BA1\u3059\u308B", "\u51FA\u8377\u8A2D\u5B9A\u306B\u6CBF\u3063\u3066\u30AB\u30FC\u30C9\u3092\u642C\u51FA"],
  boost: ["\u5F37\u5316\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u8A2D\u7F6E", "\u5165\u529B\u3068\u51FA\u529B\u306E\u30D9\u30EB\u30C8\u3092\u63A5\u7D9A", "\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3092\u901A\u904E\u3055\u305B\u308B", "\u5F37\u5316\u6E08\u307F\u30AB\u30FC\u30C9\u304C\u51FA\u529B\u3055\u308C\u308B"]
};
function makeFactoryGuideDemo(kind) {
  const spec = catalog[kind];
  if (!spec) return null;
  const mode = group(kind), labels2 = steps[mode], [w, h] = spec.size;
  let stage = 0, frame = 0, playing = true, hasMounted = false, disposed = false;
  const root = node("section", "factory-demo");
  root.setAttribute("aria-label", `${spec.name}\u306E\u5DE5\u5834\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3`);
  const screen3 = node("div", "factory-demo-screen"), board = node("div", "factory-demo-grid");
  board.setAttribute("aria-hidden", "true");
  const tiles = [];
  for (let y2 = 0; y2 < H3; y2++) for (let x2 = 0; x2 < W3; x2++) {
    const c = node("div", "cell factory-demo-tile");
    tiles.push(c);
    board.append(c);
  }
  screen3.append(board);
  const explanation = node("div", "factory-demo-explanation"), counter = node("span", "factory-demo-count"), headline = node("strong", "factory-demo-step");
  explanation.append(counter, headline);
  const controls = node("div", "factory-demo-controls"), restart = node("button", "", "\u21BA \u6700\u521D\u304B\u3089"), back = node("button", "", "\u2039"), pause = node("button", "", "\u2161 \u4E00\u6642\u505C\u6B62"), next = node("button", "", "\u203A");
  back.setAttribute("aria-label", "\u524D\u306E\u624B\u9806");
  next.setAttribute("aria-label", "\u6B21\u306E\u624B\u9806");
  controls.append(restart, back, pause, next);
  root.append(screen3, explanation, controls);
  const x = Math.floor((W3 - w) / 2), y = Math.floor((H3 - h) / 2);
  const outY = y + Math.floor(h / 2);
  const inputYs = mode === "factory" ? Array.from({ length: h }, (_, i) => y + i) : [outY];
  const topInputX = x + Math.floor(w / 2);
  const bottomInputX = topInputX;
  const topInputEndY = y - 1;
  const bottomInputStartY = y + h;
  let outline = null, resizeObserver = null;
  function cell2(cx, cy, cls, label = "") {
    if (cx < 0 || cy < 0 || cx >= W3 || cy >= H3) return;
    const c = tiles[key3(cx, cy)];
    c.classList.add(...cls.split(" "));
    if (label) c.textContent = label;
    return c;
  }
  __name(cell2, "cell");
  function belt(cx, cy, arrow) {
    cell2(cx, cy, "belt", arrow);
  }
  __name(belt, "belt");
  function item(cx, cy, name) {
    const c = cell2(cx, cy, "factory-demo-loaded", "\u25CF");
    if (c) {
      c.textContent = "\u25CF";
      c.title = name;
    }
  }
  __name(item, "item");
  function syncOutline() {
    if (!outline || !board.isConnected || board.clientWidth === 0) return;
    const first = tiles[key3(x, y)], last = tiles[key3(x + w - 1, y + h - 1)];
    outline.style.left = first.offsetLeft + "px";
    outline.style.top = first.offsetTop + "px";
    outline.style.width = last.offsetLeft + last.offsetWidth - first.offsetLeft + "px";
    outline.style.height = last.offsetTop + last.offsetHeight - first.offsetTop + "px";
  }
  __name(syncOutline, "syncOutline");
  function makeOutline() {
    const el = node("div", "facility-direction-overlay factory-demo-facility-outline");
    outline = el;
    const ports = miner(kind) ? [["top", "out", "\u2191"], ["right", "out", "\u2192"], ["bottom", "out", "\u2193"], ["left", "out", "\u2190"]] : warehouse3(kind) ? [["right", "in", "\u2190"], ["left", "out", "\u2190"], ["top", "in", "\u2193"], ["bottom", "in", "\u2191"]] : [["left", "out", "\u2190"], ["right", "in", "\u2190"]];
    for (const [side, type, glyph] of ports) el.append(node("span", `direction-marker ${side} ${type}`, glyph));
    board.append(el);
    syncOutline();
  }
  __name(makeOutline, "makeOutline");
  function draw2() {
    tiles.forEach((c) => {
      c.className = "cell factory-demo-tile";
      c.replaceChildren();
      c.title = "";
    });
    board.querySelectorAll(".factory-demo-facility-outline").forEach((n) => n.remove());
    outline = null;
    if (mode === "gather") {
      const sign = { iron: "\u9244", copper: "\u9285", oil: "\u6CB9", chem: "\u5316" }[kind];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cell2(x + i, y + j, `zone zone-${kind}`, sign);
      if (stage >= 1) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cell2(x + i, y + j, `occupied ${kind}`);
      if (stage >= 2) for (let i = x - 1; i >= 0; i--) belt(i, y, "\u2190");
      if (stage >= 3) item(x - 1 - frame % x, y, spec.resource);
    } else if (mode === "store") {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cell2(x + i, y + j, `occupied ${kind}`);
      if (stage >= 1) {
        for (let i = 0; i < x; i++) belt(i, outY, "\u2190");
        for (let i = x + w; i < W3; i++) belt(i, outY, "\u2190");
        for (let cy = 0; cy <= topInputEndY; cy++) belt(topInputX, cy, "\u2193");
        for (let cy = bottomInputStartY; cy < H3; cy++) belt(bottomInputX, cy, "\u2191");
      }
      if (stage >= 2) {
        if (stage === 2) {
          const rightSpan = Math.max(1, W3 - (x + w));
          item(x + w + (rightSpan - 1 - frame % rightSpan), outY, "\u642C\u5165\u30AB\u30FC\u30C9 1");
          if (topInputEndY >= 0) item(topInputX, frame % (topInputEndY + 1), "\u642C\u5165\u30AB\u30FC\u30C9 2");
          if (bottomInputStartY < H3) item(bottomInputX, H3 - 1 - frame % Math.max(1, H3 - bottomInputStartY), "\u642C\u5165\u30AB\u30FC\u30C9 3");
        } else {
          item(Math.max(0, x - 1 - frame % Math.max(1, x)), outY, "\u51FA\u8377\u30AB\u30FC\u30C9");
        }
      }
    } else {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cell2(x + i, y + j, `occupied ${kind}`);
      if (stage >= 1) {
        for (let i = 0; i < x; i++) belt(i, outY, "\u2190");
        const laneYs = mode === "factory" ? inputYs : [outY];
        for (const iy of laneYs) for (let i = x + w; i < W3; i++) belt(i, iy, "\u2190");
      }
      if (stage >= 2) {
        if (stage === 2) {
          const laneYs = mode === "factory" ? inputYs : [outY];
          laneYs.forEach((iy, i) => item(W3 - 1 - (frame + i * 2) % Math.max(1, W3 - x - w), iy, `\u7D20\u6750 ${i + 1}`));
        } else {
          item(Math.max(0, x - 1 - frame % Math.max(1, x)), outY, mode === "factory" ? "\u88FD\u9020\u30AB\u30FC\u30C9" : mode === "boost" ? "\u5F37\u5316\u6E08\u307F\u30AB\u30FC\u30C9" : "\u5B8C\u6210\u54C1");
        }
      }
    }
    if (stage >= 1 || mode !== "gather") makeOutline();
    counter.textContent = `${stage + 1} / ${labels2.length}`;
    headline.textContent = labels2[stage];
    pause.textContent = playing ? "\u2161 \u4E00\u6642\u505C\u6B62" : "\u25B6 \u518D\u751F";
  }
  __name(draw2, "draw");
  function move(nextStage) {
    stage = (nextStage + labels2.length) % labels2.length;
    frame = 0;
    draw2();
  }
  __name(move, "move");
  restart.onclick = () => {
    playing = true;
    move(0);
  };
  back.onclick = () => {
    playing = false;
    move(stage - 1);
  };
  next.onclick = () => {
    playing = false;
    move(stage + 1);
  };
  pause.onclick = () => {
    playing = !playing;
    draw2();
  };
  const stageTimer = setInterval(() => {
    if (root.isConnected) hasMounted = true;
    if (hasMounted && !root.isConnected) {
      dispose();
      return;
    }
    if (playing && root.isConnected && !root.closest("[hidden]")) move(stage + 1);
  }, 2800);
  const cargoTimer = setInterval(() => {
    if (playing && root.isConnected && !root.closest("[hidden]") && stage >= 2) {
      frame++;
      draw2();
    }
  }, 450);
  const mountTimer = setInterval(() => {
    if (disposed) return;
    if (root.isConnected && board.clientWidth) {
      clearInterval(mountTimer);
      syncOutline();
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(syncOutline);
        resizeObserver.observe(board);
      }
    }
  }, 80);
  function dispose() {
    if (disposed) return;
    disposed = true;
    clearInterval(stageTimer);
    clearInterval(cargoTimer);
    clearInterval(mountTimer);
    resizeObserver?.disconnect();
  }
  __name(dispose, "dispose");
  root.addEventListener("fcg:dispose", dispose, { once: true });
  draw2();
  return root;
}
__name(makeFactoryGuideDemo, "makeFactoryGuideDemo");

// src/facility-guide.js
var FACILITY_GROUPS = [
  { id: "gather", name: "\u63A1\u96C6\u65BD\u8A2D", kinds: ["iron", "copper", "oil", "chem"], about: "\u8CC7\u6E90\u30BE\u30FC\u30F3\u306B\u8A2D\u7F6E\u3057\u3066\u539F\u6599\u3092\u96C6\u3081\u3001\u56DB\u8FBA\u304B\u3089\u9806\u756A\u306B\u30D9\u30EB\u30C8\u3078\u642C\u51FA\u3057\u307E\u3059\u3002" },
  { id: "process", name: "\u52A0\u5DE5\u65BD\u8A2D", kinds: ["smelter", "assembler"], about: "\u539F\u6599\u3092\u4E2D\u9593\u7D20\u6750\u3078\u52A0\u5DE5\u3057\u307E\u3059\u3002\u30EC\u30B7\u30D4\u3092\u9078\u3073\u3001\u642C\u5165\u5074\u30FB\u642C\u51FA\u5074\u3092\u30D9\u30EB\u30C8\u3067\u63A5\u7D9A\u3057\u307E\u3059\u3002" },
  { id: "factory", name: "\u30AB\u30FC\u30C9\u88FD\u9020\u65BD\u8A2D", kinds: ["infantry", "vehicle", "special", "support"], about: "\u4E2D\u9593\u7D20\u6750\u304B\u3089\u30E6\u30CB\u30C3\u30C8\u3084\u88DC\u52A9\u30AB\u30FC\u30C9\u3092\u751F\u7523\u3057\u307E\u3059\u3002\u30EC\u30B7\u30D4\u306B\u3088\u3063\u3066\u5FC5\u8981\u7D20\u6750\u304C\u7570\u306A\u308A\u307E\u3059\u3002" },
  { id: "storage", name: "\u5009\u5EAB", kinds: ["warehouseSmall", "warehouseLarge"], about: "\u642C\u5165\u3055\u308C\u305F\u30AB\u30FC\u30C9\u3092\u4FDD\u7BA1\u3057\u3001\u8A2D\u5B9A\u3057\u305F\u65B9\u5F0F\u3067\u51FA\u8377\u3057\u307E\u3059\u3002\u5BB9\u91CF\u3068\u51FA\u8377\u30EB\u30FC\u30EB\u3092\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046\u3002" },
  { id: "boost", name: "\u5F37\u5316\u65BD\u8A2D", kinds: ["moduleAttack", "moduleHP", "moduleReload"], about: "\u30D9\u30EB\u30C8\u3067\u901A\u904E\u3059\u308B\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3092\u5F37\u5316\u3057\u307E\u3059\u3002\u540C\u7A2E\u5F37\u5316\u306F\u91CD\u8907\u305B\u305A\u3001\u5BFE\u8C61\u5916\u306E\u30AB\u30FC\u30C9\u306F\u901A\u904E\u3057\u307E\u3059\u3002" }
];
var descriptions2 = { iron: "\u9244\u9271\u77F3\u3092\u63A1\u96C6\u3057\u307E\u3059\u3002\u8CC7\u6E90\u30BE\u30FC\u30F3\u4E0A\u306B\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", copper: "\u9285\u9271\u77F3\u3092\u63A1\u96C6\u3057\u307E\u3059\u3002\u8CC7\u6E90\u30BE\u30FC\u30F3\u4E0A\u306B\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", oil: "\u539F\u6CB9\u3092\u63A1\u96C6\u3057\u307E\u3059\u3002\u8CC7\u6E90\u30BE\u30FC\u30F3\u4E0A\u306B\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", chem: "\u5316\u5B66\u8CC7\u6E90\u3092\u63A1\u96C6\u3057\u307E\u3059\u3002\u8CC7\u6E90\u30BE\u30FC\u30F3\u4E0A\u306B\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", smelter: "\u539F\u6599\u3092\u52A0\u5DE5\u3059\u308B\u57FA\u672C\u8A2D\u5099\u3067\u3059\u3002", assembler: "\u8907\u6570\u306E\u4E2D\u9593\u7D20\u6750\u3092\u7D44\u307F\u7ACB\u3066\u308B\u52A0\u5DE5\u8A2D\u5099\u3067\u3059\u3002", infantry: "\u6B69\u5175\u3084\u8EFD\u5175\u5668\u306E\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3092\u88FD\u9020\u3057\u307E\u3059\u3002", vehicle: "\u8ECA\u4E21\u3084\u91CD\u5DE5\u696D\u7CFB\u306E\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3092\u88FD\u9020\u3057\u307E\u3059\u3002", special: "\u96FB\u5B50\u30FB\u7279\u6B8A\u7CFB\u306E\u30AB\u30FC\u30C9\u3092\u88FD\u9020\u3057\u307E\u3059\u3002", support: "\u88DC\u52A9\u30FB\u8ECD\u9700\u7CFB\u30AB\u30FC\u30C9\u3092\u88FD\u9020\u3057\u307E\u3059\u3002", warehouseSmall: "\u5C0F\u578B\u306E\u4FDD\u7BA1\u8A2D\u5099\u3067\u3059\u3002\u5BB9\u91CF\u306F12\u679A\u3067\u3059\u3002", warehouseLarge: "\u5927\u578B\u306E\u4FDD\u7BA1\u8A2D\u5099\u3067\u3059\u3002\u5BB9\u91CF\u306F48\u679A\u3067\u3059\u3002", moduleAttack: "\u901A\u904E\u3057\u305F\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u306E\u653B\u6483\u529B\u309220%\u5F37\u5316\u3057\u307E\u3059\u3002", moduleHP: "\u901A\u904E\u3057\u305F\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u306E\u6700\u5927HP\u309220%\u5F37\u5316\u3057\u307E\u3059\u3002", moduleReload: "\u901A\u904E\u3057\u305F\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u306E\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6\u309220%\u5F37\u5316\u3057\u307E\u3059\u3002" };
var guideDetails = {
  iron: { use: "\u9244\u306E\u8CC7\u6E90\u30BE\u30FC\u30F3\u306B2\xD72\u30DE\u30B9\u306E\u63A1\u96C6\u65BD\u8A2D\u3092\u91CD\u306D\u307E\u3059\u3002\u30D9\u30EB\u30C8\u306F\u56DB\u8FBA\u306E\u3044\u305A\u308C\u306B\u3082\u63A5\u7D9A\u3067\u304D\u307E\u3059\u3002", tip: "\u8CC7\u6E90\u30BE\u30FC\u30F3\u3068\u7570\u306A\u308B\u63A1\u96C6\u65BD\u8A2D\u306F\u5EFA\u8A2D\u3067\u304D\u307E\u305B\u3093\u3002\u642C\u51FA\u304C\u8A70\u307E\u3063\u305F\u3089\u30D9\u30EB\u30C8\u306E\u63A5\u7D9A\u5148\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002" },
  copper: { use: "\u9285\u306E\u8CC7\u6E90\u30BE\u30FC\u30F3\u306B\u8A2D\u7F6E\u3057\u3001\u5468\u56F2\u306E\u30D9\u30EB\u30C8\u304B\u3089\u9285\u9271\u77F3\u3092\u904B\u3073\u307E\u3059\u3002", tip: "4\u8FBA\u304C\u51FA\u53E3\u3067\u3059\u3002\u52A0\u5DE5\u7089\u307E\u3067\u306E\u30D9\u30EB\u30C8\u306E\u7D4C\u8DEF\u3092\u78BA\u4FDD\u3057\u3066\u304F\u3060\u3055\u3044\u3002" },
  oil: { use: "\u539F\u6CB9\u306E\u8CC7\u6E90\u30BE\u30FC\u30F3\u306B\u8A2D\u7F6E\u3057\u3001\u5468\u56F2\u306E\u30D9\u30EB\u30C8\u304B\u3089\u539F\u6CB9\u3092\u904B\u3073\u307E\u3059\u3002", tip: "\u6CB9\u7530\u3067\u306F\u306A\u3044\u8CC7\u6E90\u30BE\u30FC\u30F3\u306B\u306F\u8A2D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3002" },
  chem: { use: "\u5316\u5B66\u8CC7\u6E90\u30BE\u30FC\u30F3\u306B\u8A2D\u7F6E\u3057\u3001\u5316\u5B66\u539F\u6599\u3092\u30D9\u30EB\u30C8\u3078\u6392\u51FA\u3057\u307E\u3059\u3002", tip: "\u8CC7\u6E90\u306E\u7A2E\u985E\u3068\u63A1\u96C6\u65BD\u8A2D\u306E\u7A2E\u985E\u3092\u5408\u308F\u305B\u3066\u304F\u3060\u3055\u3044\u3002" },
  smelter: { use: "\u52A0\u5DE5\u7089\u306E\u5165\u529B\u9762\u306B\u539F\u6599\u30D9\u30EB\u30C8\u3001\u51FA\u529B\u9762\u306B\u5B8C\u6210\u54C1\u30D9\u30EB\u30C8\u3092\u63A5\u7D9A\u3057\u307E\u3059\u3002\u8A73\u7D30\u753B\u9762\u3067\u30EC\u30B7\u30D4\u3092\u9078\u3073\u3001\u5FC5\u8981\u7D20\u6750\u304C\u63C3\u3046\u3068\u52A0\u5DE5\u3057\u307E\u3059\u3002", tip: "\u30EC\u30B7\u30D4\u672A\u8A2D\u5B9A\u30FB\u7D20\u6750\u4E0D\u8DB3\u30FB\u51FA\u53E3\u306E\u8A70\u307E\u308A\u3092\u78BA\u8A8D\u3002\u5EFA\u8A2D\u6642\u306B\u56DE\u8EE2\u3055\u305B\u308B\u3068\u5165\u51FA\u529B\u65B9\u5411\u3082\u5909\u308F\u308A\u307E\u3059\u3002" },
  assembler: { use: "2\xD72\u306E\u7D44\u7ACB\u52A0\u5DE5\u6A5F\u306B\u5FC5\u8981\u7D20\u6750\u3092\u5C4A\u3051\u3001\u8A73\u7D30\u753B\u9762\u3067\u88FD\u9020\u30EC\u30B7\u30D4\u3092\u9078\u3073\u307E\u3059\u3002\u52A0\u5DE5\u5F8C\u306E\u4E2D\u9593\u7D20\u6750\u306F\u51FA\u53E3\u5074\u3078\u6D41\u308C\u307E\u3059\u3002", tip: "\u8907\u6570\u7D20\u6750\u306F\u540C\u3058\u5165\u529B\u30D9\u30EB\u30C8\u306B\u9806\u756A\u306B\u6D41\u3059\u3053\u3068\u3082\u3067\u304D\u307E\u3059\u3002\u5165\u529B\u3068\u51FA\u529B\u306E\u5411\u304D\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002" },
  infantry: { use: "\u6B69\u5175\u30FB\u8EFD\u5175\u5668\u30AB\u30FC\u30C9\u7528\u306E\u5DE5\u5834\u3067\u3059\u3002\u8A73\u7D30\u753B\u9762\u3067\u4F5C\u308A\u305F\u3044\u30AB\u30FC\u30C9\u3092\u9078\u3073\u3001\u5FC5\u8981\u7D20\u6750\u3092\u53F3\u5074\u306E\u5165\u529B\u9762\u3078\u642C\u9001\u3002\u88FD\u9020\u5F8C\u306F\u5DE6\u306E\u51FA\u53E3\u3078\u6D41\u3057\u307E\u3059\u3002", tip: "3\xD72\u30DE\u30B9\u306E\u8AAC\u660E\u52D5\u753B\u3067\u306F\u30012\u672C\u306E\u642C\u5165\u7D4C\u8DEF\u3092\u63CF\u3044\u3066\u3044\u307E\u3059\u3002\u5B9F\u969B\u306E\u30EC\u30B7\u30D4\u306B\u3088\u3063\u3066\u5FC5\u8981\u306A\u7D20\u6750\u306E\u7A2E\u985E\u30FB\u6570\u306F\u5909\u308F\u308A\u307E\u3059\u3002" },
  vehicle: { use: "\u8ECA\u4E21\u30FB\u91CD\u5DE5\u696D\u30E6\u30CB\u30C3\u30C8\u3092\u88FD\u9020\u3057\u307E\u3059\u30023\xD73\u30DE\u30B9\u306E\u5165\u529B\u9762\u3078\u7D20\u6750\u3092\u9001\u308A\u3001\u5B8C\u6210\u30AB\u30FC\u30C9\u3092\u51FA\u529B\u30D9\u30EB\u30C8\u3067\u642C\u51FA\u3057\u307E\u3059\u3002", tip: "\u8AAC\u660E\u52D5\u753B\u306F3\u672C\u306E\u5165\u529B\u30D9\u30EB\u30C8\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002\u9AD8\u7D1A\u30E6\u30CB\u30C3\u30C8\u306F\u5FC5\u8981\u306A\u4E2D\u9593\u7D20\u6750\u304C\u591A\u3044\u305F\u3081\u3001\u88FD\u9020\u524D\u306B\u30EC\u30B7\u30D4\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002" },
  special: { use: "\u96FB\u5B50\u7CFB\u30FB\u7279\u6B8A\u7CFB\u306E\u30E6\u30CB\u30C3\u30C8\u3084\u88DC\u52A9\u30AB\u30FC\u30C9\u3092\u88FD\u9020\u3057\u307E\u3059\u3002\u30AB\u30FC\u30C9\u3092\u9078\u629E\u3057\u3066\u5FC5\u8981\u7D20\u6750\u3092\u642C\u5165\u3057\u3001\u51FA\u53E3\u304B\u3089\u5B8C\u6210\u54C1\u3092\u6D41\u3057\u307E\u3059\u3002", tip: "\u88DC\u52A9\u30AB\u30FC\u30C9\u3068\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3067\u306F\u6226\u95D8\u3067\u306E\u7528\u9014\u304C\u7570\u306A\u308A\u307E\u3059\u3002\u30AB\u30FC\u30C9\u56F3\u9451\u3067\u52B9\u679C\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3059\u3002" },
  support: { use: "\u6226\u95D8\u88DC\u52A9\u30FB\u5DE5\u5834\u652F\u63F4\u30AB\u30FC\u30C9\u3092\u4F5C\u308A\u307E\u3059\u3002\u88FD\u9020\u3057\u305F\u3044\u30AB\u30FC\u30C9\u306E\u30EC\u30B7\u30D4\u3092\u9078\u3073\u3001\u7D20\u6750\u3092\u5165\u529B\u5074\u3078\u4F9B\u7D66\u3057\u307E\u3059\u3002", tip: "\u88DC\u52A9\u30AB\u30FC\u30C9\u306F\u6226\u95D8\u4E2D\u306B\u4F7F\u7528\u3059\u308B\u30AB\u30FC\u30C9\u3067\u3059\u3002\u5FC5\u8981\u7D20\u6750\u3068\u6226\u8853\u7684\u306A\u52B9\u679C\u306F\u30AB\u30FC\u30C9\u8A73\u7D30\u3067\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002" },
  warehouseSmall: { use: "\u53F3\u30FB\u4E0A\u30FB\u4E0B\u306E3\u65B9\u5411\u304B\u3089\u30AB\u30FC\u30C9\u3092\u53D7\u3051\u53D6\u308A\u3001\u9078\u629E\u3057\u305F\u51FA\u53E3\u3078\u9001\u308A\u51FA\u3057\u307E\u3059\u3002\u8A73\u7D30\u753B\u9762\u3067\u4FDD\u7BA1\u3068\u51FA\u8377\u65B9\u6CD5\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002", tip: "\u5C0F\u578B\u5009\u5EAB\u306E\u5BB9\u91CF\u306F12\u679A\u3067\u3059\u3002\u30AB\u30FC\u30C9\u304C\u51FA\u3066\u3053\u306A\u3044\u3068\u304D\u306F\u51FA\u8377\u8A2D\u5B9A\u3001\u51FA\u53E3\u3001\u5BB9\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002" },
  warehouseLarge: { use: "\u8907\u6570\u65B9\u5411\u304B\u3089\u30AB\u30FC\u30C9\u3092\u53D7\u3051\u53D6\u308A\u3001\u8A2D\u5B9A\u306B\u5F93\u3063\u3066\u51FA\u8377\u3057\u307E\u3059\u3002\u5927\u91CF\u751F\u7523\u3057\u305F\u30AB\u30FC\u30C9\u306E\u4E00\u6642\u4FDD\u7BA1\u306B\u5411\u304D\u307E\u3059\u3002", tip: "\u5927\u578B\u5009\u5EAB\u306E\u5BB9\u91CF\u306F48\u679A\u3067\u3059\u3002\u51FA\u8377\u65B9\u5F0F\u3092\u5207\u308A\u66FF\u3048\u308B\u3068\u304D\u306F\u30AF\u30FC\u30EB\u30C0\u30A6\u30F3\u306B\u6CE8\u610F\u3057\u3066\u304F\u3060\u3055\u3044\u3002" },
  moduleAttack: { use: "\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3092\u5165\u529B\u5074\u304B\u3089\u901A\u3059\u3068\u653B\u6483\u529B\u304C20%\u5F37\u5316\u3055\u308C\u3001\u51FA\u529B\u5074\u3078\u9032\u307F\u307E\u3059\u3002", tip: "\u540C\u7A2E\u306E\u653B\u6483\u5F37\u5316\u306F\u91CD\u8907\u3057\u307E\u305B\u3093\u3002\u30E6\u30CB\u30C3\u30C8\u4EE5\u5916\u306E\u30AB\u30FC\u30C9\u306F\u5F37\u5316\u305B\u305A\u306B\u901A\u904E\u3057\u307E\u3059\u3002" },
  moduleHP: { use: "\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3092\u901A\u904E\u3055\u305B\u308B\u3068\u6700\u5927HP\u304C20%\u5F37\u5316\u3055\u308C\u307E\u3059\u3002", tip: "\u540C\u7A2E\u306E\u8010\u4E45\u5F37\u5316\u306F\u91CD\u8907\u3057\u307E\u305B\u3093\u3002\u5BFE\u8C61\u5916\u306E\u30AB\u30FC\u30C9\u306F\u305D\u306E\u307E\u307E\u6D41\u308C\u307E\u3059\u3002" },
  moduleReload: { use: "\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3092\u901A\u904E\u3055\u305B\u308B\u3068\u30EA\u30ED\u30FC\u30C9\u901F\u5EA6\u304C20%\u4E0A\u6607\u3057\u307E\u3059\u3002", tip: "\u540C\u7A2E\u306E\u30EA\u30ED\u30FC\u30C9\u5F37\u5316\u306F\u91CD\u8907\u3057\u307E\u305B\u3093\u3002\u51FA\u529B\u5148\u304C\u585E\u304C\u3063\u3066\u3044\u306A\u3044\u304B\u3082\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002" }
};
var e = /* @__PURE__ */ __name((tag, cls = "", label = "") => {
  const x = document.createElement(tag);
  x.className = cls;
  x.textContent = label;
  return x;
}, "e");
function diagram(kind) {
  const group2 = FACILITY_GROUPS.find((g) => g.kinds.includes(kind));
  const box = e("div", "guide-diagram");
  const names3 = group2.id === "gather" ? ["\u8CC7\u6E90\u30BE\u30FC\u30F3", "\u63A1\u96C6", "\u56DB\u8FBA\u3078\u6392\u51FA"] : group2.id === "boost" ? ["\u30AB\u30FC\u30C9\u642C\u5165", "\u5F37\u5316", "\u30AB\u30FC\u30C9\u642C\u51FA"] : group2.id === "storage" ? ["\u30AB\u30FC\u30C9\u642C\u5165", "\u4FDD\u7BA1\u30FB\u4ED5\u5206\u3051", "\u30AB\u30FC\u30C9\u642C\u51FA"] : ["\u7D20\u6750\u642C\u5165", catalog[kind].name, "\u5B8C\u6210\u54C1\u642C\u51FA"];
  names3.forEach((label, i) => {
    if (i) box.append(e("span", "guide-arrow", "\u2192"));
    box.append(e("div", "guide-node" + (i === 1 ? " guide-node-active" : ""), label));
  });
  return box;
}
__name(diagram, "diagram");
function makeFacilityGuide(kind, { onBack = null, onCardOpen = openCardDetail } = {}) {
  const d = e("div", "guide-page");
  const g = FACILITY_GROUPS.find((group2) => group2.kinds.includes(kind));
  if (!g) return d;
  const head = e("div", "guide-heading");
  const back = e("button", "guide-back", "\u2190 \u65BD\u8A2D\u4E00\u89A7");
  back.onclick = () => onBack?.();
  if (onBack) head.append(back);
  head.append(e("h2", "", catalog[kind].name));
  d.append(head, e("p", "guide-muted", g.name + " \uFF0F " + descriptions2[kind]));
  d.append(makeFactoryGuideDemo(kind) || diagram(kind));
  d.append(e("h3", "", "\u57FA\u672C\u60C5\u5831"));
  d.append(e("p", "", `\u30B5\u30A4\u30BA\uFF1A${catalog[kind].size.join("\xD7")}\u30DE\u30B9\u3000\uFF0F\u3000\u5EFA\u8A2D\u8CC7\u6750\uFF1A${catalog[kind].cost}`));
  d.append(e("h3", "", "\u4F7F\u3044\u65B9"));
  d.append(e("p", "", guideDetails[kind]?.use || g.about));
  d.append(e("h3", "", "\u3064\u307E\u305A\u304D\u3084\u3059\u3044\u30DD\u30A4\u30F3\u30C8"));
  d.append(e("p", "guide-tip", guideDetails[kind]?.tip || "\u65BD\u8A2D\u306E\u5165\u51FA\u529B\u65B9\u5411\u3068\u30B3\u30F3\u30D9\u30A2\u63A5\u7D9A\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"));
  if (catalog[kind].resource) d.append(e("p", "", `\u63A1\u96C6\u3059\u308B\u30AB\u30FC\u30C9\uFF1A${catalog[kind].resource}`));
  if (catalog[kind].module) d.append(e("p", "", "\u30E6\u30CB\u30C3\u30C8\u4EE5\u5916\u306E\u30AB\u30FC\u30C9\u306F\u305D\u306E\u307E\u307E\u901A\u904E\u3057\u307E\u3059\u3002\u540C\u7A2E\u306E\u5F37\u5316\u306F\u91CD\u306D\u304C\u3051\u3067\u304D\u307E\u305B\u3093\u3002"));
  const produced = (recipes[kind] || []).map((r) => r.name);
  if (produced.length) {
    d.append(e("h3", "", "\u88FD\u9020\u3067\u304D\u308B\u4E3B\u306A\u30AB\u30FC\u30C9"));
    const list2 = e("div", "guide-products");
    produced.forEach((name) => list2.append(makeCard(name, { compact: true, onOpen: /* @__PURE__ */ __name(() => onCardOpen(name), "onOpen") })));
    d.append(list2);
  }
  return d;
}
__name(makeFacilityGuide, "makeFacilityGuide");
function makeFacilityIndex({ onSelect, selectedGroup = null } = {}) {
  const d = e("div", "guide-index");
  const groupButtons = e("div", "guide-groups");
  const content = e("div", "guide-group-content");
  d.append(groupButtons, content);
  let chosen2 = selectedGroup || FACILITY_GROUPS[0].id;
  function draw2() {
    groupButtons.replaceChildren();
    content.replaceChildren();
    FACILITY_GROUPS.forEach((g) => {
      const b = e("button", "guide-category" + (chosen2 === g.id ? " active" : ""), g.name);
      b.onclick = () => {
        chosen2 = g.id;
        draw2();
      };
      groupButtons.append(b);
    });
    const group2 = FACILITY_GROUPS.find((g) => g.id === chosen2);
    content.append(e("h3", "", group2.name), e("p", "guide-muted", group2.about), makeFactoryGuideDemo(group2.kinds[0]) || diagram(group2.kinds[0]));
    const cards2 = e("div", "guide-facilities");
    group2.kinds.forEach((kind) => {
      const b = e("button", "guide-facility");
      b.append(e("strong", "", catalog[kind].name), e("small", "", `\u5EFA\u8A2D\u8CC7\u6750 ${catalog[kind].cost} \u30FB ${catalog[kind].size.join("\xD7")}\u30DE\u30B9`));
      b.onclick = () => onSelect?.(kind);
      cards2.append(b);
    });
    content.append(cards2);
  }
  __name(draw2, "draw");
  draw2();
  return d;
}
__name(makeFacilityIndex, "makeFacilityIndex");
function openFacilityHelp(kind) {
  if (!catalog[kind]) return;
  let root = document.getElementById("facilityGuideOverlay");
  if (!root) {
    root = e("div", "facility-guide-overlay");
    root.id = "facilityGuideOverlay";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    document.getElementById("gameViewport").append(root);
  }
  root.replaceChildren();
  const shell = e("div", "facility-guide-shell");
  const close2 = e("button", "guide-close", "\xD7 \u9589\u3058\u308B");
  close2.onclick = () => root.hidden = true;
  shell.append(close2, makeFacilityGuide(kind));
  root.append(shell);
  root.hidden = false;
  root.onclick = (ev) => {
    if (ev.target === root) root.hidden = true;
  };
}
__name(openFacilityHelp, "openFacilityHelp");

// src/menu.js
var ITEMS = { battle: ["\u6226\u3046", "\u2694"], factory: ["\u6052\u5E38\u5DE5\u5834", "\u25A6"], library: ["\u30C7\u30FC\u30BF\u30D9\u30FC\u30B9", "\u25A4"], missions: ["\u30DF\u30C3\u30B7\u30E7\u30F3", "\u25A3"] };
var mk = /* @__PURE__ */ __name((tag, cls = "", label = "") => {
  const e2 = document.createElement(tag);
  if (cls) e2.className = cls;
  e2.textContent = label;
  return e2;
}, "mk");
var button2 = /* @__PURE__ */ __name((label, cls, fn) => {
  const e2 = mk("button", cls, label);
  e2.type = "button";
  e2.onclick = fn;
  return e2;
}, "button");
var CARD_ORDER = { unit: 0, support: 1, recon: 1, material: 2 };
var cardNames = /* @__PURE__ */ __name(() => [.../* @__PURE__ */ new Set([...Object.values(catalog).filter((c) => c.resource).map((c) => c.resource), ...Object.values(recipes).flat().map((r) => r.name), ...Object.values(recipes).flat().flatMap((r) => Object.keys(r.input || {}))])].sort((a8, b) => (CARD_ORDER[cardKind(a8)] ?? 3) - (CARD_ORDER[cardKind(b)] ?? 3) || a8.localeCompare(b, "ja")), "cardNames");
function mountMainMenu({ openBattle, openOnline, openTutorial }) {
  const root = document.getElementById("mainMenu");
  let section = null, step2 = null, settings = false, friend = false, libraryTab = "cards", facilityKind = null, search = "", filter = "all", trainingTab = "basic";
  const scene = mk("div", "menu-scene");
  scene.setAttribute("aria-hidden", "true");
  scene.innerHTML = '<div class="menu-scene-glow"></div><div class="menu-factory-view"><div class="menu-machine m1"><i>\u25A6</i><small>SMELTER</small></div><div class="menu-track t1"></div><div class="menu-machine m2"><i>\u2699</i><small>ASSEMBLY</small></div><div class="menu-track t2"></div><div class="menu-machine m3"><i>\u25A3</i><small>WAREHOUSE</small></div><div class="menu-track t3"></div><div class="menu-machine m4"><i>\u25C7</i><small>LOGISTICS</small></div><span class="scene-caption">INDUSTRIAL FACTORY \xB7 PROTOTYPE</span></div>';
  const shell = mk("div", "menu-shell menu-shell-v3");
  root.replaceChildren(scene, shell);
  const header = mk("header", "menu-header");
  header.innerHTML = '<div class="menu-logo"><span class="menu-logo-symbol">\u25A5</span><div><strong>FACTORY <em>CARD GAME</em></strong><small>INDUSTRIAL COMMAND</small></div></div><div class="menu-header-right"><span class="menu-dev-label">DEVELOPMENT BUILD</span><button type="button" id="menuSettings" class="menu-icon-btn" aria-label="\u8A2D\u5B9A">\u2699</button></div>';
  const body = mk("main", "menu-main menu-main-v3"), nav = mk("nav", "menu-nav"), panel2 = mk("section", "menu-center"), right = mk("aside", "menu-right");
  body.append(nav, panel2, right);
  shell.append(header, body, mk("footer", "menu-footer", "EARLY ACCESS PROTOTYPE   \u2022   PC / MOBILE LANDSCAPE"));
  const close2 = /* @__PURE__ */ __name(() => {
    root.hidden = true;
  }, "close");
  const open = /* @__PURE__ */ __name(() => {
    section = null;
    step2 = null;
    settings = false;
    facilityKind = null;
    root.hidden = false;
    render2();
  }, "open");
  const openChapters = /* @__PURE__ */ __name(() => {
    open();
    section = "battle";
    step2 = "tutorial";
    render2();
  }, "openChapters");
  const home = /* @__PURE__ */ __name(() => {
    section = null;
    step2 = null;
    facilityKind = null;
    settings = false;
    render2();
  }, "home");
  const choose = /* @__PURE__ */ __name((key4) => {
    section = key4;
    step2 = null;
    facilityKind = null;
    settings = false;
    render2();
  }, "choose");
  function back() {
    if (settings) {
      home();
      return;
    }
    if (section === "library" && facilityKind) {
      facilityKind = null;
      render2();
      return;
    }
    if (step2 === "tutorial") {
      step2 = "offline";
      render2();
      return;
    }
    if (step2) {
      step2 = null;
      render2();
      return;
    }
    home();
  }
  __name(back, "back");
  function side() {
    right.replaceChildren();
    const f = button2("\u2659", "menu-friend-tab", () => {
      friend = !friend;
      side();
    });
    f.title = "\u30D5\u30EC\u30F3\u30C9";
    right.append(f);
    if (friend) {
      const box = mk("div", "menu-friend-pane");
      box.append(mk("h2", "", "\u30D5\u30EC\u30F3\u30C9"), mk("p", "", "\u30D5\u30EC\u30F3\u30C9\u6A5F\u80FD\u306F\u4ECA\u5F8C\u5B9F\u88C5\u4E88\u5B9A\u3067\u3059\u3002"), mk("div", "menu-coming", "COMING LATER"));
      right.append(box);
    }
  }
  __name(side, "side");
  function action(label, description, fn, { disabled = false } = {}) {
    const b = button2("", "menu-mode-action" + (disabled ? " unavailable" : ""), fn);
    b.append(mk("strong", "", label), mk("small", "", description));
    if (disabled) b.append(mk("span", "menu-coming", "COMING LATER"));
    return b;
  }
  __name(action, "action");
  function cardLibrary(target3) {
    const controls = mk("div", "library-controls");
    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = "\u30AB\u30FC\u30C9\u540D\u3067\u691C\u7D22";
    input.value = search;
    const select = document.createElement("select");
    [["all", "\u3059\u3079\u3066"], ["unit", "\u30E6\u30CB\u30C3\u30C8"], ["support", "\u88DC\u52A9"], ["material", "\u7D20\u6750"]].forEach(([id, name]) => {
      const opt = mk("option", "", name);
      opt.value = id;
      select.append(opt);
    });
    select.value = filter;
    controls.append(input, select);
    target3.append(controls);
    const grid = mk("div", "library-card-grid");
    target3.append(grid);
    const refresh = /* @__PURE__ */ __name(() => {
      grid.replaceChildren();
      let list2 = cardNames().filter((name) => name.includes(search) && (filter === "all" || cardKind(name) === filter || filter === "support" && cardKind(name) === "recon"));
      for (const name of list2) grid.append(makeCard(name, { compact: true, onOpen: /* @__PURE__ */ __name(() => openDatabaseCardDetail(name, refresh), "onOpen") }));
      if (!list2.length) grid.append(mk("p", "guide-muted", "\u8A72\u5F53\u30AB\u30FC\u30C9\u304C\u3042\u308A\u307E\u305B\u3093\u3002"));
    }, "refresh");
    input.oninput = () => {
      search = input.value;
      refresh();
    };
    select.onchange = () => {
      filter = select.value;
      refresh();
    };
    refresh();
  }
  __name(cardLibrary, "cardLibrary");
  function render2() {
    body.classList.toggle("menu-home-mode", !section && !settings);
    body.classList.toggle("menu-guide-focus", section === "library" && libraryTab === "facilities" && !!facilityKind);
    body.classList.toggle("menu-sub-mode", !!section || settings);
    nav.replaceChildren();
    panel2.replaceChildren();
    side();
    if (!section && !settings) {
      Object.entries(ITEMS).forEach(([id, [name, icon]]) => {
        const b = button2("", "menu-nav-btn menu-home-button", () => choose(id));
        b.innerHTML = `<span class="menu-nav-icon">${icon}</span><span>${name}</span><span class="menu-chevron">\u203A</span>`;
        nav.append(b);
      });
      return;
    }
    nav.append(button2("\u2190 \u623B\u308B", "menu-back-button", back));
    if (settings) {
      panel2.append(mk("div", "menu-eyebrow", "SETTINGS"), mk("h1", "", "\u8A2D\u5B9A"), mk("p", "menu-intro", "\u8A2D\u5B9A\u9805\u76EE\u306F\u4ECA\u5F8C\u8FFD\u52A0\u4E88\u5B9A\u3067\u3059\u3002"));
      return;
    }
    const title = ITEMS[section][0];
    panel2.append(mk("div", "menu-eyebrow", section === "library" ? "REFERENCE DATABASE" : "SELECT AN OPTION"), mk("h1", "", title));
    const content = mk("div", "menu-new-content");
    panel2.append(content);
    if (section === "factory" || section === "missions") {
      content.append(mk("h2", "menu-big-coming", "COMING LATER"));
      return;
    }
    if (section === "battle") {
      if (!step2) {
        content.append(action("\u30AA\u30F3\u30E9\u30A4\u30F3", "\u4ED6\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u3068\u5BFE\u6226", () => {
          step2 = "online";
          render2();
        }), action("\u30AA\u30D5\u30E9\u30A4\u30F3", "CPU\u5BFE\u6226\u30FB\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB", () => {
          step2 = "offline";
          render2();
        }));
        return;
      }
      if (step2 === "tutorial") {
        content.classList.add("tutorial-chapter-list");
        const tabs = mk("div", "training-tabs");
        for (const [id, label] of [["basic", "\u57FA\u790E\u6F14\u7FD2"], ["advanced", "\u5FDC\u7528\u6F14\u7FD2"]]) tabs.append(button2(label, "library-tab" + (trainingTab === id ? " active" : ""), () => {
          trainingTab = id;
          render2();
        }));
        content.append(tabs);
        if (trainingTab === "advanced") {
          content.append(mk("p", "menu-intro", `\u5FDC\u7528\u6F14\u7FD2 ${ADVANCED_COURSES.filter((c) => advancedCompleted(c.id)).length}/${ADVANCED_COURSES.length} \u30AF\u30EA\u30A2`));
          for (const c of ADVANCED_COURSES) content.append(action(`${c.id} ${c.title}${advancedCompleted(c.id) ? " \u2713" : ""}`, `${c.group} \xB7 ${c.description}`, () => openTutorial?.(c.id)));
          return;
        }
        const progress = readProgress();
        content.append(mk("p", "menu-intro", `\u57FA\u790E\u6F14\u7FD2 ${progress.completedChapters.length}/8\u7AE0 \u30AF\u30EA\u30A2`), action("\u901A\u3057\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB", "\u7B2C1\u7AE0\u304B\u3089\u6700\u5F8C\u307E\u3067", () => openTutorial?.(0)));
        for (const c of CHAPTERS) content.append(action(`\u7B2C${c.chapter}\u7AE0 ${c.title}${progress.completedChapters.includes(c.chapter) ? " \u2713" : ""}`, c.description, () => openTutorial?.(c.chapter)));
        return;
      }
      if (step2 === "online") {
        content.append(action("\u30D5\u30EC\u30F3\u30C9\u5BFE\u6226", "\u30EB\u30FC\u30E0\u756A\u53F7\u3067\u53CB\u9054\u3068\u63A5\u7D9A", () => openOnline?.()), action("\u30E9\u30F3\u30C0\u30E0\u30DE\u30C3\u30C1", "\u4ECA\u5F8C\u5B9F\u88C5\u4E88\u5B9A", () => {
        }, { disabled: true }));
        return;
      }
      content.append(action("CPU\u5BFE\u6226", "\u65B0\u3057\u3044CPU\u5BFE\u6226\u3092\u958B\u59CB\u3059\u308B", () => openBattle?.()), action("\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB", "\u57FA\u790E\u6F14\u7FD2\u30FB\u5FDC\u7528\u6F14\u7FD2", () => {
        step2 = "tutorial";
        render2();
      }));
      return;
    }
    if (section === "library") {
      const tabs = mk("div", "library-tabs");
      tabs.append(button2("\u30AB\u30FC\u30C9\u4E00\u89A7", "library-tab" + (libraryTab === "cards" ? " active" : ""), () => {
        libraryTab = "cards";
        facilityKind = null;
        render2();
      }), button2("\u65BD\u8A2D\u4E00\u89A7", "library-tab" + (libraryTab === "facilities" ? " active" : ""), () => {
        libraryTab = "facilities";
        facilityKind = null;
        render2();
      }));
      content.append(tabs);
      const area2 = mk("div", "library-body");
      content.append(area2);
      if (libraryTab === "cards") {
        cardLibrary(area2);
        return;
      }
      if (facilityKind) {
        const kind = facilityKind;
        area2.append(makeFacilityGuide(kind, { onBack: /* @__PURE__ */ __name(() => {
          facilityKind = null;
          render2();
        }, "onBack"), onCardOpen: /* @__PURE__ */ __name((name) => openDatabaseCardDetail(name, render2), "onCardOpen") }));
        return;
      }
      area2.append(makeFacilityIndex({ onSelect: /* @__PURE__ */ __name((kind) => {
        facilityKind = kind;
        render2();
      }, "onSelect") }));
      return;
    }
  }
  __name(render2, "render");
  header.querySelector("#menuSettings").onclick = () => {
    settings = true;
    section = null;
    render2();
  };
  root.hidden = false;
  render2();
  return { open, close: close2, openChapters };
}
__name(mountMainMenu, "mountMainMenu");

// src/online-adapter.js
import { ONLINE_SERVER } from "./network-config.js";

// src/online-support-planner.js
function planOnlineSupportTarget(hand5, slot2, target3 = null) {
  if (!Number.isInteger(slot2) || slot2 < 0 || slot2 >= hand5.length) return null;
  const item = hand5[slot2];
  if (!item) return null;
  const name = itemName(item);
  const targetType = supportTargetType(name);
  if (!targetType) return null;
  if (target3 == null) return { ok: false, needsTarget: true, targetType, message: `${name}\uFF1A\u5BFE\u8C61\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044` };
  if (name === "\u518D\u914D\u7F6E\u547D\u4EE4" && target3.destination == null) return { ok: false, needsDestination: true, message: "\u79FB\u52D5\u5148\u306E\u5473\u65B9\u7A7A\u304D\u30DE\u30B9\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044" };
  return null;
}
__name(planOnlineSupportTarget, "planOnlineSupportTarget");

// src/online-room-client.js
var RECONNECTION_TOKEN_KEY = "fcgReconnectionV37";
var CONNECTION_RETRY = Object.freeze({ attempts: 13, delayMs: 5e3 });
var serverPhases = /* @__PURE__ */ new Set(["waiting", "lobby", "starting", "playing", "finished"]);
var allowedCommands = /* @__PURE__ */ new Set([
  "BUILD_FACILITY",
  "PLACE_BELT",
  "REMOVE_AT",
  "SELECT_RECIPE",
  "SET_WAREHOUSE",
  "SET_SHIPPING_GROUPS",
  "DEPLOY_UNIT",
  "SELF_DESTRUCT",
  "PLAY_CARD"
]);
var transientError = /* @__PURE__ */ __name((error) => /XMLHttpRequestProgressEvent|fetch|network|timeout|Failed to|ECONN|503|502|504|unavailable|socket/i.test(String(error?.message || error)), "transientError");
var reject = /* @__PURE__ */ __name((error) => ({ ok: false, error, message: error }), "reject");
function createOnlineRoomClient({
  factory: factory2,
  battle: battle3,
  endpoint,
  loadSdk,
  storage = /* @__PURE__ */ __name(() => sessionStorage, "storage"),
  delay = /* @__PURE__ */ __name((ms) => new Promise((resolve) => setTimeout(resolve, ms)), "delay"),
  onState = /* @__PURE__ */ __name(() => {
  }, "onState"),
  onStatus = /* @__PURE__ */ __name(() => {
  }, "onStatus"),
  onView = /* @__PURE__ */ __name(() => {
  }, "onView"),
  onExit = /* @__PURE__ */ __name(() => {
  }, "onExit")
}) {
  let phase = "closed", generation = 0, room = null;
  let team = null, roomId = null, latestView = null, revision = -1, queue = 0;
  let statusText = "\u672A\u63A5\u7D9A";
  function stored() {
    try {
      const value = JSON.parse(storage().getItem(RECONNECTION_TOKEN_KEY) || "null");
      return typeof value?.token === "string" && typeof value?.endpoint === "string" ? value : null;
    } catch {
      return null;
    }
  }
  __name(stored, "stored");
  function remember(joined, address) {
    if (!joined.reconnectionToken) return;
    try {
      storage().setItem(RECONNECTION_TOKEN_KEY, JSON.stringify({
        endpoint: address,
        token: joined.reconnectionToken,
        roomId: joined.roomId
      }));
    } catch {
    }
  }
  __name(remember, "remember");
  function forget(token) {
    try {
      if (token === void 0 || stored()?.token === token) storage().removeItem(RECONNECTION_TOKEN_KEY);
    } catch {
    }
  }
  __name(forget, "forget");
  function snapshot() {
    const busy = phase === "connecting" || phase === "reconnecting";
    const waitingForReconnect = phase === "waiting" && (latestView?.reservedPlayers || 0) > (latestView?.players || 0);
    return {
      phase,
      team,
      roomId,
      view: latestView,
      connected: Boolean(room),
      busy,
      waitingForReconnect,
      canCommand: phase === "playing" && Boolean(room),
      canReady: Boolean(room) && (phase === "lobby" || phase === "waiting") && !waitingForReconnect,
      canReconnect: ["entry", "disconnected"].includes(phase) && !!stored()?.token,
      status: statusText
    };
  }
  __name(snapshot, "snapshot");
  function emit() {
    onState(snapshot());
  }
  __name(emit, "emit");
  function status2(message) {
    statusText = message;
    emit();
    onStatus(message);
  }
  __name(status2, "status");
  function transition(next, message) {
    phase = next;
    if (message !== void 0) status2(message);
    else emit();
  }
  __name(transition, "transition");
  const current2 = /* @__PURE__ */ __name((id) => generation === id, "current");
  const owns2 = /* @__PURE__ */ __name((id, joined) => current2(id) && room === joined, "owns");
  async function release(joined) {
    try {
      await joined.leave();
    } catch {
    }
  }
  __name(release, "release");
  function open() {
    if (phase !== "closed") return;
    ++generation;
    transition("entry", stored()?.token ? "\u5FA9\u5E30\u60C5\u5831\u304C\u3042\u308A\u307E\u3059\u300290\u79D2\u4EE5\u5185\u306B\u300C\u518D\u63A5\u7D9A\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044" : "\u672A\u63A5\u7D9A");
  }
  __name(open, "open");
  function refreshAvailability() {
    if (!["entry", "disconnected"].includes(phase)) return;
    const saved = stored();
    if (saved) status2("\u5FA9\u5E30\u53EF\u80FD\u306A\u30EB\u30FC\u30E0: " + saved.roomId + " / 90\u79D2\u4EE5\u5185\u306B\u518D\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044");
    else emit();
  }
  __name(refreshAvailability, "refreshAvailability");
  function exit({ forgetToken = false } = {}) {
    const oldRoom = room;
    ++generation;
    room = null;
    team = roomId = latestView = null;
    revision = -1;
    queue = 0;
    if (forgetToken) forget();
    transition("closed", oldRoom ? "\u30EB\u30FC\u30E0\u3092\u9000\u51FA\u3057\u307E\u3057\u305F" : "\u672A\u63A5\u7D9A");
    onExit();
    if (oldRoom) void release(oldRoom);
  }
  __name(exit, "exit");
  function bindRoom(joined, address, id) {
    room = joined;
    roomId = joined.roomId;
    team = null;
    latestView = null;
    revision = -1;
    queue = 0;
    remember(joined, address);
    const listen = /* @__PURE__ */ __name((name, callback) => joined.onMessage(name, (message) => {
      if (owns2(id, joined)) callback(message);
    }), "listen");
    listen("assigned", (message) => {
      team = message.team;
      remember(joined, address);
      status2("\u30D7\u30EC\u30A4\u30E4\u30FC " + (team + 1) + (message.reconnected ? " \u3068\u3057\u3066\u5FA9\u5E30\u3057\u307E\u3057\u305F" : " \u3068\u3057\u3066\u53C2\u52A0\u3057\u307E\u3057\u305F"));
    });
    listen("view", (view) => {
      if (!serverPhases.has(view.phase) || view.revision < revision) return;
      const previous = latestView;
      const newMatch = !previous || view.factory.zoneSeed !== previous.factory.zoneSeed || view.factory.tick < previous.factory.tick || previous.phase === "finished" && ["waiting", "lobby"].includes(view.phase);
      applyOnlineMatchView(factory2, battle3, view);
      revision = view.revision;
      team = view.team;
      latestView = view;
      remember(joined, address);
      const reason = view.phase === "playing" ? "\u5BFE\u6226\u9032\u884C\u4E2D" : view.phase === "finished" ? "\u8A66\u5408\u7D42\u4E86" : "\u63A5\u7D9A\u5F85\u3061\u30FB\u4E00\u6642\u505C\u6B62\u4E2D";
      transition(view.phase, "\u30EB\u30FC\u30E0 " + joined.roomId + " / " + view.players + "/2 / " + reason + " / \u9663\u55B6 " + (team + 1));
      if (owns2(id, joined)) onView(view, { newMatch });
    });
    listen("command_result", (message) => {
      if (!message.ok) status2("\u64CD\u4F5C\u304C\u62D2\u5426\u3055\u308C\u307E\u3057\u305F: " + (message.error || message.message || "\u4E0D\u660E\u306A\u30A8\u30E9\u30FC"));
      else if (message.needsTarget || message.needsDestination) status2(message.message || "\u5BFE\u8C61\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u30AB\u30FC\u30C9\u306F\u6D88\u8CBB\u3055\u308C\u3066\u3044\u307E\u305B\u3093");
    });
    for (const name of ["ready_result", "return_result"]) {
      listen(name, (message) => {
        if (!message.ok) status2(message.error || "\u64CD\u4F5C\u306B\u5931\u6557\u3057\u307E\u3057\u305F");
      });
    }
    listen("server_error", (message) => status2("\u30B5\u30FC\u30D0\u30FC\u30A8\u30E9\u30FC: " + message.message));
    joined.onLeave(() => {
      if (!owns2(id, joined)) return;
      room = null;
      transition("disconnected", "\u901A\u4FE1\u304C\u5207\u65AD\u3055\u308C\u307E\u3057\u305F\u300290\u79D2\u4EE5\u5185\u306B\u300C\u518D\u63A5\u7D9A\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044");
    });
    transition("syncing", "\u63A5\u7D9A\u3057\u307E\u3057\u305F\u3002\u8A66\u5408\u306E\u72B6\u614B\u3092\u53D6\u5F97\u3057\u3066\u3044\u307E\u3059");
    if (owns2(id, joined)) joined.send("request_view");
  }
  __name(bindRoom, "bindRoom");
  async function connect(create, roomCode = "") {
    if (!["entry", "disconnected"].includes(phase)) return;
    const code = String(roomCode).trim();
    if (!create && !/^\d{8}$/.test(code)) {
      status2("\u63A5\u7D9A\u5931\u6557: \u30EB\u30FC\u30E0ID\u306F8\u6841\u306E\u6570\u5B57\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044");
      return;
    }
    const fallback = phase;
    const id = ++generation;
    transition("connecting", "\u901A\u4FE1\u30D7\u30ED\u30B0\u30E9\u30E0\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026");
    try {
      const sdk = await loadSdk();
      if (!current2(id)) return;
      const client = new sdk.Client(endpoint);
      let joined;
      for (let attempt = 0; attempt < CONNECTION_RETRY.attempts; attempt++) {
        try {
          joined = create ? await client.create("factory_duel") : await client.joinById(code);
          break;
        } catch (error) {
          if (!current2(id)) return;
          if (!transientError(error) || attempt === CONNECTION_RETRY.attempts - 1) throw error;
          status2(`\u30B5\u30FC\u30D0\u30FC\u8D77\u52D5\u30FB\u63A5\u7D9A\u5F85\u6A5F\u4E2D\u2026\uFF08${attempt + 1}/${CONNECTION_RETRY.attempts}\uFF09 \u6700\u5927\u7D0490\u79D2\u304B\u304B\u308B\u5834\u5408\u304C\u3042\u308A\u307E\u3059`);
          await delay(CONNECTION_RETRY.delayMs);
          if (!current2(id)) return;
        }
      }
      if (!joined) throw Error("\u63A5\u7D9A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F");
      if (!current2(id)) {
        void release(joined);
        return;
      }
      forget();
      bindRoom(joined, endpoint, id);
    } catch (error) {
      if (!current2(id)) return;
      const old = room;
      room = null;
      if (old) {
        ++generation;
        forget(old.reconnectionToken);
        team = roomId = latestView = null;
        revision = -1;
        void release(old);
      }
      const raw = error?.message || String(error);
      transition(fallback, "\u63A5\u7D9A\u5931\u6557: " + (raw === "[object XMLHttpRequestProgressEvent]" ? "\u30B5\u30FC\u30D0\u30FC\u3078\u5230\u9054\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u30B5\u30FC\u30D0\u30FCURL\u3068\u8D77\u52D5\u72B6\u614B\u3001HTTPS/WSS\u306E\u8A2D\u5B9A\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044" : raw));
    }
  }
  __name(connect, "connect");
  async function reconnect() {
    if (!["entry", "disconnected"].includes(phase)) return;
    const saved = stored();
    if (!saved) {
      status2("\u518D\u63A5\u7D9A\u60C5\u5831\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u30EB\u30FC\u30E0\u3092\u4F5C\u6210\u307E\u305F\u306F\u53C2\u52A0\u3057\u3066\u304F\u3060\u3055\u3044");
      return;
    }
    const fallback = phase;
    const id = ++generation;
    transition("reconnecting", "\u5143\u306E\u30EB\u30FC\u30E0\u306B\u518D\u63A5\u7D9A\u3057\u3066\u3044\u307E\u3059\u2026");
    try {
      const sdk = await loadSdk();
      if (!current2(id)) return;
      const restored = await new sdk.Client(saved.endpoint).reconnect(saved.token);
      if (!current2(id)) {
        forget(saved.token);
        void release(restored);
        return;
      }
      bindRoom(restored, saved.endpoint, id);
    } catch (error) {
      if (!current2(id)) return;
      const old = room;
      room = null;
      if (old) {
        ++generation;
        forget(old.reconnectionToken);
        team = roomId = latestView = null;
        revision = -1;
        void release(old);
      }
      if (!transientError(error)) forget(saved.token);
      transition(fallback, "\u518D\u63A5\u7D9A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\uFF0890\u79D2\u8D85\u904E\u3001\u9000\u51FA\u3001\u30B5\u30FC\u30D0\u30FC\u518D\u8D77\u52D5\u306A\u3069\uFF09\u3002" + (error?.message || String(error)));
    }
  }
  __name(reconnect, "reconnect");
  function send(name, payload) {
    try {
      room.send(name, payload);
      return true;
    } catch (error) {
      status2("\u901A\u4FE1\u30A8\u30E9\u30FC: " + (error?.message || error));
      return false;
    }
  }
  __name(send, "send");
  function close2() {
    if (phase === "closed") return;
    if (phase === "finished") {
      returnToLobby();
      return;
    }
    if (phase === "waiting" && snapshot().waitingForReconnect) {
      status2("\u518D\u63A5\u7D9A\u5F85\u3061\u3067\u3059\u3002\u9000\u51FA\u3059\u308B\u5834\u5408\u306F\u300C\u30EB\u30FC\u30E0\u3092\u9000\u51FA\u300D\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
      return;
    }
    if (phase === "playing" || phase === "starting") {
      status2("\u8A66\u5408\u4E2D\u306F\u30E1\u30CB\u30E5\u30FC\u3078\u623B\u308C\u307E\u305B\u3093\u3002");
      return;
    }
    exit({ forgetToken: Boolean(room) });
  }
  __name(close2, "close");
  function leave() {
    if (phase === "closed") return;
    if (phase === "playing" || phase === "starting" || phase === "finished") return close2();
    exit({ forgetToken: Boolean(room) });
  }
  __name(leave, "leave");
  function ready() {
    if (!snapshot().canReady) return;
    send("ready", { ready: !(latestView?.readyTeams || []).includes(team) });
  }
  __name(ready, "ready");
  function returnToLobby() {
    if (room && phase === "finished" && !(latestView?.returnedTeams || []).includes(team)) send("return_to_lobby");
  }
  __name(returnToLobby, "returnToLobby");
  function command(type, payload) {
    if (!room) return reject("\u30B5\u30FC\u30D0\u30FC\u672A\u63A5\u7D9A");
    if (phase !== "playing") return reject("\u8A66\u5408\u306E\u9032\u884C\u3092\u5F85\u3063\u3066\u304F\u3060\u3055\u3044");
    if (!allowedCommands.has(type)) return reject("\u3053\u306E\u64CD\u4F5C\u306F\u30AA\u30F3\u30E9\u30A4\u30F3\u672A\u5BFE\u5FDC\u3067\u3059");
    if (type === "PLAY_CARD") {
      const prompt = planOnlineSupportTarget(factory2.hand, payload?.slot, payload?.target ?? null);
      if (prompt) return prompt;
    }
    if (!send("command", { type, payload, requestId: String(++queue) })) return reject("\u30B5\u30FC\u30D0\u30FC\u3078\u64CD\u4F5C\u3092\u9001\u4FE1\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F");
    return { ok: true, message: "\u30B5\u30FC\u30D0\u30FC\u3078\u64CD\u4F5C\u3092\u9001\u4FE1\u3057\u307E\u3057\u305F" };
  }
  __name(command, "command");
  return {
    snapshot,
    open,
    close: close2,
    leave,
    connect,
    reconnect,
    ready,
    returnToLobby,
    command,
    status: status2,
    refreshAvailability,
    get phase() {
      return phase;
    },
    get team() {
      return team;
    },
    get connected() {
      return Boolean(room);
    },
    get canCommand() {
      return phase === "playing" && Boolean(room);
    }
  };
}
__name(createOnlineRoomClient, "createOnlineRoomClient");

// src/online-adapter.js
function createOnlineAdapter({
  state: state2,
  battle: battle3,
  onView,
  onStatus,
  onExit,
  onState = /* @__PURE__ */ __name(() => {
  }, "onState"),
  createClient = createOnlineRoomClient,
  doc = document,
  viewport = gameViewportElement(),
  events = globalThis.window,
  loadSdk = /* @__PURE__ */ __name(() => import("https://esm.sh/colyseus.js@0.16"), "loadSdk")
}) {
  const el = doc.createElement("div");
  el.className = "online-connect-overlay";
  el.hidden = true;
  el.innerHTML = `<section class="online-connect-dialog" role="dialog" aria-label="\u30D5\u30EC\u30F3\u30C9\u5BFE\u6226">
 <div class="online-lobby-header"><h2>\u2694 \u30D5\u30EC\u30F3\u30C9\u5BFE\u6226</h2><button id="onlineClose" type="button">\u2190 \u623B\u308B</button></div>
 <div id="onlineEntry" class="online-lobby-entry"><p>\u53CB\u9054\u30682\u4EBA\u3067\u5BFE\u6226\u3002\u30EB\u30FC\u30E0\u3092\u4F5C\u6210\u3059\u308B\u304B\u30018\u6841\u306E\u756A\u53F7\u3067\u53C2\u52A0\u3057\u3066\u304F\u3060\u3055\u3044\u3002</p>

 <div class="online-entry-actions"><button id="onlineCreate" type="button">\uFF0B \u30EB\u30FC\u30E0\u3092\u4F5C\u308B</button><button id="onlineGoJoin" type="button">\u2192 \u30EB\u30FC\u30E0\u306B\u5165\u308B</button></div>
 <div id="onlineJoinBox" hidden><label>8\u6841\u306E\u30EB\u30FC\u30E0ID<input id="onlineRoomId" type="text" inputmode="numeric" pattern="[0-9]{8}" maxlength="8" placeholder="12345678" autocomplete="off"></label><button id="onlineJoin" type="button">\u3053\u306E\u90E8\u5C4B\u306B\u53C2\u52A0</button></div>
 <button id="onlineReconnect" type="button">\u21BB \u5143\u306E\u5BFE\u6226\u3078\u518D\u63A5\u7D9A</button></div>
 <div id="onlineLobby" class="online-lobby-room" hidden>
 <div class="online-room-number"><small>ROOM ID</small><strong id="onlineRoomDisplay">--------</strong><button id="onlineCopy" type="button">\u756A\u53F7\u3092\u30B3\u30D4\u30FC</button></div>
 <div class="online-player-grid"><div id="onlinePlayer0" class="online-player">P1 <span>\u53C2\u52A0\u5F85\u3061</span></div><div id="onlinePlayer1" class="online-player">P2 <span>\u53C2\u52A0\u5F85\u3061</span></div></div>
 <button id="onlineReady" type="button">\u2713 \u6E96\u5099OK</button><p id="onlineWaitHint">\u76F8\u624B\u306E\u53C2\u52A0\u3092\u5F85\u3063\u3066\u3044\u307E\u3059</p>
 <button id="onlineLeave" type="button">\u30EB\u30FC\u30E0\u3092\u9000\u51FA</button></div>
 <div id="onlineStarting" class="online-starting" hidden><small>MATCH STARTING</small><strong>P1 <em>VS</em> P2</strong><span>DEPLOYMENT PHASE \xB7 300\u79D2</span></div>
 <div id="onlineResult" class="online-result" hidden><small>MATCH FINISHED</small><strong id="onlineOutcome">VICTORY</strong><p id="onlineResultReason"></p><p id="onlineResultStats"></p><button id="onlineReturnLobby" type="button">\u5BFE\u6226\u30ED\u30D3\u30FC\u3078\u623B\u308B</button><p id="onlineReturnHint"></p></div>
 <p id="onlineStatus" role="status">\u672A\u63A5\u7D9A</p></section>`;
  viewport.append(el);
  const $ = /* @__PURE__ */ __name((id) => el.querySelector("#" + id), "$");
  let sdkCache;
  function render2(snapshot) {
    const { phase, view, roomId, team, busy, canReady, waitingForReconnect } = snapshot;
    const returned = (view?.returnedTeams || []).includes(team);
    const resultVisible = phase === "finished" && !returned;
    const lobbyVisible = ["waiting", "lobby", "syncing"].includes(phase) || phase === "finished" && returned;
    const entryVisible = ["entry", "connecting", "disconnected", "reconnecting"].includes(phase);
    el.hidden = phase === "closed" || phase === "playing";
    $("onlineEntry").hidden = !entryVisible;
    $("onlineLobby").hidden = !lobbyVisible;
    $("onlineStarting").hidden = phase !== "starting";
    $("onlineResult").hidden = !resultVisible;
    $("onlineCreate").disabled = $("onlineJoin").disabled = $("onlineGoJoin").disabled = busy;
    $("onlineReconnect").disabled = !snapshot.canReconnect;
    $("onlineReady").disabled = !canReady;
    $("onlineCopy").disabled = !roomId || !snapshot.connected;
    $("onlineLeave").disabled = !snapshot.connected;
    $("onlineStatus").textContent = snapshot.status;
    if (roomId) {
      $("onlineRoomDisplay").textContent = roomId;
      if (snapshot.connected) $("onlineRoomId").value = roomId;
    }
    if (!view) {
      $("onlineWaitHint").textContent = phase === "syncing" ? "\u6700\u65B0\u306E\u8A66\u5408\u72B6\u614B\u3092\u53D6\u5F97\u3057\u3066\u3044\u307E\u3059" : "\u76F8\u624B\u306E\u53C2\u52A0\u3092\u5F85\u3063\u3066\u3044\u307E\u3059";
    } else {
      const ready = view.readyTeams || [];
      for (let i = 0; i < 2; i++) {
        const player = $("onlinePlayer" + i);
        const present = i === team || view.reservedPlayers === 2;
        player.classList.toggle("is-ready", ready.includes(i));
        player.querySelector("span").textContent = !present ? "\u53C2\u52A0\u5F85\u3061" : waitingForReconnect && i !== team ? "\u518D\u63A5\u7D9A\u5F85\u3061" : ready.includes(i) ? "\u2713 \u6E96\u5099\u5B8C\u4E86" : "\u6E96\u5099\u4E2D";
      }
      $("onlineReady").textContent = ready.includes(team) ? "\u6E96\u5099\u3092\u53D6\u308A\u6D88\u3059" : "\u2713 \u6E96\u5099OK";
      $("onlineWaitHint").textContent = phase === "finished" && returned ? "\u76F8\u624B\u304C\u30EA\u30B6\u30EB\u30C8\u3092\u78BA\u8A8D\u3057\u3066\u30ED\u30D3\u30FC\u306B\u623B\u308B\u306E\u3092\u5F85\u3063\u3066\u3044\u307E\u3059" : waitingForReconnect ? "\u76F8\u624B\u306E\u518D\u63A5\u7D9A\u3092\u5F85\u3063\u3066\u3044\u307E\u3059\u3002\u8A66\u5408\u306F\u4E00\u6642\u505C\u6B62\u4E2D\u3067\u3059\u3002\u958B\u59CB\u5F8C\u306E\u9000\u51FA\u306F\u6557\u5317\u306B\u306A\u308A\u307E\u3059\u3002" : view.players < 2 ? "\u3082\u30461\u4EBA\u306E\u53C2\u52A0\u3092\u5F85\u3063\u3066\u3044\u307E\u3059" : ready.length < 2 ? "\u53CC\u65B9\u306E\u6E96\u5099OK\u3092\u5F85\u3063\u3066\u3044\u307E\u3059" : "\u958B\u59CB\u6E96\u5099\u5B8C\u4E86";
    }
    if (lobbyVisible && !view) {
      $("onlineReady").textContent = "\u2713 \u6E96\u5099OK";
      for (let i = 0; i < 2; i++) {
        $("onlinePlayer" + i).classList.toggle("is-ready", false);
        $("onlinePlayer" + i).querySelector("span").textContent = "\u53C2\u52A0\u5F85\u3061";
      }
    }
    if (resultVisible) {
      const result2 = view.result;
      const winner = result2?.winner;
      $("onlineOutcome").textContent = !result2 ? "\u8A66\u5408\u7D42\u4E86" : winner === null ? "DRAW" : winner === team ? "VICTORY" : "DEFEAT";
      $("onlineOutcome").dataset.outcome = !result2 || winner === null ? "draw" : winner === team ? "win" : "lose";
      const reasons = { disconnect: "\u76F8\u624B\u306E\u518D\u63A5\u7D9A\u671F\u9650\u5207\u308C", leave: "\u5BFE\u6226\u76F8\u624B\u306E\u9000\u51FA", headquarters: "\u672C\u4F53HP\u304C0\u306B\u306A\u308A\u307E\u3057\u305F", draw: "\u4E21\u672C\u4F53\u304C\u540C\u6642\u306B\u7834\u58CA\u3055\u308C\u307E\u3057\u305F" };
      $("onlineResultReason").textContent = reasons[result2?.reason] || "\u63A5\u7D9A\u30FB\u8A66\u5408\u304C\u7D42\u4E86\u3057\u307E\u3057\u305F";
      $("onlineResultStats").textContent = result2 ? "\u5BFE\u6226\u6642\u9593 " + Math.floor(result2.time || 0) + "\u79D2 / \u81EA\u8ECDHP " + Math.ceil(result2.health?.[team] || 0) + " / \u6575\u8ECDHP " + Math.ceil(result2.health?.[1 - team] || 0) : "";
      $("onlineReturnHint").textContent = "\u30ED\u30D3\u30FC\u3078\u623B\u3063\u3066\u518D\u6226\u3092\u6E96\u5099\u3067\u304D\u307E\u3059";
    }
    onState(snapshot);
  }
  __name(render2, "render");
  const client = createClient({
    factory: state2,
    battle: battle3,
    endpoint: ONLINE_SERVER,
    loadSdk: /* @__PURE__ */ __name(async () => sdkCache || (sdkCache = await loadSdk()), "loadSdk"),
    onState: render2,
    onStatus,
    onView,
    onExit
  });
  $("onlineCreate").onclick = () => client.connect(true);
  $("onlineGoJoin").onclick = () => {
    $("onlineJoinBox").hidden = false;
    $("onlineRoomId").focus();
  };
  $("onlineJoin").onclick = () => client.connect(false, $("onlineRoomId").value);
  $("onlineReconnect").onclick = () => client.reconnect();
  $("onlineCopy").onclick = async () => {
    const id = client.snapshot().roomId;
    if (!id) return;
    const stillCurrent = /* @__PURE__ */ __name(() => client.connected && client.snapshot().roomId === id, "stillCurrent");
    try {
      await navigator.clipboard.writeText(id);
      if (stillCurrent()) client.status("\u30EB\u30FC\u30E0\u756A\u53F7\u3092\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F");
    } catch {
      if (stillCurrent()) client.status("\u30B3\u30D4\u30FC\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u756A\u53F7\u3092\u9577\u62BC\u3057\u3057\u3066\u30B3\u30D4\u30FC\u3057\u3066\u304F\u3060\u3055\u3044");
    }
  };
  $("onlineReady").onclick = () => client.ready();
  $("onlineReturnLobby").onclick = () => client.returnToLobby();
  $("onlineClose").onclick = () => client.close();
  $("onlineLeave").onclick = () => client.leave();
  events?.addEventListener("pageshow", client.refreshAvailability);
  return {
    get active() {
      return client.connected;
    },
    get team() {
      return client.team;
    },
    get phase() {
      return client.phase;
    },
    get canCommand() {
      return client.canCommand;
    },
    show: client.open,
    command: client.command
  };
}
__name(createOnlineAdapter, "createOnlineAdapter");

// src/battle-card-status.js
var clamp01 = /* @__PURE__ */ __name((value) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0, "clamp01");
function battleCardStatus(unit3, time = 0) {
  const hasRemovalDeadline = Number.isFinite(unit3.deadUntil);
  const removing = unit3.hp <= 0 || hasRemovalDeadline;
  const hpFraction = removing || !(unit3.maxHP > 0) ? 0 : clamp01(unit3.hp / unit3.maxHP);
  const reloadVisible = !removing && Number.isFinite(unit3.interval) && unit3.interval > 0;
  const reloadFraction = reloadVisible ? clamp01(1 - unit3.remaining / (unit3.interval * 100)) : 0;
  const removalSeconds = removing && hasRemovalDeadline ? Math.max(0, Math.ceil(unit3.deadUntil - time)) : null;
  return { removing, hpFraction, reloadVisible, reloadFraction, removalSeconds };
}
__name(battleCardStatus, "battleCardStatus");
function battleCardTextureStatus(status2) {
  return [status2.removing, status2.hpFraction, status2.removalSeconds];
}
__name(battleCardTextureStatus, "battleCardTextureStatus");

// src/battle-card-dom.js
var node2 = /* @__PURE__ */ __name((tag, className, text = "") => {
  const element3 = document.createElement(tag);
  element3.className = className;
  if (text) element3.textContent = text;
  return element3;
}, "node");
var modsText = /* @__PURE__ */ __name((mods2) => (mods2.includes("attack") ? "\u2694" : "") + (mods2.includes("hp") ? "\u2665" : "") + (mods2.includes("reload") ? "\u21BB" : ""), "modsText");
var views = /* @__PURE__ */ new WeakMap();
function renderBattleCardSlot(slot2, unit3, time, column, row, appearance = unit3 ? resolveCardAppearance(unit3.name) : null, visualProgress = null) {
  const signature = unit3 ? JSON.stringify([unit3.name, unit3.mods, cardAppearanceKey(appearance)]) : `empty:${column}:${row}`;
  let view = views.get(slot2);
  if (view?.signature !== signature) {
    if (!unit3) {
      slot2.replaceChildren(node2("small", "", `${column + 1}\u5217 ${row ? "\u5F8C\u885B" : "\u524D\u885B"}`), node2("span", "empty-marker", "\uFF0B"));
      views.set(slot2, { signature });
      return;
    }
    const face2 = node2("span", "combat-card-face");
    appendCardAppearance(face2, appearance);
    const name = node2("span", "combat-card-name", unit3.name);
    const fallback = node2("span", "combat-card-art", unit3.mods.includes("attack") ? "\u2694" : unit3.mods.includes("hp") ? "\u25C6" : "\u2726");
    fallback.setAttribute("aria-hidden", "true");
    const mods2 = node2("span", "combat-card-mods", modsText(unit3.mods));
    const dim = node2("span", "combat-card-dim");
    dim.setAttribute("aria-hidden", "true");
    const reload = node2("span", "combat-card-reload");
    reload.setAttribute("aria-hidden", "true");
    const bottom = node2("span", "combat-card-bottom");
    const hp2 = node2("span", "combat-card-hptext");
    bottom.append(hp2);
    face2.append(fallback, dim, reload, name, mods2, bottom);
    slot2.replaceChildren(face2);
    view = { signature, face: face2, dim, reload, hp: hp2, dead: null, countdown: null };
    views.set(slot2, view);
  }
  if (!unit3) return;
  const status2 = battleCardStatus(unit3, time);
  const damage = (1 - status2.hpFraction) * 100;
  if (view.damage !== damage) {
    view.dim.style.setProperty("--hp-lost", damage + "%");
    view.damage = damage;
  }
  if (view.reload.hidden !== !status2.reloadVisible) view.reload.hidden = !status2.reloadVisible;
  view.unitId = unit3.id;
  const charge = (visualProgress ?? status2.reloadFraction) * 100;
  if (view.charge !== charge) {
    view.reload.style.setProperty("--reload-progress", charge + "%");
    view.charge = charge;
  }
  const hp = `HP ${unit3.hp}/${unit3.maxHP}`;
  if (view.hp.textContent !== hp) view.hp.textContent = hp;
  if (view.removing !== status2.removing) {
    view.face.dataset.removing = String(status2.removing);
    view.removing = status2.removing;
  }
  if (status2.removing) {
    if (!view.dead) {
      view.dead = node2("span", "combat-card-dead");
      const stop = node2("span", "combat-card-stop");
      stop.setAttribute("aria-hidden", "true");
      view.countdown = node2("span", "combat-card-countdown");
      view.dead.append(stop, view.countdown);
      view.face.append(view.dead);
    }
    const label = status2.removalSeconds === null ? "\u64A4\u53BB\u5F85\u3061" : `\u64A4\u53BB ${status2.removalSeconds}\u79D2`;
    if (view.countdown.textContent !== label) view.countdown.textContent = label;
  } else if (view.dead) {
    view.dead.remove();
    view.dead = null;
    view.countdown = null;
  }
}
__name(renderBattleCardSlot, "renderBattleCardSlot");
function updateBattleCardReload(slot2, unit3, progress) {
  const view = views.get(slot2);
  if (!view?.reload || !unit3 || view.unitId !== unit3.id) return;
  const visible = progress != null && unit3.hp > 0 && unit3.deadUntil === null;
  if (view.reload.hidden !== !visible) view.reload.hidden = !visible;
  if (visible) {
    const charge = progress * 100;
    if (view.charge !== charge) {
      view.reload.style.setProperty("--reload-progress", charge + "%");
      view.charge = charge;
    }
  }
}
__name(updateBattleCardReload, "updateBattleCardReload");

// src/battle-reload-motion.js
function createReloadMotion() {
  const tracks = /* @__PURE__ */ new Map();
  function reset3() {
    tracks.clear();
  }
  __name(reset3, "reset");
  function update(battle3, now, blocked2 = false) {
    const result2 = /* @__PURE__ */ new Map();
    const running = !blocked2 && !battle3.victor && battle3.time >= battle3.ready;
    for (const unit3 of battle3.units.flat(2)) {
      if (!unit3 || unit3.id == null) continue;
      const status2 = battleCardStatus(unit3, battle3.time);
      if (!status2.reloadVisible) {
        tracks.delete(unit3.id);
        continue;
      }
      const value = status2.reloadFraction;
      let previous = tracks.get(unit3.id);
      if (!previous || !running || battle3.time < previous.time || previous.interval !== unit3.interval) {
        previous = { value, time: battle3.time, at: now, velocity: 0, lookahead: 0, interval: unit3.interval };
        tracks.set(unit3.id, previous);
      } else if (previous.time !== battle3.time || previous.value !== value) {
        const dt = (battle3.time - previous.time) * 1e3;
        const wall = now - previous.at;
        const diff = value >= previous.value ? value - previous.value : 1 - previous.value + value;
        const velocity = dt > 0 && dt <= 250 && wall <= 350 && diff <= 0.9 ? diff / dt : 0;
        previous = { value, time: battle3.time, at: now, velocity, lookahead: Math.min(120, Math.max(20, wall)), interval: unit3.interval };
        tracks.set(unit3.id, previous);
      }
      result2.set(unit3.id, Math.min(1, previous.value + previous.velocity * Math.min(previous.lookahead, Math.max(0, now - previous.at))));
    }
    for (const id of tracks.keys()) if (!result2.has(id)) tracks.delete(id);
    return result2;
  }
  __name(update, "update");
  return { update, reset: reset3 };
}
__name(createReloadMotion, "createReloadMotion");

// src/battle-impact-view.js
function createBattleImpactReader() {
  let cursor = null, lastTime = null, previous = /* @__PURE__ */ new Map();
  const snapshot = /* @__PURE__ */ __name((b) => {
    const values = /* @__PURE__ */ new Map();
    for (const unit3 of b.units.flat(2)) if (unit3) values.set("u" + unit3.id, {
      hp: unit3.hp,
      team: unit3.team,
      column: unit3.column,
      row: unit3.row,
      unitId: unit3.id
    });
    for (let team = 0; team < 2; team++) values.set("c" + team, { hp: b.health[team], team, column: null, row: null, unitId: null });
    return values;
  }, "snapshot");
  function poll(battle3, visible) {
    const remote = battle3.multiplayer ? battle3.visualEvents : readBattleVisualEvents(battle3);
    const events = Array.isArray(remote) ? remote : null;
    const latest = events?.at(-1)?.seq ?? 0;
    const next = snapshot(battle3);
    const reset3 = cursor === null || battle3.time < lastTime || events && latest < cursor;
    const output = [];
    if (visible && !reset3) {
      if (events) {
        for (const event of events) if (event.seq > cursor && event.time >= battle3.time - 0.8) output.push(event);
      } else {
        for (const [key4, item] of next) {
          const old = previous.get(key4);
          const delta = old ? item.hp - old.hp : 0;
          if (delta) output.push({ ...item, kind: delta < 0 ? "damage" : "heal", amount: Math.abs(delta) });
        }
      }
    }
    previous = next;
    cursor = latest;
    lastTime = battle3.time;
    return output;
  }
  __name(poll, "poll");
  return { poll, reset() {
    cursor = null;
    lastTime = null;
    previous.clear();
  } };
}
__name(createBattleImpactReader, "createBattleImpactReader");
function createBattleImpactView() {
  const active2 = /* @__PURE__ */ new Map();
  function remove2(key4) {
    const item = active2.get(key4);
    if (!item) return;
    clearTimeout(item.timer);
    item.node.remove();
    active2.delete(key4);
  }
  __name(remove2, "remove");
  function show(key4, anchor, event, rect = null, now = performance.now()) {
    if (!anchor || !Number.isFinite(event.amount) || event.amount <= 0) return;
    const previous = active2.get(key4);
    if (previous && previous.node.isConnected && previous.anchor === anchor && now - previous.started < 120) {
      previous.amount += event.amount;
      previous.number.textContent = (event.kind === "heal" ? "+" : "\u2212") + Math.round(previous.amount * 100) / 100;
      return;
    }
    remove2(key4);
    const node3 = document.createElement("span");
    node3.className = "combat-impact " + event.kind;
    node3.setAttribute("aria-hidden", "true");
    if (rect) {
      node3.style.setProperty("--impact-font", Math.max(10, Math.min(26, (rect.right - rect.left) * 0.31)) + "px");
      Object.assign(node3.style, { left: rect.left + "px", top: rect.top + "px", width: rect.right - rect.left + "px", height: rect.bottom - rect.top + "px", right: "auto", bottom: "auto" });
    }
    const flash = document.createElement("span");
    flash.className = "combat-impact-flash";
    const number = document.createElement("span");
    number.className = "combat-impact-number";
    number.textContent = (event.kind === "heal" ? "+" : "\u2212") + Math.round(event.amount * 100) / 100;
    node3.append(flash, number);
    anchor.append(node3);
    const timer = setTimeout(() => remove2(key4), 680);
    active2.set(key4, { node: node3, number, anchor, amount: event.amount, started: now, timer });
  }
  __name(show, "show");
  return { show, clear() {
    for (const key4 of active2.keys()) remove2(key4);
  } };
}
__name(createBattleImpactView, "createBattleImpactView");

// src/battle-card-canvas.js
var CARD_TEXTURE_WIDTH = 512;
var CARD_TEXTURE_HEIGHT = Math.round(CARD_TEXTURE_WIDTH * 7 / 5);
var THEME = Object.freeze({
  ally: { border: "#69cce5", background: "#17475e", empty: "#194153" },
  enemy: { border: "#e7a0aa", background: "#563543", empty: "#50303d" }
});
function coverRect(sourceWidth, sourceHeight, width, height) {
  const targetAspect = width / height;
  const sourceAspect = sourceWidth / sourceHeight;
  const cropWidth = sourceAspect > targetAspect ? sourceHeight * targetAspect : sourceWidth;
  const cropHeight = sourceAspect < targetAspect ? sourceWidth / targetAspect : sourceHeight;
  return [(sourceWidth - cropWidth) / 2, (sourceHeight - cropHeight) / 2, cropWidth, cropHeight];
}
__name(coverRect, "coverRect");
function drawReloadRing(ctx, width, height, progress) {
  const x = width / 2, y = height / 2, radius = width * 0.276;
  ctx.lineWidth = width * 0.06;
  ctx.lineCap = "butt";
  ctx.strokeStyle = "rgba(10,23,32,.48)";
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  if (progress > 0) {
    ctx.strokeStyle = "rgba(220,244,252,.85)";
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.stroke();
  }
}
__name(drawReloadRing, "drawReloadRing");
function drawRemoval(ctx, width, height, seconds) {
  const size = width * 0.4, x = (width - size) / 2, y = height * 0.39;
  const points = [[0.29, 0], [0.71, 0], [1, 0.29], [1, 0.71], [0.71, 1], [0.29, 1], [0, 0.71], [0, 0.29]];
  ctx.fillStyle = "#db5257";
  ctx.beginPath();
  for (const [index, [px, py]] of points.entries()) {
    if (index === 0) ctx.moveTo(x + size * px, y + size * py);
    else ctx.lineTo(x + size * px, y + size * py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillRect(x + size * 0.24, y + size * 0.42, size * 0.52, size * 0.16);
  ctx.fillStyle = "rgba(8,16,23,.88)";
  ctx.fillRect(width * 0.21, y + size + width * 0.032, width * 0.58, width * 0.13);
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${width * 0.084}px sans-serif`;
  ctx.fillText(seconds === null ? "\u64A4\u53BB\u5F85\u3061" : `\u64A4\u53BB ${seconds}\u79D2`, width / 2, y + size + width * 0.127, width * 0.54);
}
__name(drawRemoval, "drawRemoval");
function cardArtwork(unit3, team, col, row, {
  illustration = null,
  frame = null,
  highlighted = false,
  time = 0,
  canvas: existingCanvas = null,
  drawReload = true
} = {}) {
  const canvas = existingCanvas || document.createElement("canvas");
  if (canvas.width !== CARD_TEXTURE_WIDTH) canvas.width = CARD_TEXTURE_WIDTH;
  if (canvas.height !== CARD_TEXTURE_HEIGHT) canvas.height = CARD_TEXTURE_HEIGHT;
  const ctx = canvas.getContext("2d");
  const colors2 = THEME[team];
  const scaleUnit = canvas.width / 256;
  const px = /* @__PURE__ */ __name((value) => value * scaleUnit, "px");
  const width = canvas.width, height = canvas.height;
  const hasArt = illustration && illustration.width > 0 && illustration.height > 0;
  ctx.fillStyle = unit3 ? colors2.background : colors2.empty;
  ctx.fillRect(0, 0, width, height);
  if (unit3 && hasArt) {
    ctx.drawImage(illustration, ...coverRect(illustration.width, illustration.height, width, height), 0, 0, width, height);
  }
  if (unit3 && frame && frame.width > 0 && frame.height > 0) ctx.drawImage(frame, 0, 0, width, height);
  const drawRim = /* @__PURE__ */ __name(() => {
    ctx.strokeStyle = highlighted ? "#ffe37a" : colors2.border;
    ctx.lineWidth = highlighted ? px(14) : px(10);
    ctx.strokeRect(px(5), px(5), width - px(10), height - px(10));
  }, "drawRim");
  ctx.fillStyle = "#e6f5ff";
  ctx.textAlign = "center";
  if (!unit3) {
    drawRim();
    ctx.font = `${px(22)}px sans-serif`;
    ctx.fillText(`${col + 1}\u5217 ${row ? "\u5F8C\u885B" : "\u524D\u885B"}`, width / 2, px(141));
    ctx.font = `${px(62)}px sans-serif`;
    ctx.fillText("\uFF0B", width / 2, px(245));
    return canvas;
  }
  if (!hasArt) {
    ctx.font = `${px(72)}px sans-serif`;
    ctx.fillText(unit3.mods?.includes("attack") ? "\u2694" : unit3.mods?.includes("hp") ? "\u25C6" : "\u2726", width / 2, px(206));
  }
  const status2 = battleCardStatus(unit3, time);
  if (status2.hpFraction < 1) {
    ctx.fillStyle = status2.removing ? "rgba(5,13,22,.85)" : "rgba(5,13,22,.67)";
    ctx.fillRect(0, 0, width, height * (1 - status2.hpFraction));
  }
  if (drawReload && status2.reloadVisible) drawReloadRing(ctx, width, height, status2.reloadFraction);
  drawRim();
  if (hasArt) {
    const gradient = ctx.createLinearGradient(0, px(8), 0, px(66));
    gradient.addColorStop(0, "rgba(5,13,22,0.94)");
    gradient.addColorStop(1, "rgba(5,13,22,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(px(10), px(10), width - px(20), px(65));
    ctx.fillStyle = "rgba(5,13,22,0.78)";
    ctx.fillRect(px(10), px(313), width - px(20), px(34));
  }
  ctx.fillStyle = "#e6f5ff";
  ctx.font = `bold ${px(19)}px sans-serif`;
  ctx.fillText(unit3.name || "UNIT", width / 2, px(35), px(224));
  const mods2 = (unit3.mods || []).map((m) => ({ attack: "\u2694", hp: "\u2665", reload: "\u21BB" })[m] || "").join(" ");
  if (mods2 && hasArt) {
    ctx.font = `bold ${px(18)}px sans-serif`;
    ctx.fillStyle = "rgba(5,13,22,0.78)";
    ctx.fillRect(px(151), px(40), px(87), px(27));
    ctx.fillStyle = "#b7edc8";
    ctx.fillText(mods2, px(194), px(60), px(80));
  }
  ctx.fillStyle = "#e6f5ff";
  ctx.font = `bold ${px(20)}px sans-serif`;
  ctx.fillText(`HP ${unit3.hp}/${unit3.maxHP}`, width / 2, px(336), px(232));
  if (status2.removing) drawRemoval(ctx, width, height, status2.removalSeconds);
  return canvas;
}
__name(cardArtwork, "cardArtwork");

// src/battle-3d.js?v=4.8.0-alpha.3.61
var THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
var CARD_WIDTH = 1.54;
var CARD_HEIGHT = CARD_WIDTH * 7 / 5;
var COLUMNS = 5;
async function createBattle3D(container, getBattle, getMyTeam, onSlotClick) {
  if (!("WebGLRenderingContext" in window)) return null;
  let THREE;
  try {
    THREE = await import(THREE_URL);
  } catch (error) {
    console.info("3D battlefield unavailable; using HTML slots.", error);
    return null;
  }
  if (!container.isConnected) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch (error) {
    console.info("WebGL unavailable; using HTML slots.", error);
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy?.() || 1;
  renderer.domElement.className = "combat-three-canvas";
  renderer.domElement.setAttribute("aria-label", "3D\u6226\u5834\u3002\u30B9\u30ED\u30C3\u30C8\u3092\u30BF\u30C3\u30D7\u3057\u3066\u9078\u629E\u3067\u304D\u307E\u3059");
  renderer.domElement.style.touchAction = "none";
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const boardMaterial = new THREE.MeshBasicMaterial({ color: "#203a4a", side: THREE.DoubleSide });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), boardMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.035;
  scene.add(ground);
  const slotObjects = [];
  const slots2 = /* @__PURE__ */ new Map();
  const imageCache = /* @__PURE__ */ new Map();
  let disposed = false;
  let tutorialTarget = null;
  let lastLayout = "";
  const projectionPoint = new THREE.Vector3();
  const cameraAim = new THREE.Vector3(0, 0, 0);
  const CARD_MARGIN = 0.14;
  function fitCamera(width, height) {
    const aspect = width / height;
    const profile = aspect > 2.8 ? {
      fov: 34,
      elevation: 0.46,
      aimZ: 0.8,
      columnPitch: 2.62,
      rowDepths: [5.4, 1.7, -1.7, -5.4],
      safeX: 0.985,
      safeY: 0.968,
      boardPadding: 0.85
    } : aspect > 1.9 ? {
      fov: 36,
      elevation: 0.56,
      aimZ: 0.45,
      columnPitch: 2.42,
      rowDepths: [5, 1.58, -1.58, -5],
      safeX: 0.982,
      safeY: 0.962,
      boardPadding: 0.8
    } : {
      fov: 39,
      elevation: 0.7,
      aimZ: 0.1,
      columnPitch: 2.16,
      rowDepths: [4.6, 1.38, -1.38, -4.6],
      safeX: 0.978,
      safeY: 0.955,
      boardPadding: 0.75
    };
    const { fov, elevation, aimZ, columnPitch, rowDepths, safeX, safeY, boardPadding } = profile;
    camera.aspect = aspect;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    const halfWidth = 2 * columnPitch + CARD_WIDTH / 2;
    const halfDepth = Math.max(...rowDepths.map((value) => Math.abs(value))) + CARD_HEIGHT / 2;
    ground.scale.set(halfWidth * 2 + boardPadding, halfDepth * 2 + boardPadding, 1);
    const bounds2 = [];
    for (const z of rowDepths) for (const col of [-2, 2]) {
      const x = col * columnPitch;
      for (const dx of [-CARD_WIDTH / 2, CARD_WIDTH / 2])
        for (const dz of [-CARD_HEIGHT / 2, CARD_HEIGHT / 2])
          bounds2.push([x + dx, z + dz]);
    }
    cameraAim.z = aimZ;
    function measure(distance2) {
      camera.position.set(0, distance2 * elevation, distance2);
      camera.lookAt(cameraAim);
      camera.updateMatrixWorld();
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [x, z] of bounds2) {
        projectionPoint.set(x, 0, z).project(camera);
        minX = Math.min(minX, projectionPoint.x);
        maxX = Math.max(maxX, projectionPoint.x);
        minY = Math.min(minY, projectionPoint.y);
        maxY = Math.max(maxY, projectionPoint.y);
      }
      return { minX, maxX, minY, maxY };
    }
    __name(measure, "measure");
    let near2 = Math.max(2.5, halfDepth * 0.55), far = 120;
    for (let i = 0; i < 36; i++) {
      const mid = (near2 + far) / 2;
      const box = measure(mid);
      if (box.minX >= -safeX && box.maxX <= safeX && box.minY >= -safeY && box.maxY <= safeY) far = mid;
      else near2 = mid;
    }
    measure(far);
    for (const [key4, entry] of slots2) {
      const [teamString, colString, rowString] = key4.split("-");
      const team = Number(teamString), col = Number(colString), row = Number(rowString);
      const sideNear = team === getMyTeam();
      const z = sideNear ? row === 1 ? rowDepths[0] : rowDepths[1] : row === 0 ? rowDepths[2] : rowDepths[3];
      entry.mesh.position.set((col - 2) * columnPitch, 0.015, z);
    }
  }
  __name(fitCamera, "fitCamera");
  function getImage(url) {
    if (!url) return null;
    if (!imageCache.has(url)) {
      let invalidate = function() {
        if (disposed) return;
        for (const value of slots2.values()) value.signature = "";
        update();
      };
      __name(invalidate, "invalidate");
      const img = new Image();
      const entry = { image: null, failed: false };
      imageCache.set(url, entry);
      img.onload = () => {
        entry.image = img;
        invalidate();
      };
      img.onerror = () => {
        entry.failed = true;
        invalidate();
      };
      img.src = url;
    }
    return imageCache.get(url);
  }
  __name(getImage, "getImage");
  function getCosmetics(appearance) {
    if (!appearance) return {};
    const art = getImage(appearance.artworkUrl);
    const fallback = art?.failed && appearance.fallbackArtworkUrl !== appearance.artworkUrl ? getImage(appearance.fallbackArtworkUrl) : null;
    return {
      illustration: art?.image || fallback?.image || null,
      frame: getImage(appearance.frameUrl)?.image || null
    };
  }
  __name(getCosmetics, "getCosmetics");
  const disposeTexture = /* @__PURE__ */ __name((mesh) => {
    mesh.material.map?.dispose();
    mesh.material.dispose();
  }, "disposeTexture");
  const textureFromCanvas = /* @__PURE__ */ __name((canvas) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = Math.min(8, maxAnisotropy);
    texture.generateMipmaps = true;
    return texture;
  }, "textureFromCanvas");
  const ringGeometry = new THREE.PlaneGeometry(CARD_WIDTH * 0.62, CARD_WIDTH * 0.62);
  const ringVertex = `
    varying vec2 vUv;
    void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }
  `;
  const ringFragment = `
    varying vec2 vUv;
    uniform float progress;
    void main(){
      vec2 p=vUv-vec2(.5);
      float r=length(p);
      float edge=smoothstep(.385,.405,r)*(1.0-smoothstep(.48,.5,r));
      float turn=fract(atan(p.x,p.y)/6.28318530718+1.0);
      float filled=step(turn,progress)*step(.00001,progress);
      vec3 col=mix(vec3(.039,.09,.125),vec3(.863,.957,.988),filled);
      gl_FragColor=vec4(col,edge*mix(.48,.85,filled));
    }
  `;
  function makeRing() {
    const material = new THREE.ShaderMaterial({
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      uniforms: { progress: { value: 0 } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeometry, material);
    ring.position.z = 6e-3;
    ring.visible = false;
    ring.renderOrder = 2;
    return ring;
  }
  __name(makeRing, "makeRing");
  let visualProgress = /* @__PURE__ */ new Map();
  for (const team of [0, 1]) {
    for (const row of [0, 1]) {
      for (let col = 0; col < COLUMNS; col++) {
        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT),
          new THREE.MeshBasicMaterial({ map: textureFromCanvas(cardArtwork(null, "ally", col, row)), side: THREE.DoubleSide })
        );
        mesh.rotation.x = -Math.PI / 2;
        mesh.userData = { team, col, row };
        const ring = makeRing();
        mesh.add(ring);
        scene.add(mesh);
        slotObjects.push(mesh);
        slots2.set(`${team}-${col}-${row}`, { mesh, ring, unitId: null, signature: "" });
      }
    }
  }
  function update() {
    if (!container.isConnected) return;
    const battle3 = getBattle();
    const myTeam = getMyTeam();
    for (const team of [0, 1]) for (const row of [0, 1]) for (let col = 0; col < COLUMNS; col++) {
      const entry = slots2.get(`${team}-${col}-${row}`);
      const unit3 = battle3.units[team]?.[col]?.[row] || null;
      const side = team === myTeam ? "ally" : "enemy";
      const highlighted = !!tutorialTarget && team === myTeam && row === tutorialTarget.row && (tutorialTarget.col == null || col === tutorialTarget.col) && !unit3;
      const cardStatus = unit3 ? battleCardStatus(unit3, battle3.time) : null;
      const status2 = cardStatus ? battleCardTextureStatus(cardStatus) : null;
      entry.unitId = unit3?.id ?? null;
      entry.ring.visible = Boolean(cardStatus?.reloadVisible);
      if (entry.ring.visible) entry.ring.material.uniforms.progress.value = visualProgress.get(unit3.id) ?? cardStatus.reloadFraction;
      const appearance = unit3 ? battleCardAppearance(unit3.name, team === myTeam) : null;
      const signature = JSON.stringify([side, unit3?.name, unit3?.hp, unit3?.maxHP, unit3?.mods, status2, highlighted, appearance && cardAppearanceKey(appearance)]);
      if (signature !== entry.signature) {
        const texture = entry.mesh.material.map;
        cardArtwork(unit3, side, col, row, {
          ...getCosmetics(appearance),
          highlighted,
          time: battle3.time,
          canvas: texture.image,
          drawReload: false
        });
        texture.needsUpdate = true;
        entry.signature = signature;
      }
    }
    const width = Math.round(container.clientWidth);
    const height = Math.round(container.clientHeight);
    if (!width || !height) return;
    if (renderer.domElement.width !== Math.round(width * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(height * renderer.getPixelRatio())) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    const layout = `${width}:${height}:${myTeam}`;
    if (layout !== lastLayout) {
      fitCamera(width, height);
      lastLayout = layout;
    }
    renderer.render(scene, camera);
  }
  __name(update, "update");
  function hitAt(clientX, clientY) {
    const r = renderer.domElement.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const rotated = matchMedia("(orientation:portrait) and (pointer:coarse) and (max-width:750px)").matches;
    const nx = rotated ? (clientY - r.top) / r.height : (clientX - r.left) / r.width;
    const ny = rotated ? (r.right - clientX) / r.width : (clientY - r.top) / r.height;
    pointer.set(nx * 2 - 1, 1 - ny * 2);
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(slotObjects, false)[0]?.object?.userData || null;
  }
  __name(hitAt, "hitAt");
  const onClick = /* @__PURE__ */ __name((event) => {
    const hit = hitAt(event.clientX, event.clientY);
    if (hit) onSlotClick(hit.team, hit.col, hit.row);
  }, "onClick");
  renderer.domElement.addEventListener("click", onClick);
  container.appendChild(renderer.domElement);
  update();
  return {
    update,
    animate(progress) {
      visualProgress = progress;
      let changed = false;
      for (const entry of slots2.values()) {
        const value = progress.get(entry.unitId);
        const visible = value != null;
        if (entry.ring.visible !== visible) {
          entry.ring.visible = visible;
          changed = true;
        }
        if (visible && entry.ring.material.uniforms.progress.value !== value) {
          entry.ring.material.uniforms.progress.value = value;
          changed = true;
        }
      }
      if (changed && container.clientWidth && container.clientHeight) renderer.render(scene, camera);
    },
    hitAt,
    slotBox(team, col, row) {
      const mesh = slots2.get(`${team}-${col}-${row}`)?.mesh;
      if (!mesh) return null;
      mesh.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      const points = [];
      for (const x of [-CARD_WIDTH / 2, CARD_WIDTH / 2]) for (const y of [-CARD_HEIGHT / 2, CARD_HEIGHT / 2]) {
        const p = new THREE.Vector3(x, y, 0).applyMatrix4(mesh.matrixWorld).project(camera);
        points.push({ x: (p.x + 1) * container.clientWidth / 2, y: (1 - p.y) * container.clientHeight / 2 });
      }
      return { left: Math.min(...points.map((p) => p.x)), right: Math.max(...points.map((p) => p.x)), top: Math.min(...points.map((p) => p.y)), bottom: Math.max(...points.map((p) => p.y)) };
    },
    setTutorialTarget(target3) {
      if (tutorialTarget?.row === target3?.row && tutorialTarget?.col === target3?.col) return;
      tutorialTarget = target3;
      update();
    },
    setDropMode(active2) {
      renderer.domElement.classList.toggle("drop-ready", active2);
    },
    dispose() {
      disposed = true;
      renderer.domElement.removeEventListener("click", onClick);
      renderer.domElement.remove();
      for (const entry of slots2.values()) {
        disposeTexture(entry.mesh);
        entry.mesh.geometry.dispose();
        entry.ring.material.dispose();
      }
      ringGeometry.dispose();
      ground.geometry.dispose();
      boardMaterial.dispose();
      renderer.dispose();
    }
  };
}
__name(createBattle3D, "createBattle3D");

// src/battle-ui.js
function mountBattle(b, element3, onChange, commandExecutor = null, getTeam2 = () => 0) {
  const myTeam = /* @__PURE__ */ __name(() => getTeam2() ?? 0, "myTeam");
  const perform = /* @__PURE__ */ __name((type, payload) => commandExecutor ? commandExecutor(type, payload) : localBattleCommand(b, type, payload), "perform");
  element3.innerHTML = `<div class="combat-top"><div><h2>TACTICAL FRONT / \u6226\u95D8\u753B\u9762</h2><p id="battlePhase"></p></div><div class="combat-hp"><span id="combatAlly"></span><span id="combatEnemy"></span></div></div><div class="combat-enemy-title">\u6575\u9663\u3000\u5F8C\u885B\u30FB\u524D\u885B</div><div class="combat-battlefield combat-battlefield-3d" aria-label="\u5965\u884C\u304D\u306E\u3042\u308B\u6226\u95D8\u30A8\u30EA\u30A2"><div class="combat-depth-label">ENEMY TERRITORY <span>\u5F8C\u885B \u2192 \u524D\u885B</span></div><div class="combat-board combat-perspective-enemy" id="combatEnemyBoard"></div><div class="combat-cast-zone" id="combatCast" aria-label="\u6226\u5834\u4E2D\u592E"><small>\u6226\u5834\u4E2D\u592E</small></div><div class="combat-board combat-perspective-ally" id="combatBoard"></div><div class="combat-depth-label combat-depth-ally">YOUR TERRITORY <span>\u524D\u885B \u2192 \u5F8C\u885B</span></div></div><div class="combat-footer"><div id="combatSelection">\u30AB\u30FC\u30C9\u3092\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u4F7F\u3046\uFF0F\u30AF\u30EA\u30C3\u30AF\u3067\u8A73\u7D30\u3092\u898B\u308B</div><div id="combatEvents" aria-live="polite"></div><div class="combat-hand" id="combatHand"></div></div>`;
  const DISPLAY_KEY = "fcg-battle-display";
  let displayMode = "3d";
  try {
    if (localStorage.getItem(DISPLAY_KEY) === "2d") displayMode = "2d";
  } catch {
  }
  const modeButton = document.createElement("button");
  modeButton.type = "button";
  modeButton.className = "combat-mode-toggle";
  modeButton.setAttribute("aria-label", "\u6226\u95D8\u753B\u9762\u306E2D\u30683D\u8868\u793A\u3092\u5207\u308A\u66FF\u3048");
  element3.querySelector(".combat-top").append(modeButton);
  const battlefield = element3.querySelector(".combat-battlefield");
  const reloadMotion = createReloadMotion(), impactReader = createBattleImpactReader(), impactView = createBattleImpactView();
  const slotRefs = /* @__PURE__ */ new Map();
  let smoothProgress = /* @__PURE__ */ new Map(), wasVisible = false;
  const slotKey = /* @__PURE__ */ __name((team, col, row) => `${team}:${col}:${row}`, "slotKey");
  function applyDisplayMode() {
    const enabled3D = displayMode === "3d" && Boolean(threeView);
    impactView.clear();
    battlefield.classList.toggle("has-three", enabled3D);
    battlefield.classList.toggle("flat-2d", !enabled3D);
    threeContainer.hidden = !enabled3D;
    modeButton.textContent = enabled3D ? "\u8868\u793A\uFF1A3D \u21C4 2D" : "\u8868\u793A\uFF1A2D \u21C4 3D";
    modeButton.setAttribute("aria-pressed", String(enabled3D));
    modeButton.title = enabled3D ? "2D\u8868\u793A\u306B\u5207\u308A\u66FF\u3048" : "3D\u8868\u793A\u306B\u5207\u308A\u66FF\u3048";
    if (enabled3D) threeView.update();
  }
  __name(applyDisplayMode, "applyDisplayMode");
  modeButton.onclick = () => {
    if (pointer || drag) return;
    displayMode = displayMode === "3d" && threeView ? "2d" : "3d";
    try {
      localStorage.setItem(DISPLAY_KEY, displayMode);
    } catch {
    }
    applyDisplayMode();
  };
  const board = element3.querySelector("#combatBoard"), hand5 = element3.querySelector("#combatHand"), cast = element3.querySelector("#combatCast"), message = element3.querySelector("#combatSelection");
  let tutorialTarget = null;
  element3.addEventListener("fcg:training-target", (e2) => {
    tutorialTarget = e2.detail || null;
    threeView?.setTutorialTarget(tutorialTarget);
    element3.querySelectorAll(".combat-slot.ally").forEach((slot2) => slot2.classList.toggle("training-deploy-target", slot2.dataset.empty === "true" && tutorialTarget?.row === Number(slot2.dataset.row) && (tutorialTarget.col == null || tutorialTarget.col === Number(slot2.dataset.column))));
  });
  let drag = null, ghost = null, pointer = null, lastSignature = "", notice = "", noticeUntil = 0, pending = null;
  let threeView = null;
  const threeContainer = document.createElement("div");
  threeContainer.className = "combat-three-container";
  threeContainer.hidden = true;
  element3.querySelector(".combat-battlefield").prepend(threeContainer);
  const specialPicker = document.createElement("div");
  specialPicker.className = "combat-picker";
  specialPicker.hidden = true;
  element3.querySelector(".combat-footer").prepend(specialPicker);
  function displayPicker() {
    specialPicker.replaceChildren();
    specialPicker.hidden = !pending || !["warehouse", "facility"].includes(pending.type);
    if (specialPicker.hidden) return;
    const title = document.createElement("p");
    title.textContent = pending.type === "warehouse" ? "\u7DCA\u6025\u642C\u9001\uFF1A\u5009\u5EAB\u306E\u30AB\u30FC\u30C9\u3092\u9078\u629E" : "\u751F\u7523\u52A0\u901F\uFF1A\u5BFE\u8C61\u306E\u65BD\u8A2D\u3092\u9078\u629E";
    specialPicker.append(title);
    for (const building of b.factory.buildings) {
      if (pending.type === "warehouse" && !building.kind.startsWith("warehouse")) continue;
      if (pending.type === "facility" && (catalog[building.kind]?.resource || building.kind.startsWith("warehouse") || !recipes[building.kind] && !catalog[building.kind]?.module)) continue;
      const stocks = pending.type === "warehouse" ? warehouseStock(building) : [null];
      for (const stock5 of stocks) {
        const button3 = document.createElement("button");
        button3.type = "button";
        button3.textContent = catalog[building.kind].name + " #" + building.id + (stock5 ? "\uFF1A" + stock5.item.name + " \xD7" + stock5.count : "");
        button3.onclick = () => {
          const result2 = perform("PLAY_CARD", { slot: pending.index, target: { buildingId: building.id, itemKey: stock5?.key } });
          notice = result2.message;
          noticeUntil = Date.now() + 5e3;
          if (result2.ok) {
            pending = null;
            onChange();
          }
          render2(true);
        };
        specialPicker.append(button3);
      }
    }
    if (specialPicker.children.length === 1) {
      const warning = document.createElement("p");
      warning.textContent = "\u5BFE\u8C61\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u30AB\u30FC\u30C9\u306F\u6D88\u8CBB\u3055\u308C\u307E\u305B\u3093\u3002";
      specialPicker.append(warning);
    }
  }
  __name(displayPicker, "displayPicker");
  const destructOverlay = document.createElement("div");
  destructOverlay.className = "combat-confirm-overlay";
  destructOverlay.hidden = true;
  destructOverlay.innerHTML = '<div class="combat-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="combatDestructTitle"><h3 id="combatDestructTitle">\u30E6\u30CB\u30C3\u30C8\u3092\u81EA\u58CA\u3055\u305B\u307E\u3059\u304B\uFF1F</h3><p class="combat-confirm-description"></p><p>\u81EA\u58CA\u5F8C\u306FHP\u304C0\u306B\u306A\u308A\u300110\u79D2\u9593\u305D\u306E\u30DE\u30B9\u3092\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093\u3002\u3053\u306E\u64CD\u4F5C\u306F\u53D6\u308A\u6D88\u305B\u307E\u305B\u3093\u3002</p><div class="combat-confirm-actions"><button type="button" class="combat-destruct-cancel">\u30AD\u30E3\u30F3\u30BB\u30EB</button><button type="button" class="combat-destruct-accept">\u81EA\u58CA\u3059\u308B</button></div></div>';
  gameViewportElement().append(destructOverlay);
  const closeDestruct = /* @__PURE__ */ __name(() => {
    destructOverlay.hidden = true;
    destructOverlay._target = null;
  }, "closeDestruct");
  destructOverlay.querySelector(".combat-destruct-cancel").onclick = closeDestruct;
  destructOverlay.addEventListener("click", (ev) => {
    if (ev.target === destructOverlay) closeDestruct();
  });
  function askSelfDestruct(col, row) {
    const u = b.units[myTeam()]?.[col]?.[row];
    if (!u || u.hp <= 0) return;
    destructOverlay._target = { col, row, ref: u };
    destructOverlay.querySelector(".combat-confirm-description").textContent = `${u.name}\uFF08${col + 1}\u5217\u30FB${row ? "\u5F8C\u885B" : "\u524D\u885B"}\uFF09\u3092\u81EA\u58CA\u3055\u305B\u307E\u3059\u3002`;
    destructOverlay.hidden = false;
  }
  __name(askSelfDestruct, "askSelfDestruct");
  destructOverlay.querySelector(".combat-destruct-accept").onclick = () => {
    const target3 = destructOverlay._target;
    if (!target3) return;
    const current2 = b.units[myTeam()]?.[target3.col]?.[target3.row];
    if (current2?.id !== target3.ref?.id || current2.hp <= 0) {
      closeDestruct();
      return;
    }
    const ok = perform("SELF_DESTRUCT", { column: target3.col, row: target3.row }).ok;
    closeDestruct();
    if (ok) {
      document.getElementById("cardDetailPanel")?.querySelector(".self-destruct-action")?.remove();
      render2(true);
      onChange();
    }
  };
  const center = /* @__PURE__ */ __name((rect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }), "center");
  function clearHighlights() {
    threeView?.setDropMode(false);
    element3.querySelectorAll(".combat-slot.drop-ready,.combat-slot.drop-hover").forEach((x) => x.classList.remove("drop-ready", "drop-hover"));
    cast.classList.remove("drop-ready", "drop-hover");
  }
  __name(clearHighlights, "clearHighlights");
  function stopDrag() {
    if (pointer?.target?.hasPointerCapture?.(pointer.id)) {
      try {
        pointer.target.releasePointerCapture(pointer.id);
      } catch {
      }
    }
    pointer = null;
    drag = null;
    ghost?.remove();
    ghost = null;
    clearHighlights();
    hand5.classList.remove("dragging-hand");
  }
  __name(stopDrag, "stopDrag");
  function setGhostPosition(x, y) {
    if (!ghost) return;
    const p = clientToGame(x, y);
    ghost.style.left = `${p.x}px`;
    ghost.style.top = `${p.y}px`;
  }
  __name(setGhostPosition, "setGhostPosition");
  function startDrag(card, item, index, x, y) {
    const unit3 = isUnit2(itemName(item));
    drag = { index, unit: unit3 };
    ghost = makeCard(item, { compact: true, bindInteraction: false });
    ghost.classList.add("combat-drag-ghost");
    ghost.setAttribute("aria-hidden", "true");
    ghost.tabIndex = -1;
    gameViewportElement().append(ghost);
    setGhostPosition(x, y);
    hand5.classList.add("dragging-hand");
    if (unit3) {
      threeView?.setDropMode(true);
      board.querySelectorAll('.combat-slot.ally[data-empty="true"]').forEach((s4) => s4.classList.add("drop-ready"));
    }
  }
  __name(startDrag, "startDrag");
  function moveDrag(x, y) {
    if (!drag) return;
    setGhostPosition(x, y);
    clearHighlights();
    const hit = document.elementFromPoint(x, y);
    if (drag.unit) {
      board.querySelectorAll('.combat-slot.ally[data-empty="true"]').forEach((s4) => s4.classList.add("drop-ready"));
      const slot2 = hit?.closest('.combat-slot.ally[data-empty="true"]');
      if (slot2 && board.contains(slot2)) slot2.classList.add("drop-hover");
      if (!threeContainer.hidden && threeView?.hitAt(x, y)) threeView.setDropMode(true);
    } else {
    }
  }
  __name(moveDrag, "moveDrag");
  function finishDrag(x, y) {
    if (!drag) return;
    const { index, unit: unit3 } = drag;
    ghost.style.display = "none";
    const hit = document.elementFromPoint(x, y);
    ghost.style.display = "";
    let result2 = { ok: false, message: "\u914D\u7F6E\u3092\u30AD\u30E3\u30F3\u30BB\u30EB\u3057\u307E\u3057\u305F" };
    if (unit3) {
      const slot2 = hit?.closest('.combat-slot.ally[data-empty="true"]');
      const target3 = slot2 && board.contains(slot2) ? { team: myTeam(), col: Number(slot2.dataset.column), row: Number(slot2.dataset.row) } : !threeContainer.hidden ? threeView?.hitAt(x, y) : null;
      if (target3?.team === myTeam() && tutorialTarget && (target3.row !== tutorialTarget.row || tutorialTarget.col != null && target3.col !== tutorialTarget.col)) {
        result2 = { ok: false, message: "\u6F14\u7FD2\u3067\u306F\u5149\u3063\u3066\u3044\u308B\u67A0\u306B\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044" };
      } else if (target3?.team === myTeam() && !b.units[myTeam()]?.[target3.col]?.[target3.row]) {
        const col = target3.col, row = target3.row;
        const ok = perform("DEPLOY_UNIT", { slot: index, column: col, row }).ok;
        result2 = { ok, message: ok ? "\u30E6\u30CB\u30C3\u30C8\u3092\u914D\u7F6E\u3057\u307E\u3057\u305F" : "\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\uFF08\u7A7A\u304D\u30DE\u30B9\u3068\u624B\u672D\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\uFF09" };
      }
    } else if (element3.querySelector(".combat-battlefield").getBoundingClientRect().top <= y && y <= element3.querySelector(".combat-battlefield").getBoundingClientRect().bottom) {
      result2 = perform("PLAY_CARD", { slot: index });
      if (result2.needsTarget) {
        pending = { index, name: itemName(b.factory.hand[index]), phase: "target", type: result2.targetType };
      }
    }
    stopDrag();
    notice = result2.message;
    noticeUntil = Date.now() + 3600;
    if (result2.ok) onChange();
    render2(true);
  }
  __name(finishDrag, "finishDrag");
  function wireDrag(card, item, index) {
    card.style.touchAction = "none";
    card.addEventListener("pointerdown", (e2) => {
      if (e2.button !== 0 || pointer) return;
      pointer = { id: e2.pointerId, target: card, index, item, x: e2.clientX, y: e2.clientY, dragged: false };
      card.setPointerCapture(e2.pointerId);
    });
    card.addEventListener("pointermove", (e2) => {
      if (!pointer || e2.pointerId !== pointer.id) return;
      if (!pointer.dragged && Math.hypot(e2.clientX - pointer.x, e2.clientY - pointer.y) > 10) {
        pointer.dragged = true;
        startDrag(card, item, index, e2.clientX, e2.clientY);
      }
      if (pointer.dragged) {
        e2.preventDefault();
        moveDrag(e2.clientX, e2.clientY);
      }
    });
    card.addEventListener("pointerup", (e2) => {
      if (!pointer || e2.pointerId !== pointer.id) return;
      const wasDrag = pointer.dragged;
      if (wasDrag) {
        e2.preventDefault();
        e2.stopImmediatePropagation();
        finishDrag(e2.clientX, e2.clientY);
      } else {
        stopDrag();
        openCardDetail(item);
      }
    });
    card.addEventListener("pointercancel", () => stopDrag());
    card.addEventListener("click", (e2) => {
      e2.preventDefault();
      e2.stopImmediatePropagation();
    });
    card.addEventListener("contextmenu", (e2) => e2.preventDefault());
  }
  __name(wireDrag, "wireDrag");
  function chooseSlot(team, col, row) {
    if (!pending) return false;
    const data = { team, column: col, row };
    let result2;
    if (pending.phase === "destination") {
      result2 = perform("PLAY_CARD", { slot: pending.index, target: { ...pending.source, destination: data } });
    } else if (pending.name === "\u7159\u5E55" || pending.name === "\u524D\u7DDA\u4EA4\u4EE3") result2 = perform("PLAY_CARD", { slot: pending.index, target: { team: myTeam(), column: col, row: 0 } });
    else result2 = perform("PLAY_CARD", { slot: pending.index, target: data });
    if (result2.needsDestination) {
      pending = { ...pending, phase: "destination", source: data };
      notice = result2.message;
      noticeUntil = Date.now() + 5e3;
      render2(true);
      return true;
    }
    if (result2.ok) {
      pending = null;
      onChange();
    }
    notice = result2.message;
    noticeUntil = Date.now() + 5e3;
    render2(true);
    return true;
  }
  __name(chooseSlot, "chooseSlot");
  element3.addEventListener("keydown", (e2) => {
    if (e2.key === "Escape") {
      pending = null;
      notice = "\u5BFE\u8C61\u9078\u629E\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F";
      noticeUntil = Date.now() + 2e3;
      render2(true);
    }
  });
  function selectThreeSlot(team, col, row) {
    const slot2 = (team === myTeam() ? board : element3.querySelector("#combatEnemyBoard")).querySelector(`.combat-slot[data-column="${col}"][data-row="${row}"]`);
    slot2?.click();
  }
  __name(selectThreeSlot, "selectThreeSlot");
  applyDisplayMode();
  createBattle3D(threeContainer, () => b, myTeam, selectThreeSlot).then((view) => {
    if (!view) return;
    threeView = view;
    threeContainer.trainingSlotBox = (...args) => view.slotBox(...args);
    threeView.setTutorialTarget(tutorialTarget);
    applyDisplayMode();
  }).catch((error) => console.warn("3D fallback:", error));
  function animate(now, visible, blocked2 = false) {
    if (!visible) {
      if (wasVisible) {
        reloadMotion.reset();
        impactReader.reset();
        impactView.clear();
        smoothProgress = /* @__PURE__ */ new Map();
      }
      wasVisible = false;
      return;
    }
    wasVisible = true;
    smoothProgress = reloadMotion.update(b, now, blocked2);
    const useThree = !threeContainer.hidden && Boolean(threeView);
    if (useThree) threeView.animate(smoothProgress);
    else for (const team of [0, 1]) for (let col = 0; col < 5; col++) for (let row = 0; row < 2; row++) {
      const u = b.units[team]?.[col]?.[row], slot2 = slotRefs.get(slotKey(team, col, row));
      if (slot2 && u) updateBattleCardReload(slot2, u, smoothProgress.get(u.id));
    }
    for (const event of impactReader.poll(b, true)) {
      if (!["damage", "heal"].includes(event.kind) || ![0, 1].includes(event.team)) continue;
      if (event.unitId == null) {
        const target3 = element3.querySelector(event.team === myTeam() ? "#combatAlly" : "#combatEnemy");
        impactView.show(`core:${event.team}:${event.kind}`, target3, event, null, now);
        continue;
      }
      const current2 = b.units[event.team].flat().find((u) => u?.id === event.unitId);
      if (!current2) continue;
      const key4 = `${useThree ? "3" : "2"}:${event.unitId}:${event.kind}`;
      if (useThree) {
        const rect = threeView.slotBox(event.team, current2.column, current2.row);
        if (rect) impactView.show(key4, threeContainer, event, rect, now);
      } else {
        const slot2 = slotRefs.get(slotKey(event.team, current2.column, current2.row));
        if (slot2?.dataset.unitId === String(current2.id)) impactView.show(key4, slot2, event, null, now);
      }
    }
  }
  __name(animate, "animate");
  function resetVisuals() {
    reloadMotion.reset();
    impactReader.reset();
    impactView.clear();
    smoothProgress = /* @__PURE__ */ new Map();
    wasVisible = false;
  }
  __name(resetVisuals, "resetVisuals");
  function render2(force = false) {
    const remaining = Math.max(0, Math.ceil(b.ready - b.time));
    element3.querySelector("#battlePhase").textContent = b.victor ? b.victor === "draw" ? "\u5F15\u304D\u5206\u3051" : b.multiplayer ? b.victor === "team" + myTeam() ? "\u52DD\u5229" : "\u6557\u5317" : { cpu: "\u6557\u5317", player: "\u52DD\u5229" }[b.victor] : remaining > 0 ? `\u6E96\u5099\u6642\u9593 \u6B8B\u308A${remaining}\u79D2 \u2014 \u5DE5\u5834\u306F\u7A3C\u50CD\u4E2D` : `\u6226\u95D8\u4E2D \u30FB${Math.floor(b.time - b.ready)}\u79D2`;
    element3.querySelector("#combatAlly").textContent = `\u81EA\u8ECDHP ${b.health[myTeam()]}/${b.maxHealth}`;
    element3.querySelector("#combatEnemy").textContent = `\u6575HP ${b.health[1 - myTeam()]}/${b.maxHealth}`;
    if (drag || pointer) return;
    const enemyBoard = element3.querySelector("#combatEnemyBoard");
    let slotIx = [0, 0];
    for (const team of [1 - myTeam(), myTeam()]) for (const row of team === myTeam() ? [0, 1] : [1, 0]) for (let col = 0; col < 5; col++) {
      const u = b.units[team][col][row];
      const targetBoard = team === myTeam() ? board : enemyBoard;
      const index = slotIx[team]++;
      const laneIndex = Math.floor(index / 5);
      let lane = targetBoard.children[laneIndex];
      if (!lane) {
        lane = document.createElement("div");
        lane.className = `combat-lane combat-lane-${team === myTeam() ? "ally" : "enemy"}-${team === myTeam() ? laneIndex === 0 ? "front" : "rear" : laneIndex === 0 ? "rear" : "front"}`;
        targetBoard.append(lane);
      }
      const slot2 = lane.children[index % 5] || document.createElement("button");
      slot2.type = "button";
      slot2.className = `combat-slot ${team === myTeam() ? "ally" : "foe"} ${u?.hp === 0 ? "dead" : ""}`;
      slot2.dataset.column = col;
      slot2.dataset.row = row;
      slot2.dataset.empty = String(!u);
      slot2.dataset.unitId = u ? String(u.id) : "";
      slotRefs.set(slotKey(team, col, row), slot2);
      slot2.classList.toggle("training-deploy-target", !u && team === myTeam() && tutorialTarget?.row === row && (tutorialTarget.col == null || tutorialTarget.col === col));
      renderBattleCardSlot(slot2, u, b.time, col, row, u ? battleCardAppearance(u.name, team === myTeam()) : null, u ? smoothProgress.get(u.id) : null);
      slot2.onclick = () => {
        if (pending) {
          chooseSlot(team, col, row);
          return;
        }
        if (u) {
          openCardDetail({ name: u.name, mods: u.mods, stats: { hp: b.stats[u.name]?.hp ?? u.maxHP, attack: u.baseAttack, interval: u.interval }, currentStats: { hp: u.hp, attack: u.baseAttack, interval: u.interval } }, { standardAppearance: team !== myTeam() });
          if (team === myTeam() && u.hp > 0) {
            const detail2 = document.getElementById("cardDetailPanel");
            if (detail2) {
              detail2.querySelector(".self-destruct-action")?.remove();
              const action = document.createElement("button");
              action.type = "button";
              action.className = "self-destruct-action";
              action.textContent = "\u81EA\u58CA\uFF0810\u79D2\u64A4\u53BB\u5F85\u3061\uFF09";
              action.onclick = () => askSelfDestruct(col, row);
              (detail2.querySelector(".card-detail-actions") || detail2).append(action);
            }
          }
        }
      };
      if (!slot2.isConnected) lane.append(slot2);
    }
    const signature = b.factory.hand.map((i) => i ? JSON.stringify(i) : "-").join("|");
    if (force || signature !== lastSignature) {
      lastSignature = signature;
      hand5.replaceChildren();
      b.factory.hand.forEach((item, i) => {
        const box = document.createElement("div");
        box.className = "combat-hand-cell";
        box.dataset.handSlot = i;
        if (item) {
          const card = makeCard(item, { compact: true, bindInteraction: false });
          card.setAttribute("aria-label", `${itemName(item)}\uFF1A\u30AF\u30EA\u30C3\u30AF\u3067\u8A73\u7D30\u3001\u30C9\u30E9\u30C3\u30B0\u3067\u4F7F\u7528`);
          wireDrag(card, item, i);
          box.append(card);
          const hint = document.createElement("small");
          hint.textContent = isUnit2(itemName(item)) ? "\u30C9\u30E9\u30C3\u30B0 \u2192 \u5473\u65B9\u30DE\u30B9" : "\u30C9\u30E9\u30C3\u30B0 \u2192 \u4E2D\u592E";
          box.append(hint);
        } else box.textContent = `${i + 1} \u7A7A`;
        hand5.append(box);
      });
    }
    message.textContent = pending ? `${pending.name}\uFF1A${pending.phase === "destination" ? "\u79FB\u52D5\u5148\u306E\u7A7A\u304D\u30DE\u30B9" : "\u5BFE\u8C61\uFF08\u307E\u305F\u306F\u5217\uFF09"}\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u30AD\u30E3\u30F3\u30BB\u30EB\u306F\u4E0B\u306E\u30DC\u30BF\u30F3\u3002` : Date.now() < noticeUntil ? notice : "\u30E6\u30CB\u30C3\u30C8\u306F\u5473\u65B9\u30DE\u30B9\u3078\u30C9\u30E9\u30C3\u30B0\uFF0F\u88DC\u52A9\u306F\u6226\u5834\u4E2D\u592E\u3078\u3002\u30AF\u30EA\u30C3\u30AF\u3067\u8A73\u7D30";
    element3.querySelector("#combatEvents").textContent = b.events.join(" / ");
    if (!threeContainer.hidden) threeView?.update();
  }
  __name(render2, "render");
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = "\u5BFE\u8C61\u9078\u629E\u3092\u53D6\u308A\u6D88\u3059";
  cancel.className = "combat-cancel-target";
  cancel.onclick = () => {
    pending = null;
    render2(true);
  };
  element3.querySelector(".combat-footer").prepend(cancel);
  function updateCancel() {
    cancel.hidden = !pending;
    displayPicker();
  }
  __name(updateCancel, "updateCancel");
  const originalRender = render2;
  return { animate, hasPendingSupport: /* @__PURE__ */ __name(() => !!pending, "hasPendingSupport"), pendingSupportPhase: /* @__PURE__ */ __name(() => pending?.phase ?? null, "pendingSupportPhase"), clearPendingSupport: /* @__PURE__ */ __name(() => {
    pending = null;
    render2(true);
    updateCancel();
  }, "clearPendingSupport"), resetInteraction: /* @__PURE__ */ __name(() => {
    resetVisuals();
    stopDrag();
    closeDestruct();
    pending = null;
    notice = "";
    noticeUntil = 0;
    render2(true);
    updateCancel();
  }, "resetInteraction"), render: /* @__PURE__ */ __name((force) => {
    originalRender(force);
    updateCancel();
  }, "render") };
}
__name(mountBattle, "mountBattle");

// src/ui-modal.js
function elem(tag, cls = "", text = "") {
  const node3 = document.createElement(tag);
  if (cls) node3.className = cls;
  if (text) node3.textContent = text;
  return node3;
}
__name(elem, "elem");
var modalClasses = ["shipping-modal", "facility-detail-modal", "factory-alert-modal"];
function createGameModal({ overlay: overlay2, panel: panel2, onReset = /* @__PURE__ */ __name(() => {
}, "onReset") }) {
  function close2() {
    overlay2.hidden = true;
    onReset();
    panel2.replaceChildren();
    panel2.classList.remove(...modalClasses);
  }
  __name(close2, "close");
  function open(title) {
    onReset();
    panel2.classList.remove(...modalClasses);
    panel2.replaceChildren();
    const bar = elem("div", "modal-heading");
    bar.append(elem("h2", "", title));
    const button3 = elem("button", "", "\xD7");
    button3.onclick = close2;
    bar.append(button3);
    panel2.append(bar);
    overlay2.hidden = false;
    return panel2;
  }
  __name(open, "open");
  overlay2.addEventListener("click", (event) => {
    if (event.target === overlay2) close2();
  });
  return { open, close: close2 };
}
__name(createGameModal, "createGameModal");

// src/factory-action-modals.js
var edges = [[0, 1], [1, 3], [2, 3], [0, 2]];
var colors = ["#1c686a", "#5a5791", "#866443", "#54734d"];
var handLabels = [[1, 2], [3, 4], [7, 8], [5, 6]];
var boundaryPositions = [["2", "1"], ["3", "2"], ["2", "3"], ["1", "2"]];
function groupsFromEdges(enabled) {
  const parent = [0, 1, 2, 3];
  function find(x) {
    while (parent[x] !== x) x = parent[x];
    return x;
  }
  __name(find, "find");
  for (let i = 0; i < 4; i++) {
    if (enabled[i]) {
      const [a8, b] = edges[i];
      parent[find(b)] = find(a8);
    }
  }
  const groups = /* @__PURE__ */ new Map();
  for (let i = 0; i < 4; i++) {
    const key4 = find(i);
    if (!groups.has(key4)) groups.set(key4, []);
    groups.get(key4).push(i);
  }
  return [...groups.values()];
}
__name(groupsFromEdges, "groupsFromEdges");
function createFactoryActionModals({
  state: state2,
  openModal,
  closeModal: closeModal2,
  commandError: commandError2,
  note: note2,
  onRemoved
}) {
  function confirmRemove2(x, y) {
    const building = buildingAt(state2, x, y);
    const belt = beltAt(state2, x, y);
    if (!building && !belt) {
      note2("\u64A4\u53BB\u5BFE\u8C61\u304C\u3042\u308A\u307E\u305B\u3093");
      return;
    }
    const root = openModal("\u64A4\u53BB\u306E\u78BA\u8A8D");
    const stock5 = building ? Object.entries(building.inventory).filter(([, n]) => n > 0).map(([key4, n]) => [decodeItem(key4).name, n]).map(([name, n]) => `${name} \xD7${n}`).join("\u3001") : "";
    root.append(elem("p", "", `${building ? catalog[building.kind].name : "\u30B3\u30F3\u30D9\u30A2"}\u3092\u64A4\u53BB\u3057\u307E\u3059\u3002\u5EFA\u7BC9\u8CC7\u6750\u306F\u8FD4\u9084\u3055\u308C\u307E\u305B\u3093\u3002`));
    if (stock5 || building?.output || belt?.item) {
      root.append(elem(
        "p",
        "warning",
        `\u6CE8\u610F\uFF1A\u5185\u90E8\u306E\u30A2\u30A4\u30C6\u30E0\u306F\u5931\u308F\u308C\u307E\u3059\u3002${stock5 || ""}${building?.output ? "\uFF0F\u5B8C\u6210\u54C1\u3042\u308A" : ""}${belt?.item ? "\uFF0F\u30D9\u30EB\u30C8\u4E0A\u306E\u30A2\u30A4\u30C6\u30E0\u3042\u308A" : ""}`
      ));
    }
    const row = elem("div", "modal-actions");
    const cancel = elem("button", "", "\u30AD\u30E3\u30F3\u30BB\u30EB");
    cancel.onclick = closeModal2;
    const yes = elem("button", "danger", "\u64A4\u53BB\u3059\u308B");
    yes.onclick = () => {
      note2(commandError2("REMOVE_AT", { x, y }) || "\u64A4\u53BB\u3057\u307E\u3057\u305F");
      onRemoved();
    };
    row.append(cancel, yes);
    root.append(row);
  }
  __name(confirmRemove2, "confirmRemove");
  function openShipping2() {
    const root = openModal("\u51FA\u8377\u533A\u753B\u306E\u8A2D\u5B9A");
    root.classList.add("shipping-modal");
    const scroll = elem("div", "shipping-content-scroll");
    root.append(scroll);
    scroll.append(elem("p", "muted", "\u5883\u754C\u7DDA\u3092\u30BF\u30C3\u30D7\u3057\u3066\u3001\u96A3\u63A5\u30DE\u30B9\u3092\u3064\u306A\u3050\uFF0F\u5206\u3051\u308B\u3002\u5404\u30DE\u30B9\u306F\u624B\u672D2\u67A0\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002"));
    const enabled = edges.map(([a8, b]) => state2.shippingGroups.some((g) => g.includes(a8) && g.includes(b)));
    const editor = elem("div", "shipping-editor");
    scroll.append(editor);
    function render2() {
      editor.replaceChildren();
      const groups = groupsFromEdges(enabled);
      for (let i = 0; i < 4; i++) {
        const group2 = groups.findIndex((z) => z.includes(i));
        const tile = elem("div", "ship-tile", `\u533A\u753B ${group2 + 1}`);
        tile.style.background = colors[group2];
        tile.append(elem("small", "", `\u624B\u672D ${handLabels[i].join("\u30FB")}`));
        tile.style.gridColumn = i % 2 === 0 ? "1" : "3";
        tile.style.gridRow = Math.floor(i / 2) * 2 + 1;
        editor.append(tile);
      }
      for (let i = 0; i < 4; i++) {
        const button3 = elem("button", "boundary" + (enabled[i] ? " joined" : " separated"), enabled[i] ? "\u3064\u306A\u3050" : "\u533A\u5207\u308B");
        button3.dataset.shippingEdge = i;
        button3.style.gridColumn = boundaryPositions[i][0];
        button3.style.gridRow = boundaryPositions[i][1];
        button3.onclick = () => {
          enabled[i] = !enabled[i];
          render2();
        };
        editor.append(button3);
      }
      scroll.querySelector(".shipping-summary")?.remove();
      scroll.append(elem(
        "p",
        "shipping-summary",
        `\u533A\u753B\u6570\uFF1A${groups.length} \uFF0F \u5BB9\u91CF\uFF1A${groups.map((g) => g.length * 2 + "\u679A").join("\u30FB")}`
      ));
    }
    __name(render2, "render");
    render2();
    const actions2 = elem("div", "modal-actions");
    const cancel = elem("button", "", "\u30AD\u30E3\u30F3\u30BB\u30EB");
    cancel.onclick = closeModal2;
    const save = elem("button", "primary", "\u3053\u306E\u533A\u753B\u3067\u6C7A\u5B9A");
    save.onclick = () => {
      const err = commandError2("SET_SHIPPING_GROUPS", { groups: groupsFromEdges(enabled) });
      if (err) note2(err);
      else {
        closeModal2();
        note2("\u51FA\u8377\u533A\u753B\u3092\u66F4\u65B0\u3057\u307E\u3057\u305F");
      }
    };
    actions2.append(cancel, save);
    root.append(actions2);
  }
  __name(openShipping2, "openShipping");
  return { confirmRemove: confirmRemove2, openShipping: openShipping2 };
}
__name(createFactoryActionModals, "createFactoryActionModals");

// src/facility-recipe-ui.js
function rankFacilityRecipes(building, list2 = recipes[building.kind] || []) {
  const score = /* @__PURE__ */ __name((recipe2) => recipe2.id === building.recipe ? 1e6 : Object.entries(recipe2.input).reduce((n, [name, qty]) => n + Math.min(inventoryCount(building, name), qty) / qty, 0) + (Object.entries(recipe2.input).every(([name, qty]) => inventoryCount(building, name) >= qty) ? 100 : 0), "score");
  return [...list2].sort((a8, b) => score(b) - score(a8) || list2.indexOf(a8) - list2.indexOf(b));
}
__name(rankFacilityRecipes, "rankFacilityRecipes");
function renderFacilityLeft({
  tabs,
  content,
  active: active2,
  setActive,
  getBuilding,
  getPreviewRecipeId,
  setPreviewRecipeId,
  renderBoth,
  commandError: commandError2
}) {
  const b = getBuilding();
  const kind = catalog[b.kind];
  const warehouse4 = b.kind.startsWith("warehouse");
  tabs.replaceChildren();
  content.replaceChildren();
  const availableTabs = kind.resource || kind.module || warehouse4 ? [["inventory", warehouse4 ? "\u5728\u5EAB\u4E00\u89A7" : kind.module ? "\u901A\u904E\u30AB\u30FC\u30C9" : "\u63A1\u96C6\u72B6\u6CC1"]] : [["recipes", "\u30EC\u30B7\u30D4\u9078\u629E"], ["inventory", "\u30A4\u30F3\u30D9\u30F3\u30C8\u30EA"]];
  for (const [key4, label] of availableTabs) {
    const tab = elem("button", active2 === key4 ? "active" : "", label);
    tab.onclick = () => {
      if (active2 !== key4) setActive(key4);
    };
    tabs.append(tab);
  }
  if (active2 === "inventory") {
    if (warehouse4) return;
    const stock5 = Object.entries(b.inventory).filter(([, n]) => n > 0).map(([key4, n]) => [decodeItem(key4), n]);
    if (!stock5.length) {
      content.append(elem("p", "muted", kind.resource ? "\u8CC7\u6E90\u3092\u63A1\u96C6\u3057\u3066\u5404\u8FBA\u306E\u30D9\u30EB\u30C8\u304B\u3089\u6392\u51FA\u3057\u307E\u3059" : kind.module ? "\u901A\u904E\u4E2D\u306E\u30AB\u30FC\u30C9\u306F\u30D9\u30EB\u30C8\u4E0A\u306B\u8868\u793A\u3055\u308C\u307E\u3059" : "\u5728\u5EAB\u306A\u3057"));
    }
    for (const [item, count3] of stock5) {
      const wrap = elem("div", "inventory-card");
      wrap.append(makeCard(item, { compact: true, onOpen: /* @__PURE__ */ __name(() => openCardDetail(item), "onOpen") }));
      wrap.append(elem("span", "inventory-quantity", `\xD7${count3}`));
      content.append(wrap);
    }
    if (b.output) {
      const wrap = elem("div", "inventory-card");
      wrap.append(
        makeCard(b.output, { compact: true, onOpen: /* @__PURE__ */ __name(() => openCardDetail(getBuilding().output), "onOpen") }),
        elem("span", "inventory-quantity", "\u5B8C\u6210\u54C1 \xD71")
      );
      content.append(wrap);
    }
    return;
  }
  const list2 = recipes[b.kind] || [];
  if (!list2.length) {
    content.append(elem("p", "muted", kind.resource ? "\u63A1\u96C6\u65BD\u8A2D\uFF1A\u8CC7\u6E90\u3092\u81EA\u52D5\u751F\u6210\u3057\u307E\u3059\u3002" : "\u30EC\u30B7\u30D4\u306F\u3042\u308A\u307E\u305B\u3093"));
    return;
  }
  const auto = elem("button", "recipe-auto-switch" + (b.mode === "auto" ? " active" : ""), "\u81EA\u52D5\u751F\u7523\u30E2\u30FC\u30C9");
  auto.onclick = () => {
    commandError2("SELECT_RECIPE", { buildingId: getBuilding().id, recipeId: "auto" });
    renderBoth();
  };
  content.append(auto);
  const gallery = elem("div", "recipe-card-grid");
  content.append(gallery);
  for (const r of rankFacilityRecipes(b, list2)) {
    const ready = Object.entries(r.input).every(([name, n]) => inventoryCount(b, name) >= n);
    const wrap = elem("div", "recipe-card-choice" + (getPreviewRecipeId() === r.id ? " selected" : "") + (b.recipe === r.id ? " configured" : "") + (ready ? " craftable" : ""));
    wrap.dataset.recipeId = r.id;
    const visual = makeCard(r.name, { onOpen: /* @__PURE__ */ __name(() => openCardDetail(r.name), "onOpen"), longPressOnly: true });
    wrap.append(visual);
    if (b.recipe === r.id) wrap.append(elem("small", "recipe-current", "\u8A2D\u5B9A\u4E2D"));
    else if (ready) wrap.append(elem("small", "recipe-status", "\u88FD\u9020\u53EF\u80FD"));
    else wrap.append(elem("small", "recipe-status", "\u7D20\u6750\u5F85\u3061"));
    const preview = /* @__PURE__ */ __name(() => {
      setPreviewRecipeId(r.id);
      renderBoth();
    }, "preview");
    visual.addEventListener("click", (event) => {
      event.stopPropagation();
      preview();
    });
    visual.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.stopImmediatePropagation();
        event.preventDefault();
        preview();
      }
    }, true);
    gallery.append(wrap);
  }
}
__name(renderFacilityLeft, "renderFacilityLeft");
function renderRecipeRight({
  right,
  top,
  info,
  getBuilding,
  getPreviewRecipeId,
  setPreviewRecipeId,
  renderBoth,
  commandError: commandError2,
  note: note2,
  isOnline,
  confirmRemove: confirmRemove2
}) {
  const b = getBuilding();
  right.classList.add("facility-recipe-right");
  const body = elem("div", "facility-recipe-body");
  right.append(body);
  const r = (recipes[b.kind] || []).find((z) => z.id === (getPreviewRecipeId() || b.recipe));
  const inputs = r ? Object.entries(r.input) : [];
  const isPreview = !!r && r.id !== b.recipe;
  const mats = elem("div", "materials");
  if (!inputs.length) mats.append(elem("p", "muted", "\u5FC5\u8981\u7D20\u6750\u306A\u3057"));
  for (const [name, n] of inputs) {
    const tile = elem("div", "material-tile");
    tile.append(makeCard(name, { compact: true, onOpen: /* @__PURE__ */ __name(() => openCardDetail(name), "onOpen") }));
    const count3 = elem("span", "material-number", `${inventoryCount(b, name)} / ${n}`);
    count3.dataset.material = name;
    count3.dataset.qty = n;
    tile.append(count3);
    mats.append(tile);
  }
  body.append(mats);
  const stopped = !!b.output || r && inputs.some(([key4, n]) => inventoryCount(b, key4) < n);
  body.append(elem("div", "production-arrow" + (stopped ? " blocked" : ""), stopped ? "\u2193  \xD7" : "\u2193"));
  const product = r?.name || b.output && itemName(b.output) || catalog[b.kind].resource || "\u672A\u9078\u629E";
  const pt = elem("div", "product-tile");
  if (product !== "\u672A\u9078\u629E") pt.append(makeCard(product, { compact: true, onOpen: /* @__PURE__ */ __name(() => openCardDetail(product), "onOpen") }));
  else pt.textContent = product;
  body.append(pt);
  const activeRecipe = (recipes[b.kind] || []).find((z) => z.id === b.recipe);
  const total = activeRecipe?.seconds ? activeRecipe.seconds * 100 : catalog[b.kind].resource ? 300 : 100;
  const current2 = catalog[b.kind].resource ? b.cycle * 100 : b.progress || 0;
  const pct = Math.max(0, Math.min(100, 100 * current2 / total));
  const gauge = elem("div", "production-gauge");
  gauge.style.setProperty("--pct", pct + "%");
  gauge.append(elem("span", "", `${Math.floor(pct)}%`));
  body.append(gauge);
  const detail2 = elem("div", "muted", `\u5B8C\u6210\u54C1\u4FDD\u6301 ${b.output ? "1 / 1" : "0 / 1"} \uFF0F ${pct.toFixed(0)}%`);
  body.append(detail2);
  const status2 = elem("p", "state-line", b.output ? "\u6392\u51FA\u53E3\u304C\u8A70\u307E\u3063\u3066\u3044\u307E\u3059" : stopped ? "\u7D20\u6750\u4E0D\u8DB3\u3067\u505C\u6B62\u4E2D" : "\u7A3C\u50CD\u4E2D\u307E\u305F\u306F\u5F85\u6A5F\u4E2D");
  body.append(status2);
  if (r) {
    const notice = elem("p", "recipe-preview-note", isPreview ? "\u30D7\u30EC\u30D3\u30E5\u30FC\u4E2D\uFF1A\u5B9F\u969B\u306E\u751F\u7523\u306F\u5909\u66F4\u3055\u308C\u3066\u3044\u307E\u305B\u3093" : b.mode === "auto" ? "\u81EA\u52D5\u751F\u7523\u4E2D\uFF1A\u624B\u52D5\u8A2D\u5B9A\u306B\u3059\u308B\u306B\u306F\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044" : "\u624B\u52D5\u78BA\u5B9A\u6E08\u307F\u306E\u30EC\u30B7\u30D4");
    body.prepend(notice);
    const confirm = elem("button", "recipe-confirm", isPreview || b.mode === "auto" ? "\u3053\u306E\u30EC\u30B7\u30D4\u3092\u78BA\u5B9A\u3059\u308B" : "\u73FE\u5728\u8A2D\u5B9A\u4E2D");
    confirm.type = "button";
    confirm.disabled = !isPreview && b.mode === "manual";
    confirm.onclick = () => {
      const err = commandError2("SELECT_RECIPE", { buildingId: getBuilding().id, recipeId: r.id });
      if (err) {
        note2(err);
        return;
      }
      setPreviewRecipeId(r.id);
      if (isOnline()) {
        note2(r.name + " \u306E\u5909\u66F4\u547D\u4EE4\u3092\u9001\u4FE1\u3057\u307E\u3057\u305F\u3002\u30B5\u30FC\u30D0\u30FC\u53CD\u6620\u3092\u5F85\u6A5F\u4E2D");
        return;
      }
      renderBoth();
      note2(r.name + " \u3092\u751F\u7523\u30EC\u30B7\u30D4\u306B\u8A2D\u5B9A\u3057\u307E\u3057\u305F");
    };
    top.querySelector(".facility-selected-recipe").textContent = "\u9078\u629E\u4E2D\uFF1A" + r.name;
    top.insertBefore(confirm, info);
  }
  const foot = elem("div", "facility-footer");
  const removeButton = elem("button", "danger", "\u25A4 \u65BD\u8A2D\u3092\u64A4\u53BB");
  removeButton.onclick = () => {
    const current3 = getBuilding();
    confirmRemove2(current3.x, current3.y);
  };
  foot.append(removeButton);
  body.append(foot);
  return { building: b, gauge, detail: detail2, status: status2, materials: mats };
}
__name(renderRecipeRight, "renderRecipeRight");

// src/selection-popup.js
function selectionPopup(cls, choices, value) {
  const root = document.createElement("div");
  root.className = cls + " game-picker";
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "game-picker-trigger";
  trigger.setAttribute("aria-expanded", "false");
  const list2 = document.createElement("div");
  list2.className = "game-picker-options";
  list2.hidden = true;
  let current2 = value;
  const refresh = /* @__PURE__ */ __name(() => {
    trigger.textContent = (choices.find(([v]) => v === current2)?.[1] || "\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044") + " \u25BE";
    for (const b of list2.children) b.setAttribute("aria-pressed", String(b.dataset.value === current2));
  }, "refresh");
  const close2 = /* @__PURE__ */ __name(() => {
    list2.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  }, "close");
  Object.defineProperty(root, "value", { get: /* @__PURE__ */ __name(() => current2, "get"), set: /* @__PURE__ */ __name((v) => {
    current2 = v;
    refresh();
  }, "set") });
  trigger.onclick = () => {
    list2.hidden = !list2.hidden;
    trigger.setAttribute("aria-expanded", String(!list2.hidden));
    if (!list2.hidden) list2.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  for (const [v, label] of choices) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.value = v;
    b.textContent = label;
    b.onclick = () => {
      root.value = v;
      close2();
      root.onchange?.();
    };
    list2.append(b);
  }
  root.addEventListener("keydown", (e2) => {
    if (e2.key === "Escape") {
      close2();
      trigger.focus();
    }
  });
  root.append(trigger, list2);
  refresh();
  return root;
}
__name(selectionPopup, "selectionPopup");

// src/warehouse-inventory-ui.js
var elem2 = /* @__PURE__ */ __name((tag, cls, text = "") => {
  const node3 = document.createElement(tag);
  node3.className = cls;
  node3.textContent = text;
  return node3;
}, "elem");
function mountWarehouseInventory(inventoryRoot, b, { selectName, openDetail = openCardDetail, createCard = makeCard, getBuilding = /* @__PURE__ */ __name(() => b, "getBuilding"), isSelecting = /* @__PURE__ */ __name(() => false, "isSelecting") }) {
  const stockArea = elem2("div", "warehouse-stock-list");
  inventoryRoot.replaceChildren(stockArea);
  const cardGrid = elem2("div", "warehouse-stock-grid");
  const empty = elem2("p", "muted", "\u73FE\u5728\u306E\u5728\u5EAB\u306F\u3042\u308A\u307E\u305B\u3093");
  const stockHint = elem2("p", "muted", "");
  stockArea.append(cardGrid, empty, stockHint);
  const rows = /* @__PURE__ */ new Map();
  function renderStock() {
    const current2 = getBuilding();
    const stock5 = warehouseStock(current2), keys = new Set(stock5.map((entry) => entry.key));
    for (const [key4, row] of rows) {
      if (!keys.has(key4)) {
        row.wrap.remove();
        rows.delete(key4);
      }
    }
    for (const entry of stock5) {
      const item = entry.item;
      let row = rows.get(entry.key);
      if (!row) {
        const wrap = elem2("div", "inventory-card warehouse-stock-item");
        wrap.dataset.warehouseName = item.name;
        wrap.dataset.warehouseMods = [...item.mods || []].sort().join(",");
        const visual = createCard(item, { compact: true, longPressOnly: true, onOpen: /* @__PURE__ */ __name(() => openDetail(item), "onOpen") });
        const quantity = elem2("span", "inventory-quantity", "");
        const marker = elem2("small", "warehouse-stock-selected", "\u51FA\u8377\u5BFE\u8C61");
        const activate = /* @__PURE__ */ __name(() => {
          const current3 = getBuilding();
          if (!isSelecting()) {
            openDetail(item);
            return;
          }
          if (selectName(item.name)) renderStock();
        }, "activate");
        visual.addEventListener("click", activate);
        visual.addEventListener("keydown", (event) => {
          if (isSelecting() && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            event.stopImmediatePropagation();
            activate();
          }
        }, true);
        wrap.append(visual, quantity, marker);
        cardGrid.append(wrap);
        row = { wrap, visual, quantity, marker };
        rows.set(entry.key, row);
      }
      const selecting = isSelecting(), selected2 = current2.warehouseMode === "name" && current2.warehouseFilter === item.name;
      row.wrap.classList.toggle("selectable", selecting);
      row.wrap.classList.toggle("selected", selected2);
      row.quantity.textContent = `\xD7${entry.count}`;
      row.marker.hidden = !selected2;
      row.visual.setAttribute("aria-label", selecting ? `${item.name} \u3092\u51FA\u8377\u5BFE\u8C61\u306B\u8A2D\u5B9A\uFF08\u9577\u62BC\u3057\u3067\u8A73\u7D30\uFF09` : `${item.name} \u306E\u8A73\u7D30\u3092\u958B\u304F`);
    }
    empty.hidden = stock5.length > 0;
    stockHint.textContent = isSelecting() ? "\u30AB\u30FC\u30C9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u51FA\u8377\u5BFE\u8C61\u3092\u9078\u629E\u3002\u9577\u62BC\u3057\u3067\u8A73\u7D30\u3092\u8868\u793A\u3002" : "\u30AB\u30FC\u30C9\u3092\u30BF\u30C3\u30D7\u307E\u305F\u306F\u9577\u62BC\u3057\u3059\u308B\u3068\u8A73\u7D30\u3092\u8868\u793A\u3057\u307E\u3059\u3002";
  }
  __name(renderStock, "renderStock");
  return renderStock;
}
__name(mountWarehouseInventory, "mountWarehouseInventory");

// src/warehouse-settings-ui.js
var elem3 = /* @__PURE__ */ __name((tag, cls, text = "") => {
  const node3 = document.createElement(tag);
  node3.className = cls;
  node3.textContent = text;
  return node3;
}, "elem");
function warehouseInputs(root, b, inventoryRoot, getBuilding, { commandError: commandError2, note: note2 = /* @__PURE__ */ __name(() => {
}, "note") }) {
  const options = elem3("div", "warehouse-settings");
  const title = elem3("div", "warehouse-current");
  const format = /* @__PURE__ */ __name(() => warehouseModeLabel(b.warehouseMode, b.warehouseFilter), "format");
  const current2 = elem3("strong", "", format());
  title.append(elem3("span", "", "\u73FE\u5728\u306E\u51FA\u8377\u8A2D\u5B9A"), current2);
  options.append(title);
  const choices = [["random", "\u3059\u3079\u3066\u51FA\u8377"], ["type", "\u7A2E\u985E\u3067\u6307\u5B9A"], ["name", "\u30AB\u30FC\u30C9\u540D\u3067\u6307\u5B9A"], ["paused", "\u51FA\u8377\u505C\u6B62"]];
  if (b.warehouseMode === "tag") choices.push(["tag", "\u65E7\u30BF\u30B0\u6307\u5B9A\uFF08\u4FDD\u5B58\u6E08\u307F\uFF09"]);
  const select = selectionPopup("warehouse-mode-select", choices, b.warehouseMode);
  const selectLabel = elem3("label", "warehouse-setting-label", "\u51FA\u8377\u65B9\u5F0F");
  selectLabel.append(select);
  options.append(selectLabel);
  const filterArea = elem3("div", "warehouse-filter-area");
  options.append(filterArea);
  let selecting = false;
  const draftName = /* @__PURE__ */ __name(() => select.value === "name", "draftName");
  const apply = /* @__PURE__ */ __name((mode, filter = "") => {
    const error = commandError2("SET_WAREHOUSE", { buildingId: b.id, mode, filter });
    if (error) {
      selecting = false;
      select.value = b.warehouseMode;
      renderFilter();
      renderStock();
      note2(error);
      return false;
    }
    current2.textContent = format();
    return true;
  }, "apply");
  const renderStock = mountWarehouseInventory(inventoryRoot, b, {
    getBuilding,
    isSelecting: /* @__PURE__ */ __name(() => selecting, "isSelecting"),
    selectName: /* @__PURE__ */ __name((name) => {
      if (!selecting) return false;
      if (b.warehouseMode === "name" && b.warehouseFilter === name || apply("name", name)) {
        selecting = false;
        select.value = "name";
        renderFilter();
        return true;
      }
      return false;
    }, "selectName")
  });
  function renderFilter() {
    filterArea.replaceChildren();
    if (draftName()) {
      const hint = elem3("p", "muted", selecting ? "\u5DE6\u5074\u306E\u30AB\u30FC\u30C9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u51FA\u8377\u5BFE\u8C61\u3092\u78BA\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002" : "\u30AB\u30FC\u30C9\u3092\u9078\u629E\u3059\u308B\u307E\u3067\u73FE\u5728\u306E\u51FA\u8377\u8A2D\u5B9A\u306F\u7DAD\u6301\u3055\u308C\u307E\u3059\u3002");
      const pick = elem3("button", "warehouse-name-pick", selecting ? "\u9078\u629E\u3092\u30AD\u30E3\u30F3\u30BB\u30EB" : "\u30AB\u30FC\u30C9\u3092\u9078\u629E");
      pick.setAttribute("aria-pressed", String(selecting));
      pick.onclick = () => {
        selecting = !selecting;
        renderFilter();
        renderStock();
      };
      filterArea.append(pick, hint);
    } else if (b.warehouseMode === "type") {
      const type = selectionPopup("warehouse-type-select", WAREHOUSE_TYPES.map(({ id, label: label2 }) => [id, label2]), b.warehouseFilter || "unit");
      type.onchange = () => {
        if (apply("type", type.value)) renderStock();
      };
      const label = elem3("label", "warehouse-setting-label", "\u51FA\u8377\u3059\u308B\u7A2E\u985E");
      label.append(type);
      filterArea.append(label);
    } else if (b.warehouseMode === "paused") {
      filterArea.append(elem3("p", "muted", "\u51FA\u8377\u306F\u505C\u6B62\u3057\u3066\u3044\u307E\u3059\u3002\u5728\u5EAB\u306E\u642C\u5165\u306F\u7D99\u7D9A\u3057\u307E\u3059\u3002"));
      const resume = elem3("button", "warehouse-resume", "\u524D\u306E\u6761\u4EF6\u3067\u51FA\u8377\u518D\u958B");
      resume.onclick = () => {
        const mode = b.warehouseResumeMode || "random";
        const filter = b.warehouseResumeFilter || "";
        if (apply(mode, filter)) {
          select.value = mode;
          renderFilter();
          renderStock();
        }
      };
      filterArea.append(resume);
    } else if (b.warehouseMode === "tag") {
      filterArea.append(elem3("p", "muted", `\u4EE5\u524D\u306E\u8A2D\u5B9A\u300C${b.warehouseFilter}\u300D\u304C\u6709\u52B9\u3067\u3059\u3002\u65B0\u3057\u3044\u51FA\u8377\u65B9\u5F0F\u3078\u5909\u66F4\u3067\u304D\u307E\u3059\u3002`));
    }
  }
  __name(renderFilter, "renderFilter");
  select.onchange = () => {
    const mode = select.value;
    selecting = false;
    if (mode === "name") {
      renderFilter();
      renderStock();
      return;
    } else if (mode === "type") {
      if (!apply("type", b.warehouseMode === "type" ? b.warehouseFilter : "unit")) return;
    } else if (!apply(mode, mode === "tag" ? b.warehouseFilter : "")) return;
    renderFilter();
    renderStock();
  };
  renderFilter();
  renderStock();
  root.append(options);
  renderStock.isSelecting = () => selecting;
  renderStock.isNameDraft = draftName;
  return renderStock;
}
__name(warehouseInputs, "warehouseInputs");

// src/facility-special-ui.js
function appendRemove(right, getBuilding, confirmRemove2) {
  const foot = elem("div", "facility-footer");
  const button3 = elem("button", "danger", "\u65BD\u8A2D\u3092\u64A4\u53BB");
  button3.onclick = () => {
    const b = getBuilding();
    confirmRemove2(b.x, b.y);
  };
  foot.append(button3);
  right.append(foot);
}
__name(appendRemove, "appendRemove");
function appendProgress(right, detailText, statusText) {
  const gauge = elem("div", "production-gauge");
  gauge.append(elem("span", "", "0%"));
  right.append(gauge);
  const detail2 = elem("div", "muted", detailText);
  right.append(detail2);
  const status2 = elem("p", "state-line", statusText);
  right.append(status2);
  return { gauge, detail: detail2, status: status2 };
}
__name(appendProgress, "appendProgress");
function renderWarehouseFacility({ right, content, getBuilding, commandError: commandError2, note: note2, confirmRemove: confirmRemove2 }) {
  const b = getBuilding();
  const stock5 = warehouseStock(b);
  right.append(elem("h3", "", "\u51FA\u8377\u65B9\u6CD5"));
  const refreshWarehouseStock = warehouseInputs(right, b, content, getBuilding, { commandError: commandError2, note: note2 });
  const capacityLine = elem(
    "p",
    "muted",
    `\u4FDD\u7BA1 ${stock5.reduce((n, x) => n + x.count, 0)} / ${FACTORY_ECONOMY.warehouseCapacity[b.kind]}\u679A`
  );
  right.append(capacityLine);
  const progress = appendProgress(right, "\u6B21\u306E\u51FA\u8377\u307E\u3067", "\u51FA\u8377\u5F85\u6A5F\u4E2D");
  appendRemove(right, getBuilding, confirmRemove2);
  return {
    building: b,
    ...progress,
    warehouse: true,
    refreshWarehouseStock,
    capacityLine
  };
}
__name(renderWarehouseFacility, "renderWarehouseFacility");
function renderModuleFacility({ right, left, getBuilding, confirmRemove: confirmRemove2 }) {
  const b = getBuilding();
  const mod = catalog[b.kind].module;
  const label = {
    attack: "\u653B\u6483\u529B +20%",
    hp: "\u6700\u5927HP +20%",
    reload: "\u30EA\u30ED\u30FC\u30C9\u6642\u9593\u77ED\u7E2E\uFF08\u901F\u5EA6+20%\uFF09"
  }[mod];
  left.replaceChildren();
  left.append(
    elem("h3", "", "\u5F37\u5316\u5185\u5BB9"),
    elem("p", "", label),
    elem("p", "muted", "\u30E6\u30CB\u30C3\u30C8\u30AB\u30FC\u30C9\u3060\u3051\u3092\u5F37\u5316\u3002\u540C\u7A2E\u306E\u5F37\u5316\u306F\u91CD\u8907\u3057\u307E\u305B\u3093\u3002\u307B\u304B\u306E\u30AB\u30FC\u30C9\u306F\u305D\u306E\u307E\u307E\u642C\u9001\u3057\u307E\u3059\u3002")
  );
  const mat = elem("div", "materials");
  right.append(mat);
  function renderModuleCards() {
    const current2 = getBuilding();
    mat.replaceChildren();
    const item = current2.moduleInput || warehouseStock(current2)[0]?.item;
    if (item) mat.append(makeCard(item, { compact: true, onOpen: /* @__PURE__ */ __name(() => openCardDetail(item), "onOpen") }));
    else mat.append(elem("p", "muted", "\u642C\u5165\u5F85\u3061"));
    mat.append(elem("div", "production-arrow", "\u2192"));
    const result2 = current2.output || current2.moduleResult;
    if (result2) mat.append(makeCard(result2, { compact: true, onOpen: /* @__PURE__ */ __name(() => openCardDetail(result2), "onOpen") }));
    else mat.append(elem("p", "muted", "\u52A0\u5DE5\u5F8C\u30AB\u30FC\u30C9"));
  }
  __name(renderModuleCards, "renderModuleCards");
  renderModuleCards();
  const progress = appendProgress(right, "\u52A0\u5DE5\u5F85\u3061", "\u642C\u5165\u5F85\u3061");
  appendRemove(right, getBuilding, confirmRemove2);
  return {
    building: b,
    ...progress,
    module: true,
    renderModuleCards,
    lastModuleKey: ""
  };
}
__name(renderModuleFacility, "renderModuleFacility");

// src/factory-diagnostics-ui.js
var icons = { warning: "!", critical: "!", paused: "\u2161", waiting: "\u2026" };
function updateBoardWarnings(cells, state2, results, alerts = []) {
  const markers = /* @__PURE__ */ new Map();
  for (const b of state2.buildings) {
    const r = results.get(b.id);
    if (!r?.visible) continue;
    const [w] = footprint(b.kind, b.rotation);
    markers.set(b.y * SIZE + b.x + w - 1, r);
  }
  for (const g of inspectHand(state2).groups) if (g.full) for (const c of g.cells) markers.set((SHIP_Y + Math.floor(c / 2)) * SIZE + SHIP_X + c % 2, { level: "critical", label: "\u51FA\u8377\u533A\u753B\u306E\u624B\u672D\u304C\u6E80\u676F" });
  for (const r of alerts) if (r.key.startsWith("belt:")) markers.set(r.y * SIZE + r.x, r);
  cells.forEach((cell2, i) => {
    const r = markers.get(i), level = r?.level || "", symbol = r ? icons[level] : "";
    if (cell2.dataset.diagnostic !== level) cell2.dataset.diagnostic = level;
    if (cell2.dataset.diagnosticSymbol !== symbol) cell2.dataset.diagnosticSymbol = symbol;
  });
}
__name(updateBoardWarnings, "updateBoardWarnings");
function updateHandIndicator(el, state2) {
  if (!el) return;
  const h = inspectHand(state2), partial = h.groups.some((g) => g.full);
  const text = `\u624B\u672D ${h.count}/${h.capacity}${h.full ? " \u6E80\u676F" : partial ? " \u4E00\u90E8\u6E80\u676F" : ""}`;
  if (el.textContent !== text) el.textContent = text;
  el.dataset.full = String(h.full || partial);
  el.title = h.groups.map((g) => `\u533A\u753B${g.index + 1}: ${g.count}/${g.capacity}`).join("\u30FB");
}
__name(updateHandIndicator, "updateHandIndicator");
function updateFacilityDiagnostic(el, r) {
  if (!el || !r) return;
  const text = `${r.label}${r.detail ? " \u2014 " + r.detail : ""}`;
  if (el.textContent !== text) el.textContent = text;
  el.dataset.level = r.level || "";
}
__name(updateFacilityDiagnostic, "updateFacilityDiagnostic");

// src/facility-live-ui.js
function updateFacilityLive(view, state2, factoryDiagnostics2) {
  if (!view?.gauge) return;
  const b = state2.buildings.find((x) => x.id === view.building.id);
  if (!b) return;
  view.building = b;
  let total = 100;
  let progress = b.progress || 0;
  let description = "";
  if (view.warehouse) {
    const signature = JSON.stringify(b.inventory);
    if (view.lastStockSignature !== signature) {
      view.lastStockSignature = signature;
      view.refreshWarehouseStock?.();
    }
    const paused = b.warehouseMode === "paused";
    const delay = FACTORY_ECONOMY.warehouseDispatchSeconds[b.warehouseMode] || 1;
    total = delay * 100;
    progress = paused ? 0 : Math.min(total, (b.warehouseClock || 0) * 100);
    description = paused ? "\u51FA\u8377\u505C\u6B62\u4E2D\uFF08\u642C\u5165\u306F\u7D99\u7D9A\uFF09" : b.warehouseCool > 0 ? `\u8A2D\u5B9A\u5909\u66F4\u5F85\u3061 ${b.warehouseCool.toFixed(1)}\u79D2` : `\u6B21\u306E\u51FA\u8377\u307E\u3067\u7D04 ${Math.max(0, delay - (b.warehouseClock || 0)).toFixed(1)}\u79D2`;
  } else if (view.module) {
    total = FACTORY_ECONOMY.moduleProcessingWork;
    progress = b.progress || 0;
    const stopped = !Object.values(b.inventory).some((n) => n > 0) || !!b.output;
    description = b.output ? "\u642C\u51FA\u5F85\u3061" : stopped ? "\u642C\u5165\u5F85\u3061" : `\u5F37\u5316\u5B8C\u4E86\u307E\u3067\u7D04 ${Math.max(0, (total - progress) / 100).toFixed(1)}\u79D2`;
    const key4 = JSON.stringify([b.output, b.moduleInput, b.moduleResult, Object.keys(b.inventory)]);
    if (view.lastModuleKey !== key4) {
      view.lastModuleKey = key4;
      view.renderModuleCards();
    }
  } else {
    const r = (recipes[b.kind] || []).find((x) => x.id === b.recipe);
    total = (r?.seconds || (catalog[b.kind].resource ? FACTORY_ECONOMY.miningCycleSeconds : 1)) * FACTORY_ECONOMY.progressUnitsPerSecond;
    progress = catalog[b.kind].resource ? (b.cycle || 0) * 100 : b.progress || 0;
    const missing = r && Object.entries(r.input).some(([name, qty]) => inventoryCount(b, name) < qty);
    description = b.output ? "\u6392\u51FA\u53E3\u304C\u8A70\u307E\u3063\u3066\u3044\u307E\u3059" : missing ? "\u7D20\u6750\u4E0D\u8DB3\u3067\u505C\u6B62\u4E2D" : `\u6B8B\u308A\u7D04 ${Math.max(0, (total - progress) / 100).toFixed(1)}\u79D2`;
    for (const tile of view.materials?.children || []) {
      const span = tile.querySelector(".material-number");
      if (span) span.textContent = `${inventoryCount(b, span.dataset.material)} / ${span.dataset.qty}`;
    }
  }
  const pct = Math.max(0, Math.min(100, 100 * progress / total));
  view.gauge.style.setProperty("--pct", pct + "%");
  view.gauge.firstElementChild.textContent = `${Math.floor(pct)}%`;
  const diagnosis = inspectFacility(b, new Map(state2.belts.map((t) => [`${t.x},${t.y}`, t])));
  if (view.capacityLine) view.capacityLine.textContent = `\u4FDD\u7BA1 ${diagnosis.count} / ${diagnosis.capacity}\u679A`;
  const operational = diagnosis.dispatch || diagnosis;
  view.detail.textContent = operational.code === "normal" && ["\u88FD\u9020\u4E2D", "\u63A1\u96C6\u4E2D", "\u52A0\u5DE5\u4E2D", "\u51FA\u8377\u5F85\u6A5F\u4E2D"].includes(operational.label) ? description : operational.label;
  const traced = factoryDiagnostics2.sample(state2).get(b.id);
  updateFacilityDiagnostic(view.status, traced?.roots && traced.code === diagnosis.code ? { ...diagnosis, detail: traced.detail, level: traced.level } : diagnosis);
  view.gauge.classList.toggle(
    "is-stopped",
    operational.code !== "normal" || ["\u642C\u5165\u5F85\u3061", "\u51FA\u8377\u5BFE\u8C61\u306A\u3057", "\u8A2D\u5B9A\u5909\u66F4\u5F85\u3061"].includes(operational.label)
  );
}
__name(updateFacilityLive, "updateFacilityLive");

// src/facility-detail-ui.js
function createFacilityDetails({
  state: state2,
  overlay: overlay2,
  openModal,
  commandError: commandError2,
  note: note2,
  isOnline,
  confirmRemove: confirmRemove2,
  factoryDiagnostics: factoryDiagnostics2
}) {
  let live = null;
  let refreshCurrent = null;
  function clear() {
    live = null;
    refreshCurrent = null;
  }
  __name(clear, "clear");
  function open(x, y) {
    let b = buildingAt(state2, x, y);
    if (!b) return;
    let previewRecipeId = b.recipe;
    const root = openModal(catalog[b.kind].name);
    root.classList.add("facility-detail-modal");
    live = { building: b };
    const layout = elem("div", "facility-layout");
    const left = elem("div", "facility-left");
    const right = elem("div", "facility-right");
    layout.append(left, right);
    root.append(layout);
    const tabs = elem("div", "facility-tabs");
    const content = elem("div", "facility-content");
    left.append(tabs, content);
    let active2 = b.kind.startsWith("warehouse") || catalog[b.kind].resource || catalog[b.kind].module ? "inventory" : "recipes";
    const context = {
      getBuilding: /* @__PURE__ */ __name(() => b, "getBuilding"),
      getPreviewRecipeId: /* @__PURE__ */ __name(() => previewRecipeId, "getPreviewRecipeId"),
      setPreviewRecipeId: /* @__PURE__ */ __name((id) => {
        previewRecipeId = id;
      }, "setPreviewRecipeId"),
      renderBoth,
      commandError: commandError2,
      note: note2,
      isOnline,
      confirmRemove: confirmRemove2
    };
    function renderLeft() {
      renderFacilityLeft({
        ...context,
        tabs,
        content,
        active: active2,
        setActive: /* @__PURE__ */ __name((key4) => {
          active2 = key4;
          renderLeft();
        }, "setActive")
      });
    }
    __name(renderLeft, "renderLeft");
    function renderRight() {
      right.replaceChildren();
      const top = elem("div", "facility-right-top");
      top.append(elem("strong", "facility-selected-recipe", "\u73FE\u5728\u306E\u751F\u7523"));
      const info = elem("button", "info-button", "\u24D8");
      info.onclick = () => openFacilityHelp(b.kind);
      top.append(info);
      right.append(top);
      if (b.kind.startsWith("warehouse")) {
        live = renderWarehouseFacility({ ...context, right, content });
      } else if (catalog[b.kind].module) {
        live = renderModuleFacility({ ...context, right, left });
      } else {
        live = renderRecipeRight({ ...context, right, top, info });
      }
    }
    __name(renderRight, "renderRight");
    function renderBoth() {
      renderLeft();
      renderRight();
    }
    __name(renderBoth, "renderBoth");
    renderBoth();
    const facilityId = b.id;
    refreshCurrent = /* @__PURE__ */ __name(() => {
      if (overlay2.hidden) return;
      const latest = state2.buildings.find((x2) => x2.id === facilityId);
      if (!latest) {
        clear();
        return;
      }
      const previousRecipe = b.recipe;
      const previousMode = b.mode;
      const previousWarehouse = b.warehouseMode;
      const previousFilter = b.warehouseFilter;
      const previousInventory = JSON.stringify(b.inventory);
      const previousOutput = JSON.stringify(b.output);
      b = latest;
      if (live) live.building = latest;
      const recipeChanged = previousRecipe !== b.recipe || previousMode !== b.mode;
      const warehouseChanged = previousWarehouse !== b.warehouseMode || previousFilter !== b.warehouseFilter;
      if (recipeChanged) {
        const scroll = content.scrollTop;
        renderBoth();
        content.scrollTop = scroll;
      } else if (warehouseChanged && b.kind.startsWith("warehouse")) {
        renderRight();
      } else if (previousInventory !== JSON.stringify(b.inventory) || previousOutput !== JSON.stringify(b.output)) {
        if (b.kind.startsWith("warehouse")) live?.refreshWarehouseStock?.();
        if (active2 === "inventory" && !b.kind.startsWith("warehouse")) {
          const scroll = content.scrollTop;
          renderLeft();
          content.scrollTop = scroll;
        }
      }
    }, "refreshCurrent");
  }
  __name(open, "open");
  function refresh() {
    refreshCurrent?.();
  }
  __name(refresh, "refresh");
  function updateLive() {
    if (!overlay2.hidden) updateFacilityLive(live, state2, factoryDiagnostics2);
  }
  __name(updateLive, "updateLive");
  function getTutorialState() {
    return {
      facilityId: live?.building?.id,
      warehouseSelecting: !!live?.refreshWarehouseStock?.isSelecting?.(),
      warehouseNameDraft: !!live?.refreshWarehouseStock?.isNameDraft?.()
    };
  }
  __name(getTutorialState, "getTutorialState");
  return { open, clear, refresh, updateLive, getTutorialState };
}
__name(createFacilityDetails, "createFacilityDetails");

// src/factory-direction-ui.js
var sides = ["right", "bottom", "left", "top"];
var arrows = {
  top: { out: "\u2191", in: "\u2193" },
  bottom: { out: "\u2193", in: "\u2191" },
  left: { out: "\u2190", in: "\u2192" },
  right: { out: "\u2192", in: "\u2190" }
};
function directionMarkers(kind, rotation) {
  const building = catalog[kind];
  if (!building) return [];
  const out = sides[(rotation % 4 + 4) % 4];
  const opposite = sides[(rotation + 2) % 4];
  const warehouse4 = kind.startsWith("warehouse");
  return sides.flatMap((side) => {
    const type = building.resource ? "out" : warehouse4 ? side === out ? "out" : "in" : side === out ? "out" : side === opposite ? "in" : null;
    return type ? [{ side, type, arrow: arrows[side][type] }] : [];
  });
}
__name(directionMarkers, "directionMarkers");
function createDirectionOverlayRenderer(board, cells) {
  let signature = null;
  function appendOverlay(kind, x, y, rotation, preview) {
    if (!catalog[kind]) return;
    const [w, h] = footprint(kind, rotation);
    if (x < 0 || y < 0 || x + w > SIZE || y + h > SIZE) return;
    const first = cells[y * SIZE + x];
    const last = cells[(y + h - 1) * SIZE + x + w - 1];
    if (!first || !last) return;
    const overlay2 = document.createElement("div");
    overlay2.className = "facility-direction-overlay" + (preview ? " direction-preview" : "");
    overlay2.style.position = "absolute";
    overlay2.style.left = first.offsetLeft + "px";
    overlay2.style.top = first.offsetTop + "px";
    overlay2.style.width = last.offsetLeft + last.offsetWidth - first.offsetLeft + "px";
    overlay2.style.height = last.offsetTop + last.offsetHeight - first.offsetTop + "px";
    for (const { side, type, arrow } of directionMarkers(kind, rotation)) {
      const marker = document.createElement("span");
      marker.className = `direction-marker ${side} ${type}`;
      marker.textContent = arrow;
      overlay2.append(marker);
    }
    board.append(overlay2);
  }
  __name(appendOverlay, "appendOverlay");
  function draw2(state2, view) {
    const { pending, tool, kind } = view;
    const directionKey = state2.buildings.map((b) => `${b.id}:${b.kind}:${b.x},${b.y},${b.rotation}`).join(";") + (pending && tool === "build" ? `|preview:${kind}:${pending.x},${pending.y},${state2.rotation}` : "");
    if (directionKey !== signature || state2.buildings.length > 0 && !board.querySelector(".facility-direction-overlay")) {
      board.querySelectorAll(".facility-direction-overlay").forEach((el) => el.remove());
      for (const b of state2.buildings) appendOverlay(b.kind, b.x, b.y, b.rotation, false);
      if (pending && tool === "build") appendOverlay(kind, pending.x, pending.y, state2.rotation, true);
      signature = directionKey;
    }
  }
  __name(draw2, "draw");
  return { draw: draw2, invalidate: /* @__PURE__ */ __name(() => {
    signature = null;
  }, "invalidate") };
}
__name(createDirectionOverlayRenderer, "createDirectionOverlayRenderer");

// src/factory-board-renderer.js
var zoneSymbols = { iron: "\u9244", copper: "\u9285", oil: "\u6CB9", chem: "\u5316" };
var moduleSymbols = { moduleAttack: "\u2694", moduleHP: "\u2665", moduleReload: "\u21BB" };
var arrows2 = { "1,0": "\u2192", "-1,0": "\u2190", "0,1": "\u2193", "0,-1": "\u2191" };
var keyAt = /* @__PURE__ */ __name((x, y) => `${x},${y}`, "keyAt");
var at4 = /* @__PURE__ */ __name((point, x, y) => point?.x === x && point?.y === y, "at");
function createBoardCells(board) {
  const cells = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const cell2 = document.createElement("button");
      cell2.className = "cell";
      cell2.type = "button";
      cell2.title = `${x},${y}`;
      board.append(cell2);
      cells.push(cell2);
    }
  }
  return cells;
}
__name(createBoardCells, "createBoardCells");
function buildBoardLookup(state2) {
  const buildings2 = /* @__PURE__ */ new Map();
  const belts = new Map(state2.belts.map((b) => [keyAt(b.x, b.y), b]));
  const beltIds = /* @__PURE__ */ new Map();
  for (const belt of state2.belts) if (!beltIds.has(belt.id)) beltIds.set(belt.id, belt);
  for (const b of state2.buildings) {
    const [w, h] = footprint(b.kind, b.rotation);
    for (let y = b.y; y < b.y + h; y++) {
      for (let x = b.x; x < b.x + w; x++) buildings2.set(keyAt(x, y), b);
    }
  }
  return { buildings: buildings2, belts, beltIds };
}
__name(buildBoardLookup, "buildBoardLookup");
function boardPreview(view, rotation) {
  const { pending, tool, kind, beltStart, beltHover } = view;
  const building = pending && tool === "build" ? footprint(kind, rotation) : null;
  const straight = beltStart && beltHover && (beltStart.x === beltHover.x || beltStart.y === beltHover.y);
  const belt = straight ? {
    minX: Math.min(beltStart.x, beltHover.x),
    maxX: Math.max(beltStart.x, beltHover.x),
    minY: Math.min(beltStart.y, beltHover.y),
    maxY: Math.max(beltStart.y, beltHover.y),
    arrow: beltStart.x === beltHover.x ? beltHover.y > beltStart.y ? "\u2193" : "\u2191" : beltHover.x > beltStart.x ? "\u2192" : "\u2190"
  } : null;
  return {
    buildingAt: /* @__PURE__ */ __name((x, y) => !!building && x >= pending.x && x < pending.x + building[0] && y >= pending.y && y < pending.y + building[1], "buildingAt"),
    beltAt: /* @__PURE__ */ __name((x, y) => !!belt && x >= belt.minX && x <= belt.maxX && y >= belt.minY && y <= belt.maxY, "beltAt"),
    beltArrow: belt?.arrow
  };
}
__name(boardPreview, "boardPreview");
function renderBelt(cell2, belt, x, y, beltIds) {
  cell2.classList.add("belt");
  const next = beltIds.get(belt.next?.[0]);
  const dx = next?.x - x, dy = next?.y - y;
  const incoming = (belt.previous || []).length, outgoing = (belt.next || []).length;
  if (incoming > 1 || outgoing > 1) {
    cell2.classList.add("belt-junction", outgoing > 1 ? "junction-split" : "junction-merge");
    const ins = (belt.previous || []).map((id) => beltIds.get(id)).filter(Boolean);
    const outs = (belt.next || []).map((id) => beltIds.get(id)).filter(Boolean);
    const edgeArrow = /* @__PURE__ */ __name((q, reverse) => arrows2[[reverse ? belt.x - q.x : q.x - belt.x, reverse ? belt.y - q.y : q.y - belt.y].join(",")] || "\u2022", "edgeArrow");
    const center = document.createElement("span");
    center.className = "junction-symbol";
    center.textContent = outgoing > 1 ? "\u5206" : "\u5408";
    cell2.append(center);
    const indicators = document.createElement("span");
    indicators.className = "junction-ports";
    for (const source2 of ins) {
      const port = document.createElement("b");
      port.className = "junction-in";
      port.textContent = edgeArrow(source2, true);
      indicators.append(port);
    }
    for (const target3 of outs) {
      const port = document.createElement("b");
      port.className = "junction-out";
      port.textContent = edgeArrow(target3, false);
      indicators.append(port);
    }
    cell2.append(indicators);
    if (belt.item) {
      const dot = document.createElement("i");
      dot.className = "junction-cargo";
      cell2.append(dot);
    }
    cell2.title = `${outgoing > 1 ? "\u5206\u6D41\u5668" : "\u5408\u6D41\u5668"} \u5165\u529B${incoming}\u30FB\u51FA\u529B${outgoing}`;
  } else {
    cell2.textContent = belt.item ? "\u25CF" : dx === 1 ? "\u2192" : dx === -1 ? "\u2190" : dy === 1 ? "\u2193" : dy === -1 ? "\u2191" : "\u25C6";
    cell2.title = belt.item ? itemName(belt.item) : "\u30B3\u30F3\u30D9\u30A2";
  }
}
__name(renderBelt, "renderBelt");
function createFactoryBoardRenderer({ state: state2, board, cells }) {
  const directions2 = createDirectionOverlayRenderer(board, cells);
  function draw2(view) {
    const { buildings: buildings2, belts, beltIds } = buildBoardLookup(state2);
    const { tool, pending, selected: selected2, beltStart, kind } = view;
    const preview = boardPreview(view, state2.rotation);
    let changed = 0;
    cells.forEach((cell2, i) => {
      const x = i % SIZE, y = Math.floor(i / SIZE), key4 = keyAt(x, y);
      const b = buildings2.get(key4), belt = belts.get(key4);
      const zone = state2.zones.find((z) => x >= z.x && x < z.x + 2 && y >= z.y && y < z.y + 2);
      const previewB = preview.buildingAt(x, y), previewT = preview.beltAt(x, y);
      const neighbourPositions = belt ? [...belt.next || [], ...belt.previous || []].map((id) => {
        const p = beltIds.get(id);
        return p ? keyAt(p.x, p.y) : "";
      }).join(";") : "";
      const fingerprint = [
        zone?.kind,
        b?.id,
        b?.kind,
        b?.rotation,
        belt?.id,
        belt?.item ? itemName(belt.item) : "",
        (belt?.next || []).join(","),
        (belt?.previous || []).join(","),
        previewB ? kind : "",
        previewT ? "t" : "",
        at4(beltStart, x, y) ? "s" : "",
        at4(selected2, x, y) ? "x" : "",
        at4(pending, x, y) && tool === "build" ? "o" : "",
        state2.rotation,
        previewT && !belt ? preview.beltArrow : "",
        neighbourPositions,
        zone?.resource || ""
      ].join("|");
      if (cell2._drawFingerprint === fingerprint) return;
      cell2._drawFingerprint = fingerprint;
      changed++;
      const located = cell2.classList.contains("diagnostic-located");
      cell2.className = "cell";
      if (located) cell2.classList.add("diagnostic-located");
      cell2.textContent = "";
      cell2.title = `${x},${y}`;
      if (x >= SHIP_X && x < SHIP_X + 2 && y >= SHIP_Y && y < SHIP_Y + 2) {
        cell2.classList.add("shipping");
        cell2.textContent = "\u21E7";
      }
      if (zone) {
        cell2.classList.add("zone", "zone-" + (zone.kind || "iron"));
        cell2.textContent = zoneSymbols[zone.kind] || "\u25C7";
        cell2.title = (zone.resource || "\u8CC7\u6E90") + "\u30BE\u30FC\u30F3";
      }
      if (belt) renderBelt(cell2, belt, x, y, beltIds);
      if (b) {
        cell2.classList.add("occupied", b.kind);
        if (catalog[b.kind].module) {
          cell2.classList.add("upgrader-cell");
          cell2.textContent = moduleSymbols[b.kind] || "\u25C6";
        } else cell2.textContent = "";
        if (b.x === x && b.y === y) cell2.classList.add("facility-origin");
        cell2.title = catalog[b.kind].name;
      }
      if (at4(beltStart, x, y)) cell2.classList.add("belt-start");
      if (previewT) {
        cell2.classList.add("belt-preview");
        if (!belt) cell2.textContent = preview.beltArrow;
      }
      if (at4(selected2, x, y)) cell2.classList.add("selected");
      if (previewB) cell2.classList.add("preview-good");
      if (at4(pending, x, y) && tool === "build") {
        cell2.textContent = "";
        cell2.classList.add("preview-origin");
      }
    });
    directions2.draw(state2, view);
    return changed;
  }
  __name(draw2, "draw");
  return { draw: draw2, invalidateDirections: directions2.invalidate };
}
__name(createFactoryBoardRenderer, "createFactoryBoardRenderer");

// src/factory-build-dock-ui.js
var BUILD_GROUPS = Object.freeze({
  gather: Object.freeze(["iron", "copper", "oil", "chem"]),
  process: Object.freeze(["smelter", "assembler"]),
  factory: Object.freeze(["infantry", "vehicle", "special", "support"]),
  storage: Object.freeze(["warehouseSmall", "warehouseLarge"]),
  boost: Object.freeze(["moduleAttack", "moduleHP", "moduleReload"])
});
function createBuildDock({
  dock,
  cards: cards2,
  tabs,
  selector,
  toggle,
  beltButton,
  onSelectKind,
  onCategory,
  onToggleBelt
}) {
  for (const [kind, v] of Object.entries(catalog)) {
    const option = document.createElement("option");
    option.value = kind;
    option.textContent = `${v.name} (${v.cost})`;
    selector.append(option);
  }
  function draw2({ category, tool, kind: selectedKind }) {
    cards2.replaceChildren();
    for (const kind of BUILD_GROUPS[category]) {
      const v = catalog[kind];
      const button3 = document.createElement("button");
      button3.type = "button";
      button3.dataset.kind = kind;
      button3.className = "build-card" + (tool === "build" && selectedKind === kind ? " active" : "");
      button3.innerHTML = `<span class="symbol">${v.resource ? "\u25C6" : kind.includes("warehouse") ? "\u25A4" : "\u25A3"}</span><span><span class="name">${v.name}</span><small>${v.size.join("\xD7")} \u30FB\u8CC7\u6750 ${v.cost}</small></span>`;
      button3.onclick = () => onSelectKind(kind);
      cards2.append(button3);
    }
    for (const tab of tabs) tab.classList.toggle("active", tab.dataset.category === category);
  }
  __name(draw2, "draw");
  function syncBelt(tool) {
    const active2 = tool === "belt";
    beltButton.textContent = active2 ? "\u21B3 \u30D9\u30EB\u30C8\u6577\u8A2D\u4E2D \xB7 \u62BC\u3057\u3066\u7D42\u4E86" : "\u21B3 \u30D9\u30EB\u30C8\u6577\u8A2D";
    beltButton.setAttribute("aria-pressed", String(active2));
    beltButton.classList.toggle("active", active2);
  }
  __name(syncBelt, "syncBelt");
  for (const tab of tabs) tab.onclick = () => onCategory(tab.dataset.category);
  toggle.onclick = () => {
    dock.classList.toggle("dock-collapsed");
    toggle.textContent = dock.classList.contains("dock-collapsed") ? "\u2303 \u30E1\u30CB\u30E5\u30FC\u3092\u958B\u304F" : "\u2304 \u30E1\u30CB\u30E5\u30FC\u3092\u3057\u307E\u3046";
  };
  beltButton.onclick = onToggleBelt;
  return { draw: draw2, syncBelt };
}
__name(createBuildDock, "createBuildDock");

// src/factory-floating-ui.js
function createFloatingActions({
  bar,
  cells,
  getView,
  getViewport = gameViewportElement,
  centerToGame = elementCenterToGame
}) {
  function position() {
    if (bar.hidden) return;
    const { pending, tool, selected: selected2 } = getView();
    const point = pending && tool === "build" ? pending : selected2;
    if (!point) {
      bar.hidden = true;
      return;
    }
    const cell2 = cells[point.y * SIZE + point.x];
    if (!cell2) return;
    const viewport = getViewport();
    const p = centerToGame(cell2, viewport);
    const barWidth = bar.offsetWidth || 170, barHeight = bar.offsetHeight || 55;
    const half = barWidth / 2 + 5;
    bar.style.left = Math.max(half, Math.min(viewport.clientWidth - half, p.x)) + "px";
    bar.style.top = Math.max(barHeight + 5, Math.min(viewport.clientHeight - 5, p.y - 10)) + "px";
  }
  __name(position, "position");
  function show(actions2 = []) {
    bar.replaceChildren();
    for (const { symbol, title, run } of actions2) {
      const button3 = elem("button", "float-button", symbol);
      button3.type = "button";
      button3.title = title;
      button3.setAttribute("aria-label", title);
      button3.onclick = (event) => {
        event.stopPropagation();
        run();
      };
      bar.append(button3);
    }
    bar.hidden = actions2.length === 0;
    position();
  }
  __name(show, "show");
  return { show, position };
}
__name(createFloatingActions, "createFloatingActions");

// src/mobile-board-controls.js
function installMobileBoardControls({ viewport, board, enabled = /* @__PURE__ */ __name(() => true, "enabled") }) {
  if (!viewport || !board) return () => {
  };
  const mobile = /* @__PURE__ */ __name(() => matchMedia("(pointer:coarse) and (orientation:landscape)").matches || matchMedia("(pointer:coarse) and (orientation:portrait) and (max-width:750px)").matches, "mobile");
  const toLocal = /* @__PURE__ */ __name((x, y) => {
    const turned = matchMedia("(pointer:coarse) and (orientation:portrait) and (max-width:750px)").matches;
    return turned ? { x: y, y: -x } : { x, y };
  }, "toLocal");
  let zoom = 1;
  const pointers = /* @__PURE__ */ new Map();
  let drag = null;
  let pinch = null;
  let suppressClickUntil = 0;
  const clamp = /* @__PURE__ */ __name((n, a8, b) => Math.min(b, Math.max(a8, n)), "clamp");
  const applyZoom = /* @__PURE__ */ __name((next, cx, cy) => {
    next = clamp(next, 0.55, 2.2);
    const rect = viewport.getBoundingClientRect();
    const turned = matchMedia("(pointer:coarse) and (orientation:portrait) and (max-width:750px)").matches;
    const px = turned ? cy - rect.top : cx - rect.left;
    const py = turned ? rect.right - cx : cy - rect.top;
    const bx = (viewport.scrollLeft + px) / zoom, by = (viewport.scrollTop + py) / zoom;
    zoom = next;
    board.style.zoom = String(zoom);
    viewport.scrollLeft = bx * zoom - px;
    viewport.scrollTop = by * zoom - py;
    viewport.dispatchEvent(new Event("fcg:board-viewport-change"));
  }, "applyZoom");
  const beginPinch = /* @__PURE__ */ __name(() => {
    const p = [...pointers.values()];
    if (p.length < 2) return;
    const cx = (p[0].x + p[1].x) / 2, cy = (p[0].y + p[1].y) / 2;
    pinch = { distance: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, zoom, cx, cy };
    drag = null;
  }, "beginPinch");
  const onDown = /* @__PURE__ */ __name((e2) => {
    if (!mobile() || !enabled() || e2.pointerType === "mouse") return;
    if (!e2.target.closest("#board")) return;
    pointers.set(e2.pointerId, { x: e2.clientX, y: e2.clientY });
    viewport.setPointerCapture?.(e2.pointerId);
    if (pointers.size >= 2) beginPinch();
    else {
      drag = { x: e2.clientX, y: e2.clientY, left: viewport.scrollLeft, top: viewport.scrollTop, moved: false };
      pinch = null;
    }
  }, "onDown");
  const onMove = /* @__PURE__ */ __name((e2) => {
    if (!pointers.has(e2.pointerId)) return;
    pointers.set(e2.pointerId, { x: e2.clientX, y: e2.clientY });
    if (pointers.size >= 2) {
      if (!pinch) beginPinch();
      const p = [...pointers.values()];
      const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      applyZoom(pinch.zoom * d / pinch.distance, pinch.cx, pinch.cy);
      suppressClickUntil = performance.now() + 450;
    } else if (drag) {
      const delta = toLocal(e2.clientX - drag.x, e2.clientY - drag.y);
      const dx = delta.x, dy = delta.y;
      if (Math.hypot(dx, dy) > 8) drag.moved = true;
      if (drag.moved) {
        viewport.scrollLeft = drag.left - dx;
        viewport.scrollTop = drag.top - dy;
        suppressClickUntil = performance.now() + 450;
      }
    }
  }, "onMove");
  const onUp = /* @__PURE__ */ __name((e2) => {
    if (!pointers.has(e2.pointerId)) return;
    pointers.delete(e2.pointerId);
    if (drag?.moved || pinch) suppressClickUntil = performance.now() + 450;
    drag = null;
    pinch = null;
    if (pointers.size >= 2) beginPinch();
  }, "onUp");
  const onClickCapture = /* @__PURE__ */ __name((e2) => {
    if (mobile() && performance.now() < suppressClickUntil) {
      e2.preventDefault();
      e2.stopImmediatePropagation();
    }
  }, "onClickCapture");
  const resize = /* @__PURE__ */ __name(() => {
    if (!mobile()) {
      board.style.zoom = "";
      zoom = 1;
      pointers.clear();
      drag = null;
      pinch = null;
    }
  }, "resize");
  const blockNativeGesture = /* @__PURE__ */ __name((event) => {
    if (mobile() && enabled()) event.preventDefault();
  }, "blockNativeGesture");
  viewport.addEventListener("touchmove", blockNativeGesture, { passive: false });
  viewport.addEventListener("gesturestart", blockNativeGesture, { passive: false });
  viewport.addEventListener("gesturechange", blockNativeGesture, { passive: false });
  viewport.addEventListener("pointerdown", onDown);
  viewport.addEventListener("pointermove", onMove);
  viewport.addEventListener("pointerup", onUp);
  viewport.addEventListener("pointercancel", onUp);
  viewport.addEventListener("click", onClickCapture, true);
  window.addEventListener("resize", resize);
  resize();
  return () => {
    viewport.removeEventListener("touchmove", blockNativeGesture);
    viewport.removeEventListener("gesturestart", blockNativeGesture);
    viewport.removeEventListener("gesturechange", blockNativeGesture);
    viewport.removeEventListener("pointerdown", onDown);
    viewport.removeEventListener("pointermove", onMove);
    viewport.removeEventListener("pointerup", onUp);
    viewport.removeEventListener("pointercancel", onUp);
    viewport.removeEventListener("click", onClickCapture, true);
    window.removeEventListener("resize", resize);
  };
}
__name(installMobileBoardControls, "installMobileBoardControls");

// src/factory-board-controller.js
var BELT_DOUBLE_TAP_MS = 330;
var DIAGNOSTIC_HIGHLIGHT_MS = 1800;
var copyPoint = /* @__PURE__ */ __name((point) => point ? { ...point } : null, "copyPoint");
function createFactoryBoardController({
  state: state2,
  elements,
  commandError: commandError2,
  note: note2,
  openFacility: openFacility2,
  openShipping: openShipping2,
  confirmRemove: confirmRemove2,
  openModal,
  closeModal: closeModal2,
  factoryDiagnostics: factoryDiagnostics2,
  afterDraw = /* @__PURE__ */ __name(() => {
  }, "afterDraw"),
  updateHud: updateHud2 = /* @__PURE__ */ __name(() => {
  }, "updateHud"),
  getViewport = gameViewportElement,
  centerToGame = elementCenterToGame,
  windowTarget = window,
  installViewportControls = installMobileBoardControls,
  now = Date.now,
  setTimer = setTimeout,
  canInteract = /* @__PURE__ */ __name(() => true, "canInteract")
}) {
  const { board, viewport, selector, floatBar } = elements;
  let tool = "inspect", beltStart = null, beltHover = null;
  let selected2 = null, pending = null, category = "gather";
  let lastBeltTap = { key: "", time: 0 };
  const cells = createBoardCells(board);
  const renderer = createFactoryBoardRenderer({ state: state2, board, cells });
  function getView() {
    return {
      tool,
      category,
      kind: selector.value,
      rotation: state2.rotation,
      pending: copyPoint(pending),
      selected: copyPoint(selected2),
      beltStart: copyPoint(beltStart),
      beltHover: copyPoint(beltHover)
    };
  }
  __name(getView, "getView");
  function getTutorialState() {
    const { tool: tool2, category: category2, kind, rotation, pending: pending2, beltStart: beltStart2 } = getView();
    return { tool: tool2, category: category2, kind, rotation, pending: pending2, beltStart: beltStart2 };
  }
  __name(getTutorialState, "getTutorialState");
  const floating = createFloatingActions({
    bar: floatBar,
    cells,
    getView,
    getViewport,
    centerToGame
  });
  const dock = createBuildDock({
    dock: elements.dock,
    cards: elements.cards,
    tabs: elements.tabs,
    selector,
    toggle: elements.dockToggle,
    beltButton: elements.beltButton,
    onSelectKind: chooseKind,
    onCategory: chooseCategory,
    onToggleBelt: toggleBelt
  });
  function draw2() {
    if (tool === "inspect" && selected2 && !floatBar.hidden && !beltAt(state2, selected2.x, selected2.y)) {
      selected2 = null;
      floating.show();
    }
    const changed = renderer.draw(getView());
    updateBoardWarnings(cells, state2, factoryDiagnostics2.sample(state2), factoryDiagnostics2.alerts());
    afterDraw();
    return changed;
  }
  __name(draw2, "draw");
  function drawDock2() {
    dock.draw(getView());
  }
  __name(drawDock2, "drawDock");
  function syncBeltButton() {
    dock.syncBelt(tool);
  }
  __name(syncBeltButton, "syncBeltButton");
  function chooseCategory(next) {
    if (!Object.hasOwn(BUILD_GROUPS, next)) return;
    category = next;
    drawDock2();
  }
  __name(chooseCategory, "chooseCategory");
  function chooseKind(kind) {
    if (!catalog[kind]) return;
    selector.value = kind;
    tool = "build";
    syncBeltButton();
    pending = null;
    beltStart = null;
    beltHover = null;
    floating.show();
    note2(`${catalog[kind].name}\uFF1A\u5834\u6240\u3092\u30BF\u30C3\u30D7\u3057\u3001\u2713\u3067\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044`);
    drawDock2();
  }
  __name(chooseKind, "chooseKind");
  function toggleBelt() {
    tool = tool === "belt" ? "inspect" : "belt";
    pending = null;
    beltStart = null;
    beltHover = null;
    floating.show();
    syncBeltButton();
    drawDock2();
    draw2();
    note2(tool === "belt" ? "\u59CB\u70B9\u3068\u7D42\u70B9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044" : "\u30D9\u30EB\u30C8\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u3057\u307E\u3057\u305F");
  }
  __name(toggleBelt, "toggleBelt");
  function showBuildActions() {
    floating.show([
      { symbol: "\u2713", title: "\u5EFA\u7BC9\u78BA\u5B9A", run: confirmBuild },
      { symbol: "\u21BB", title: "90\u5EA6\u56DE\u8EE2", run: /* @__PURE__ */ __name(() => {
        rotate();
        floating.position();
      }, "run") },
      { symbol: "\xD7", title: "\u914D\u7F6E\u30E2\u30FC\u30C9\u3092\u7D42\u4E86", run: cancelPlacement }
    ]);
  }
  __name(showBuildActions, "showBuildActions");
  function confirmBuild() {
    if (!pending) return;
    const err = commandError2("BUILD_FACILITY", {
      kind: selector.value,
      x: pending.x,
      y: pending.y,
      rotation: state2.rotation
    });
    note2(err || "\u5EFA\u8A2D\u3057\u307E\u3057\u305F");
    if (!err) {
      selected2 = null;
      pending = null;
      tool = "inspect";
      drawDock2();
      syncBeltButton();
      floating.show();
    } else showBuildActions();
    draw2();
    updateHud2();
  }
  __name(confirmBuild, "confirmBuild");
  function rotate() {
    state2.rotation = (state2.rotation + 1) % 4;
    draw2();
  }
  __name(rotate, "rotate");
  function cancelPlacement() {
    pending = null;
    tool = "inspect";
    drawDock2();
    syncBeltButton();
    draw2();
    floating.show();
  }
  __name(cancelPlacement, "cancelPlacement");
  function validBeltSelection(point) {
    if (!selected2 || selected2.x !== point.x || selected2.y !== point.y) return false;
    if (beltAt(state2, point.x, point.y)) return true;
    selected2 = null;
    floating.show();
    draw2();
    note2("\u30D9\u30EB\u30C8\u304C\u3042\u308A\u307E\u305B\u3093");
    return false;
  }
  __name(validBeltSelection, "validBeltSelection");
  function showBeltActions() {
    if (!selected2) {
      floating.show();
      return;
    }
    const point = { ...selected2 };
    const actions2 = [];
    const diagnosis = factoryDiagnostics2.alerts().find((a8) => a8.key.startsWith("belt:") && a8.x === selected2.x && a8.y === selected2.y);
    if (diagnosis) {
      actions2.push({
        symbol: "!",
        title: "\u642C\u9001\u306E\u8B66\u544A\u3092\u78BA\u8A8D",
        run: /* @__PURE__ */ __name(() => {
          if (!validBeltSelection(point)) return;
          const latest = factoryDiagnostics2.alerts().find((a8) => a8.key === diagnosis.key);
          const root = openModal("\u30D9\u30EB\u30C8\u306E\u72B6\u614B");
          root.append(elem("p", "state-line", latest ? latest.label + " \u2014 " + latest.detail : "\u73FE\u5728\u3001\u7D99\u7D9A\u3057\u305F\u642C\u9001\u7570\u5E38\u306F\u3042\u308A\u307E\u305B\u3093\u3002"));
        }, "run")
      });
    }
    actions2.push({
      symbol: "\u2933",
      title: "\u3053\u306E\u30D9\u30EB\u30C8\u304B\u3089\u63A5\u7D9A",
      run: /* @__PURE__ */ __name(() => {
        if (!validBeltSelection(point)) return;
        beltStart = { ...selected2 };
        beltHover = { ...selected2 };
        tool = "belt";
        floating.show();
        syncBeltButton();
        drawDock2();
        draw2();
        note2("\u63A5\u7D9A\u5148\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044");
      }, "run")
    }, {
      symbol: "\u{1F5D1}",
      title: "\u30D9\u30EB\u30C8\u3092\u524A\u9664",
      run: /* @__PURE__ */ __name(() => {
        if (validBeltSelection(point)) confirmRemove2(point.x, point.y);
      }, "run")
    });
    floating.show(actions2);
  }
  __name(showBeltActions, "showBeltActions");
  function click(x, y) {
    if (x >= SHIP_X && x < SHIP_X + 2 && y >= SHIP_Y && y < SHIP_Y + 2 && tool === "inspect") {
      selected2 = null;
      floating.show();
      openShipping2();
      return;
    }
    if (tool === "belt") {
      if (!beltStart) {
        beltStart = { x, y };
        beltHover = { x, y };
        note2(`\u59CB\u70B9 (${x},${y}) \u3092\u9078\u629E\u3002\u76F4\u7DDA\u4E0A\u306E\u7D42\u70B9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044`);
      } else {
        const err = commandError2("PLACE_BELT", { x1: beltStart.x, y1: beltStart.y, x2: x, y2: y });
        beltStart = null;
        beltHover = null;
        note2(err || "\u30D9\u30EB\u30C8\u3092\u6577\u8A2D\u3057\u307E\u3057\u305F\u3002\u76E4\u9762\u306B\u6A59\u8272\u306E\u7DDA\u304C\u8868\u793A\u3055\u308C\u307E\u3059");
      }
    } else if (tool === "remove") {
      confirmRemove2(x, y);
    } else if (tool === "build") {
      pending = { x, y };
      showBuildActions();
      note2("\u2713 \u5EFA\u7BC9 / \u21BB \u56DE\u8EE2 / \xD7 \u30AD\u30E3\u30F3\u30BB\u30EB");
    } else if (buildingAt(state2, x, y)) {
      selected2 = { x, y };
      floating.show();
      openFacility2(x, y);
    } else if (beltAt(state2, x, y)) {
      selected2 = { x, y };
      showBeltActions();
    } else {
      selected2 = null;
      floating.show();
    }
    draw2();
    floating.position();
  }
  __name(click, "click");
  function onBoardClick(event) {
    const cell2 = event.target.closest(".cell");
    if (!cell2 || tool !== "inspect") return;
    const i = cells.indexOf(cell2);
    if (i < 0) return;
    const x = i % SIZE, y = Math.floor(i / SIZE), key4 = x + "," + y;
    const time = now();
    if (beltAt(state2, x, y) && lastBeltTap.key === key4 && time - lastBeltTap.time < BELT_DOUBLE_TAP_MS) {
      const err = commandError2("REMOVE_AT", { x, y });
      floating.show();
      selected2 = null;
      draw2();
      note2(err || "\u30D9\u30EB\u30C8\u3092\u64A4\u53BB\u3057\u307E\u3057\u305F");
    }
    lastBeltTap = { key: key4, time };
  }
  __name(onBoardClick, "onBoardClick");
  function afterRemoval() {
    selected2 = null;
    closeModal2();
    floating.show();
    draw2();
  }
  __name(afterRemoval, "afterRemoval");
  function resetInput({ tutorial: tutorial2 = false } = {}) {
    tool = "inspect";
    pending = null;
    selected2 = null;
    beltStart = null;
    beltHover = null;
    lastBeltTap = { key: "", time: 0 };
    if (tutorial2) {
      state2.rotation = 0;
      category = "gather";
    }
    floating.show();
    syncBeltButton();
  }
  __name(resetInput, "resetInput");
  function locateDiagnostic(x, y) {
    const cell2 = cells[y * SIZE + x];
    if (!cell2 || !viewport) return;
    if (tool === "inspect") {
      selected2 = null;
      floating.show();
    }
    const vp = getViewport();
    const a8 = centerToGame(cell2, vp);
    const b = centerToGame(viewport, vp);
    viewport.scrollLeft += a8.x - b.x;
    viewport.scrollTop += a8.y - b.y;
    board.querySelectorAll(".diagnostic-located").forEach((el) => el.classList.remove("diagnostic-located"));
    cell2.classList.add("diagnostic-located");
    setTimer(() => cell2.classList.remove("diagnostic-located"), DIAGNOSTIC_HIGHLIGHT_MS);
  }
  __name(locateDiagnostic, "locateDiagnostic");
  for (let i = 0; i < cells.length; i++) {
    const x = i % SIZE, y = Math.floor(i / SIZE);
    cells[i].addEventListener("click", () => click(x, y));
    cells[i].addEventListener("pointerenter", () => {
      if (tool === "belt" && beltStart) {
        beltHover = { x, y };
        draw2();
      }
    });
  }
  installViewportControls({ viewport, board });
  board.addEventListener("click", onBoardClick);
  windowTarget.addEventListener("keydown", (event) => {
    if (!canInteract()) return;
    if (event.key === "Escape") {
      closeModal2();
      pending = null;
      beltStart = null;
      beltHover = null;
      tool = "inspect";
      floating.show();
      syncBeltButton();
      drawDock2();
      draw2();
    }
    if (event.key.toLowerCase() === "r" && pending) rotate();
  });
  windowTarget.addEventListener("resize", () => {
    renderer.invalidateDirections();
    draw2();
    floating.position();
  });
  viewport.addEventListener("scroll", floating.position);
  viewport.addEventListener("fcg:board-viewport-change", floating.position);
  syncBeltButton();
  return {
    draw: draw2,
    drawDock: drawDock2,
    positionFloat: floating.position,
    getTutorialState,
    getView,
    resetInput,
    locateDiagnostic,
    afterRemoval
  };
}
__name(createFactoryBoardController, "createFactoryBoardController");

// src/game-hud.js
function createGameNotice({ hint, log }) {
  return /* @__PURE__ */ __name(function note2(message) {
    if (hint) hint.textContent = message;
    if (log) log.textContent = `${message}
${log.textContent}`.slice(0, 600);
  }, "note");
}
__name(createGameNotice, "createGameNotice");
function createGameHud({
  factory: factory2,
  battle: battle3,
  elements,
  getTeam: getTeam2 = /* @__PURE__ */ __name(() => 0, "getTeam"),
  now = /* @__PURE__ */ __name(() => performance.now(), "now"),
  createElement = /* @__PURE__ */ __name((tag) => document.createElement(tag), "createElement")
}) {
  const { time, money, preparation, hand: hand5, ally: ally4, enemy: enemy3 } = elements;
  const sides2 = [ally4, enemy3];
  const { columns, rows } = BATTLE_RULES;
  const slots2 = sides2.map(({ root }) => {
    const cells = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const cell2 = createElement("span");
        cell2.className = "mini-slot";
        cell2.dataset.col = col;
        cell2.dataset.row = row;
        cells.push(cell2);
      }
    }
    root.replaceChildren(...cells);
    return cells;
  });
  const miniRefreshMs = 160;
  let lastMiniRefresh = -Infinity;
  let lastTeam = null;
  function updateBattleMini(myTeam) {
    for (let side = 0; side < sides2.length; side++) {
      const team = side === 0 ? myTeam : 1 - myTeam;
      const hp = battle3.health[team];
      sides2[side].hp.textContent = Math.ceil(hp);
      sides2[side].bar.style.width = Math.max(0, 100 * hp / battle3.maxHealth) + "%";
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const unit3 = battle3.units[team][col][row];
          const cell2 = slots2[side][row * columns + col];
          cell2.className = "mini-slot" + (unit3 ? unit3.hp > 0 ? " filled" : " debris" : "");
          cell2.title = unit3 ? `${unit3.name} / HP ${unit3.hp}/${unit3.maxHP}` : "\u7A7A\u304D";
        }
      }
    }
  }
  __name(updateBattleMini, "updateBattleMini");
  function update(force = false) {
    const timestamp = now();
    const team = getTeam2() ?? 0;
    if (force || lastTeam !== team || timestamp - lastMiniRefresh > miniRefreshMs) {
      updateBattleMini(team);
      lastMiniRefresh = timestamp;
      lastTeam = team;
    }
    if (time) time.textContent = `\u7D4C\u904E ${Math.floor(factory2.tick)}\u79D2`;
    if (preparation) {
      const remaining = Math.max(0, Math.ceil(battle3.ready - battle3.time));
      preparation.textContent = remaining ? `\u6E96\u5099 \u6B8B\u308A${remaining}\u79D2` : "\u6226\u95D8\u4E2D";
    }
    if (money) money.textContent = `\u5EFA\u7BC9\u8CC7\u6750 ${Math.floor(factory2.money)}`;
    updateHandIndicator(hand5, factory2);
  }
  __name(update, "update");
  return { update };
}
__name(createGameHud, "createGameHud");

// src/match-runtime.js
var MATCH_RUNTIME_TIMING = Object.freeze({
  pulseMs: 50,
  maxElapsedSeconds: 0.5,
  substepSeconds: 0.05,
  epsilonSeconds: 1e-6,
  battleDrawMs: 200,
  factoryDrawMs: 350
});
var browserClock = {
  now: /* @__PURE__ */ __name(() => performance.now(), "now"),
  setInterval: /* @__PURE__ */ __name((fn, ms) => setInterval(fn, ms), "setInterval"),
  clearInterval: /* @__PURE__ */ __name((id) => clearInterval(id), "clearInterval"),
  requestFrame: /* @__PURE__ */ __name((fn) => requestAnimationFrame(fn), "requestFrame"),
  cancelFrame: /* @__PURE__ */ __name((id) => cancelAnimationFrame(id), "cancelFrame")
};
function createMatchRuntime({
  factory: factory2,
  battle: battle3,
  getTutorial = /* @__PURE__ */ __name(() => null, "getTutorial"),
  isMenuOpen = /* @__PURE__ */ __name(() => false, "isMenuOpen"),
  isOnline = /* @__PURE__ */ __name(() => false, "isOnline"),
  isBattleVisible = /* @__PURE__ */ __name(() => false, "isBattleVisible"),
  renderFactory,
  renderBattle,
  animateBattle = /* @__PURE__ */ __name(() => {
  }, "animateBattle"),
  updateHud: updateHud2,
  updateLiveFacility: updateLiveFacility2,
  reportError,
  clock = browserClock
}) {
  const timing = MATCH_RUNTIME_TIMING;
  const failures = /* @__PURE__ */ new Map();
  let running = false;
  let intervalId = null;
  let frameId = null;
  let lastSimulation = 0;
  let lastDraw = 0;
  function guard(area2, action) {
    try {
      action();
      return true;
    } catch (error) {
      const count3 = failures.get(area2) || 0;
      failures.set(area2, count3 + 1);
      if (count3 < 5) reportError(area2, error);
      return false;
    }
  }
  __name(guard, "guard");
  function paused() {
    return isMenuOpen() || getTutorial()?.isChapterDone();
  }
  __name(paused, "paused");
  function resetClock() {
    lastSimulation = clock.now();
  }
  __name(resetClock, "resetClock");
  function simulationPulse() {
    if (!running) return;
    const timestamp = clock.now();
    let elapsed = Math.min(
      Math.max((timestamp - lastSimulation) / 1e3, 0),
      timing.maxElapsedSeconds
    );
    lastSimulation = timestamp;
    if (paused()) return;
    while (!isOnline() && elapsed > timing.epsilonSeconds && !paused()) {
      const delta = Math.min(elapsed, timing.substepSeconds);
      const tutorial2 = getTutorial();
      const ok = guard("\u9032\u884C\u51E6\u7406\u30A8\u30E9\u30FC", () => {
        step(factory2, delta);
        if (!tutorial2?.battleFrozen()) {
          advanceBattle(battle3, delta, tutorial2?.isActive() ? tutorial2.onCombatEffect : null);
        }
        tutorial2?.onPulse();
      });
      if (!ok) break;
      elapsed -= delta;
    }
    if (!isOnline() && !paused()) {
      guard("\u6F14\u7FD2\u66F4\u65B0\u30A8\u30E9\u30FC", () => getTutorial()?.onPulse());
    }
    guard("HUD\u66F4\u65B0\u30A8\u30E9\u30FC", updateHud2);
    guard("\u65BD\u8A2D\u8868\u793A\u30A8\u30E9\u30FC", updateLiveFacility2);
  }
  __name(simulationPulse, "simulationPulse");
  function frame(timestamp) {
    if (!running) return;
    frameId = clock.requestFrame(frame);
    const battleVisible = isBattleVisible();
    guard("\u6226\u95D8\u6F14\u51FA\u30A8\u30E9\u30FC", () => animateBattle(timestamp, battleVisible && !isMenuOpen(), Boolean(paused() || getTutorial()?.battleFrozen())));
    const interval = battleVisible ? timing.battleDrawMs : timing.factoryDrawMs;
    if (timestamp - lastDraw < interval) return;
    lastDraw = timestamp;
    guard("\u63CF\u753B\u30A8\u30E9\u30FC", battleVisible ? renderBattle : renderFactory);
  }
  __name(frame, "frame");
  function start() {
    if (running) return;
    running = true;
    resetClock();
    lastDraw = 0;
    failures.clear();
    intervalId = clock.setInterval(simulationPulse, timing.pulseMs);
    frameId = clock.requestFrame(frame);
  }
  __name(start, "start");
  function stop() {
    if (!running) return;
    running = false;
    clock.clearInterval(intervalId);
    clock.cancelFrame(frameId);
    intervalId = frameId = null;
  }
  __name(stop, "stop");
  return { start, stop, resetClock };
}
__name(createMatchRuntime, "createMatchRuntime");

// src/runtime-diagnostics.js
function createRuntimeDiagnostics({
  doc = document,
  events = window,
  logger = console
} = {}) {
  const panel2 = doc.createElement("div");
  panel2.id = "runtimeDiagnostics";
  panel2.setAttribute("role", "alert");
  panel2.hidden = true;
  doc.body.append(panel2);
  function report(area2, error) {
    logger.error(area2, error);
    panel2.hidden = false;
    panel2.textContent = `${area2}: ${error?.message || error}\uFF08\u8A73\u7D30\u306F\u30D6\u30E9\u30A6\u30B6\u306E\u30B3\u30F3\u30BD\u30FC\u30EB\uFF09`;
  }
  __name(report, "report");
  const onError = /* @__PURE__ */ __name((event) => report("\u753B\u9762\u30A8\u30E9\u30FC", event.error || event.message), "onError");
  const onRejection = /* @__PURE__ */ __name((event) => report("\u975E\u540C\u671F\u30A8\u30E9\u30FC", event.reason), "onRejection");
  events.addEventListener("error", onError);
  events.addEventListener("unhandledrejection", onRejection);
  return {
    report,
    dispose() {
      events.removeEventListener("error", onError);
      events.removeEventListener("unhandledrejection", onRejection);
      panel2.remove();
    }
  };
}
__name(createRuntimeDiagnostics, "createRuntimeDiagnostics");

// src/commands.js
var requiredInt = /* @__PURE__ */ __name((n) => Number.isInteger(n), "requiredInt");
function normalizeBattleAction(ok, error) {
  return ok ? { ok: true } : { ok: false, error };
}
__name(normalizeBattleAction, "normalizeBattleAction");
function normalizeSupport(result2) {
  if (result2?.ok)
    return result2;
  return { ...result2, ok: false, error: result2?.message || result2?.error || "\u30AB\u30FC\u30C9\u3092\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093" };
}
__name(normalizeSupport, "normalizeSupport");
function executeCommand(game, command) {
  if (!game?.factory || !game?.battle || !command || typeof command.type !== "string")
    return { ok: false, error: "\u547D\u4EE4\u5F62\u5F0F\u304C\u4E0D\u6B63\u3067\u3059" };
  const f = game.factory, b = game.battle, p = command.payload || {};
  const need2 = /* @__PURE__ */ __name((...keys) => keys.every((k) => requiredInt(p[k])), "need");
  try {
    let result2;
    switch (command.type) {
      case "BUILD_FACILITY":
        if (!need2("x", "y"))
          return { ok: false, error: "\u5EFA\u7BC9\u5EA7\u6A19\u304C\u4E0D\u6B63\u3067\u3059" };
        result2 = place(f, p.kind, p.x, p.y, p.rotation ?? 0);
        break;
      case "REMOVE_AT":
        if (!need2("x", "y"))
          return { ok: false, error: "\u64A4\u53BB\u5EA7\u6A19\u304C\u4E0D\u6B63\u3067\u3059" };
        result2 = remove(f, p.x, p.y);
        return { ok: result2 !== "\u64A4\u53BB\u5BFE\u8C61\u304C\u3042\u308A\u307E\u305B\u3093", result: result2, error: result2 === "\u64A4\u53BB\u5BFE\u8C61\u304C\u3042\u308A\u307E\u305B\u3093" ? result2 : void 0 };
      case "PLACE_BELT":
        if (!need2("x1", "y1", "x2", "y2"))
          return { ok: false, error: "\u30D9\u30EB\u30C8\u5EA7\u6A19\u304C\u4E0D\u6B63\u3067\u3059" };
        result2 = beltLine(f, p.x1, p.y1, p.x2, p.y2);
        break;
      case "SELECT_RECIPE":
        result2 = selectRecipe(f, p.buildingId, p.recipeId);
        break;
      case "SET_WAREHOUSE":
        result2 = setWarehouseMode(f, p.buildingId, p.mode, p.filter ?? "");
        break;
      case "SET_SHIPPING_GROUPS":
        result2 = setShippingGroups(f, p.groups);
        break;
      case "DEPLOY_UNIT":
        if (!need2("slot", "column", "row"))
          return { ok: false, error: "\u914D\u7F6E\u5148\u304C\u4E0D\u6B63\u3067\u3059" };
        return normalizeBattleAction(deployFromHand(b, p.slot, p.column, p.row), "\u914D\u7F6E\u5148\u307E\u305F\u306F\u624B\u672D\u304C\u7121\u52B9\u3067\u3059");
      case "SELF_DESTRUCT":
        if (!need2("column", "row"))
          return { ok: false, error: "\u5BFE\u8C61\u304C\u4E0D\u6B63\u3067\u3059" };
        return normalizeBattleAction(selfDestruct(b, p.column, p.row), "\u81EA\u58CA\u5BFE\u8C61\u304C\u7121\u52B9\u3067\u3059");
      case "PLAY_CARD":
        if (!need2("slot"))
          return { ok: false, error: "\u624B\u672D\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059" };
        return normalizeSupport(activateSupportFromHand(b, p.slot, p.target ?? null));
      default:
        return { ok: false, error: "\u672A\u5BFE\u5FDC\u306E\u547D\u4EE4\u3067\u3059: " + command.type };
    }
    return { ok: result2 === null, error: result2 ?? void 0 };
  } catch (e2) {
    return { ok: false, error: "\u547D\u4EE4\u306E\u5B9F\u884C\u306B\u5931\u6557\u3057\u307E\u3057\u305F", detail: String(e2?.message || e2) };
  }
}
__name(executeCommand, "executeCommand");

// src/game-session-controller.js
var reject2 = /* @__PURE__ */ __name((error) => ({ ok: false, error, message: error }), "reject");
function createGameSessionController({
  factory: factory2,
  battle: battle3,
  tutorial: tutorial2,
  online: online2,
  screen: screen3,
  menu,
  clearInteraction: clearInteraction2,
  refreshGame,
  refreshOnlineView,
  updateHud: updateHud2,
  resetClock,
  note: note2,
  onModeChange = /* @__PURE__ */ __name(() => {
  }, "onModeChange")
}) {
  let mode = "menu";
  let onlinePhase = "closed";
  function setMode(next) {
    if (mode === next) return;
    mode = next;
    screen3.setInteractive(canInteract());
    onModeChange(mode);
  }
  __name(setMode, "setMode");
  function canInteract() {
    return mode === "cpu" || mode === "training" || mode === "online" && online2.canCommand;
  }
  __name(canInteract, "canInteract");
  function enterMenu(chapters = false) {
    if (mode === "online") {
      note2("\u30AA\u30F3\u30E9\u30A4\u30F3\u5BFE\u6226\u3092\u7D42\u4E86\u3057\u3066\u304B\u3089\u30E1\u30CB\u30E5\u30FC\u3078\u623B\u3063\u3066\u304F\u3060\u3055\u3044\u3002");
      return false;
    }
    if (mode === "training") tutorial2.exit();
    setMode("menu");
    clearInteraction2();
    screen3.showFactory();
    resetClock();
    if (chapters) menu.openChapters();
    else menu.open();
    return true;
  }
  __name(enterMenu, "enterMenu");
  function beginCpu() {
    if (mode !== "menu") return false;
    setMode("cpu");
    resetLocalMatch(factory2, battle3);
    clearInteraction2();
    refreshGame();
    screen3.showBattle();
    updateHud2(true);
    resetClock();
    menu.close();
    return true;
  }
  __name(beginCpu, "beginCpu");
  function beginTraining(chapter) {
    if (mode !== "menu") return false;
    setMode("training");
    menu.close();
    tutorial2.begin(chapter);
    updateHud2(true);
    resetClock();
    return true;
  }
  __name(beginTraining, "beginTraining");
  function beginOnline() {
    if (mode !== "menu") return false;
    setMode("online");
    onlinePhase = "closed";
    clearInteraction2();
    screen3.showFactory();
    resetClock();
    menu.close();
    online2.show();
    return true;
  }
  __name(beginOnline, "beginOnline");
  function onOnlineState(snapshot) {
    if (mode !== "online" || snapshot.phase === onlinePhase) return;
    const wasPlaying = onlinePhase === "playing";
    onlinePhase = snapshot.phase;
    screen3.setInteractive(canInteract());
    if (wasPlaying && onlinePhase !== "playing" || onlinePhase === "disconnected" || onlinePhase === "syncing") {
      clearInteraction2();
    }
    resetClock();
  }
  __name(onOnlineState, "onOnlineState");
  function onOnlineView(view, { newMatch = false } = {}) {
    if (mode !== "online") return;
    if (newMatch) {
      clearInteraction2();
      refreshGame();
      updateHud2(true);
    } else {
      refreshOnlineView();
    }
  }
  __name(onOnlineView, "onOnlineView");
  function onOnlineExit() {
    if (mode !== "online") return;
    onlinePhase = "closed";
    setMode("menu");
    enterMenu();
  }
  __name(onOnlineExit, "onOnlineExit");
  function dispatch(type, payload) {
    if (mode === "online") return online2.command(type, payload);
    if (!canInteract()) return reject2("\u5BFE\u6226\u30FB\u6F14\u7FD2\u3092\u958B\u59CB\u3057\u3066\u304B\u3089\u64CD\u4F5C\u3057\u3066\u304F\u3060\u3055\u3044");
    if (mode === "cpu") return executeCommand({ factory: factory2, battle: battle3 }, { type, payload });
    const error = tutorial2.beforeCommand(type, payload);
    if (error) return reject2(error);
    const name = itemName(factory2.hand[payload?.slot]);
    const result2 = executeCommand({ factory: factory2, battle: battle3 }, { type, payload });
    tutorial2.afterCommand(type, name, result2, payload);
    return result2;
  }
  __name(dispatch, "dispatch");
  screen3.setInteractive(false);
  return {
    get mode() {
      return mode;
    },
    get isMenuOpen() {
      return mode === "menu";
    },
    get isOnline() {
      return mode === "online";
    },
    get team() {
      return mode === "online" ? online2.team ?? 0 : 0;
    },
    canInteract,
    enterMenu,
    beginCpu,
    beginTraining,
    beginOnline,
    onOnlineState,
    onOnlineView,
    onOnlineExit,
    dispatch
  };
}
__name(createGameSessionController, "createGameSessionController");

// src/game-screen-controller.js
function createGameScreenController({ factory: factory2, battle: battle3, dock, floating, button: button3, renderBattle, canSwitch = /* @__PURE__ */ __name(() => true, "canSwitch") }) {
  let current2 = "factory";
  let interactive = false;
  function syncFloating() {
    if (!floating) return;
    const visible = interactive && current2 === "factory";
    floating.style.display = visible ? "" : "none";
    floating.inert = !visible;
  }
  __name(syncFloating, "syncFloating");
  function show(screen3) {
    const changed = current2 !== screen3;
    current2 = screen3;
    const inBattle = screen3 === "battle";
    battle3.hidden = !inBattle;
    factory2.hidden = inBattle;
    dock.hidden = inBattle;
    syncFloating();
    button3.textContent = inBattle ? "\u25A6 \u5DE5\u696D\u753B\u9762\u3078\u623B\u308B" : "\u2694 \u6226\u95D8\u753B\u9762";
    if (inBattle && changed) renderBattle();
  }
  __name(show, "show");
  function setInteractive(enabled) {
    interactive = enabled;
    for (const node3 of [factory2, battle3, dock]) {
      if (node3) node3.inert = !enabled;
    }
    button3.disabled = !enabled;
    syncFloating();
  }
  __name(setInteractive, "setInteractive");
  function showFactory() {
    show("factory");
  }
  __name(showFactory, "showFactory");
  function showBattle() {
    show("battle");
  }
  __name(showBattle, "showBattle");
  button3.onclick = () => {
    if (canSwitch()) show(current2 === "battle" ? "factory" : "battle");
  };
  showFactory();
  return { showFactory, showBattle, setInteractive, get isBattleVisible() {
    return current2 === "battle";
  } };
}
__name(createGameScreenController, "createGameScreenController");

// src/app.js
console.info("[Factory Card Game] v4.8.0-alpha.3.61");
var session = null;
var state = initialState();
var battle2 = createBattle(state);
var note = createGameNotice({
  hint: document.querySelector("#hint"),
  log: document.querySelector("#log")
});
var diagnostics = createRuntimeDiagnostics();
var factoryDiagnostics = createFactoryDiagnostics();
var dispatchGame = /* @__PURE__ */ __name((type, payload) => session.dispatch(type, payload), "dispatchGame");
function commandError(type, payload) {
  const response = dispatchGame(type, payload);
  return response.ok ? null : response.error || "\u64CD\u4F5C\u306B\u5931\u6557\u3057\u307E\u3057\u305F";
}
__name(commandError, "commandError");
var online = createOnlineAdapter({
  state,
  battle: battle2,
  onView: /* @__PURE__ */ __name((view, change) => session.onOnlineView(view, change), "onView"),
  onState: /* @__PURE__ */ __name((snapshot) => session.onOnlineState(snapshot), "onState"),
  onStatus: note,
  onExit: /* @__PURE__ */ __name(() => session.onOnlineExit(), "onExit")
});
var getTeam = /* @__PURE__ */ __name(() => session?.team ?? 0, "getTeam");
var battleUI = mountBattle(battle2, document.querySelector("#battlePreview"), () => {
}, dispatchGame, getTeam);
loadBattleStats(battle2);
var hud = createGameHud({
  factory: state,
  battle: battle2,
  getTeam,
  elements: {
    time: document.querySelector("#time"),
    money: document.querySelector("#money"),
    preparation: document.querySelector("#preparationMini"),
    hand: document.querySelector("#factoryHandStatus"),
    ally: {
      root: document.querySelector("#allyMini"),
      hp: document.querySelector("#allyHpMini"),
      bar: document.querySelector("#allyHpBar")
    },
    enemy: {
      root: document.querySelector("#enemyMini"),
      hp: document.querySelector("#enemyHpMini"),
      bar: document.querySelector("#enemyHpBar")
    }
  }
});
var updateHud = hud.update;
var overlay = document.querySelector("#uiOverlay");
var modal = document.querySelector("#modalPanel");
var gameModal = createGameModal({
  overlay,
  panel: modal,
  onReset: /* @__PURE__ */ __name(() => facilityDetails.clear(), "onReset")
});
var { open: modalBase, close: hideModal } = gameModal;
var { confirmRemove, openShipping } = createFactoryActionModals({
  state,
  openModal: modalBase,
  closeModal: hideModal,
  commandError,
  note,
  onRemoved: /* @__PURE__ */ __name(() => boardController.afterRemoval(), "onRemoved")
});
var facilityDetails = createFacilityDetails({
  state,
  overlay,
  openModal: modalBase,
  commandError,
  note,
  isOnline: /* @__PURE__ */ __name(() => session?.isOnline ?? false, "isOnline"),
  confirmRemove,
  factoryDiagnostics
});
var { open: openFacility, refresh: refreshActiveFacility, updateLive: updateLiveFacility } = facilityDetails;
var alertPanel = createAlertPanel({
  button: document.querySelector("#factoryAlertButton"),
  read: /* @__PURE__ */ __name(() => factoryDiagnostics.alerts(), "read"),
  openModal: modalBase,
  closeModal: hideModal,
  locate: /* @__PURE__ */ __name((x, y) => boardController.locateDiagnostic(x, y), "locate"),
  element: elem
});
var boardController = createFactoryBoardController({
  state,
  elements: {
    board: document.querySelector("#board"),
    viewport: document.querySelector(".board-scroll"),
    selector: document.querySelector("#kind"),
    floatBar: document.querySelector("#floatingActions"),
    dock: document.querySelector("#dock"),
    cards: document.querySelector("#buildingCards"),
    tabs: document.querySelectorAll(".tab"),
    dockToggle: document.querySelector("#dockToggle"),
    beltButton: document.querySelector("#belts")
  },
  commandError,
  note,
  openFacility,
  openShipping,
  confirmRemove,
  openModal: modalBase,
  closeModal: hideModal,
  factoryDiagnostics,
  updateHud,
  canInteract: /* @__PURE__ */ __name(() => session?.canInteract() ?? false, "canInteract"),
  afterDraw: /* @__PURE__ */ __name(() => {
    alertPanel.refresh();
    updateHud();
  }, "afterDraw")
});
var { draw, drawDock, positionFloat } = boardController;
document.querySelector("#pauseInfo").onclick = () => {
  const panel2 = modalBase("\u57FA\u672C\u64CD\u4F5C");
  panel2.append(elem("p", "", "\u5EFA\u7BC9\uFF1A\u4E0B\u306E\u30E1\u30CB\u30E5\u30FC\u3067\u9078\u3073\u3001\u76E4\u9762\u3092\u30BF\u30C3\u30D7\u2192 \u2713\u3067\u6C7A\u5B9A\u3001\u21BB\u3067\u56DE\u8EE2\u3001\xD7\u3067\u89E3\u9664\u3002\u65BD\u8A2D\u3092\u30BF\u30C3\u30D7\u3059\u308B\u3068\u8A73\u7D30\u753B\u9762\u304C\u958B\u304D\u307E\u3059\u3002\u30D9\u30EB\u30C8\u306F\u59CB\u70B9\u3068\u7D42\u70B9\u3092\u9078\u3073\u307E\u3059\u3002\u51FA\u8377\u533A\u753B\u306F\u5883\u754C\u7DDA\u3092\u30BF\u30C3\u30D7\u3057\u3066\u8A2D\u5B9A\u3057\u307E\u3059\u3002"));
};
var screen2 = createGameScreenController({
  factory: document.querySelector(".workarea"),
  battle: document.querySelector("#battlePreview"),
  dock: document.querySelector("#dock"),
  floating: document.querySelector("#floatingActions"),
  button: document.querySelector("#battleButton"),
  renderBattle: /* @__PURE__ */ __name(() => battleUI.render(), "renderBattle"),
  canSwitch: /* @__PURE__ */ __name(() => session?.canInteract() ?? false, "canSwitch")
});
var runtime = createMatchRuntime({
  factory: state,
  battle: battle2,
  getTutorial: /* @__PURE__ */ __name(() => session?.mode === "training" ? tutorial : null, "getTutorial"),
  isMenuOpen: /* @__PURE__ */ __name(() => session?.isMenuOpen ?? true, "isMenuOpen"),
  isOnline: /* @__PURE__ */ __name(() => session?.isOnline ?? false, "isOnline"),
  isBattleVisible: /* @__PURE__ */ __name(() => screen2.isBattleVisible, "isBattleVisible"),
  renderFactory: /* @__PURE__ */ __name(() => {
    draw();
    positionFloat();
  }, "renderFactory"),
  renderBattle: /* @__PURE__ */ __name(() => battleUI.render(), "renderBattle"),
  animateBattle: battleUI.animate,
  updateHud,
  updateLiveFacility,
  reportError: diagnostics.report
});
function clearInteraction({ tutorial: tutorial2 = false } = {}) {
  factoryDiagnostics.reset();
  boardController.resetInput({ tutorial: tutorial2 });
  hideModal();
  closeCardDetail();
  battleUI.resetInteraction();
}
__name(clearInteraction, "clearInteraction");
var menuButton = document.querySelector("#openMenuButton");
var mainMenu = mountMainMenu({
  openTutorial: /* @__PURE__ */ __name((chapter) => session.beginTraining(chapter), "openTutorial"),
  openOnline: /* @__PURE__ */ __name(() => session.beginOnline(), "openOnline"),
  openBattle: /* @__PURE__ */ __name(() => session.beginCpu(), "openBattle")
});
var tutorial = createTutorial({
  factory: state,
  battle: battle2,
  openChapterMenu: /* @__PURE__ */ __name(() => session.enterMenu(true), "openChapterMenu"),
  getUIState: /* @__PURE__ */ __name(() => {
    const shippingOpen = !overlay.hidden && modal.classList.contains("shipping-modal");
    return {
      ...boardController.getTutorialState(),
      detailItem: getCardDetailItem(),
      removalOpen: !overlay.hidden && !!modal.querySelector(".modal-actions .danger"),
      warehouseOptionsOpen: !overlay.hidden && !!modal.querySelector(".warehouse-mode-select .game-picker-options:not([hidden])"),
      ...facilityDetails.getTutorialState(),
      detailPath: getCardDetailPath(),
      shippingOpen,
      shippingDraft: shippingOpen && [1, 3].every((i) => modal.querySelector(`[data-shipping-edge="${i}"]`)?.classList.contains("separated")) && [0, 2].every((i) => modal.querySelector(`[data-shipping-edge="${i}"]`)?.classList.contains("joined")),
      shippingEdges: Array.from(modal.querySelectorAll("[data-shipping-edge]")).map((edge2) => edge2.classList.contains("joined")),
      supportPending: battleUI.hasPendingSupport(),
      supportPhase: battleUI.pendingSupportPhase()
    };
  }, "getUIState"),
  resetUI: /* @__PURE__ */ __name(() => clearInteraction({ tutorial: true }), "resetUI"),
  openFactory: screen2.showFactory,
  openBattle: screen2.showBattle,
  draw,
  updateDock: drawDock
});
session = createGameSessionController({
  factory: state,
  battle: battle2,
  tutorial,
  online,
  screen: screen2,
  menu: mainMenu,
  clearInteraction,
  updateHud,
  resetClock: runtime.resetClock,
  note,
  onModeChange: /* @__PURE__ */ __name((mode) => {
    menuButton.disabled = mode === "online";
    menuButton.title = mode === "online" ? "\u30AA\u30F3\u30E9\u30A4\u30F3\u5BFE\u6226\u4E2D\u306F\u30E1\u30CB\u30E5\u30FC\u3078\u623B\u308C\u307E\u305B\u3093" : "";
  }, "onModeChange"),
  refreshGame: /* @__PURE__ */ __name(() => {
    drawDock();
    draw();
    positionFloat();
    battleUI.render(true);
  }, "refreshGame"),
  refreshOnlineView: /* @__PURE__ */ __name(() => {
    refreshActiveFacility();
    updateLiveFacility();
    draw();
    positionFloat();
    battleUI.render();
    updateHud();
  }, "refreshOnlineView")
});
menuButton.onclick = () => session.enterMenu();
drawDock();
note("\u8A2D\u5099\u3092\u9078\u3073\u3001\u5DE5\u5834\u30DE\u30C3\u30D7\u3067\u914D\u7F6E\u5148\u3092\u30BF\u30C3\u30D7\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
draw();
runtime.start();
registerCardData().catch((error) => console.warn("Card details unavailable", error));
