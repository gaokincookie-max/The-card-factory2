// Factory runtime simulation: warehouse dispatch, facility production, and conveyor arbitration.
// Public rules/commands are defined in engine.js; this module is UI-independent.
import {FACTORY_ECONOMY} from './factory-economy-config.js';
import {nextRandom} from './random.js';
import {warehouseMatches} from './warehouse-policy.js';
import {catalog} from './facility-catalog.js';
import {recipes} from './production-catalog.js';
import {within, bounds, dir, buildingAt, beltAt} from './factory-geometry.js';
import {inventoryCount, warehouseStock, decodeItem, encodeItem, itemName, isUnit} from './factory-items.js';
import {shippingCell} from './factory-shipping.js';
const has = (b, r) => Object.entries(r.input).every(([k, n]) => inventoryCount(b, k) >= n);
function outbound(s, b, item) {
    const p = bounds(b), v = dir(b.rotation);
    const output = [];
    if (catalog[b.kind].resource) {
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
            for (let i = 0; i < (dx !== 0 ? p.h : p.w); i++) {
                const x = dx === 1 ? p.x + p.w : dx === -1 ? p.x - 1 : p.x + i;
                const y = dy === 1 ? p.y + p.h : dy === -1 ? p.y - 1 : p.y + i;
                const bt = beltAt(s, x, y);
                if (bt) output.push(bt);
            }
        }
        const count = output.length;
        for (let j = 0; j < count; j++) {
            const bt = output[(b.dispatched + j) % count];
            if (!bt.item) {
                b.dispatched = (b.dispatched + j + 1) % count;
                bt.item = item;
                bt.phase = 0;
                return true;
            }
        }
        return false;
    }
    for (let i = 0; i < (v[0] !== 0 ? p.h : p.w); i++) {
        const x = v[0] === 1 ? p.x + p.w : v[0] === -1 ? p.x - 1 : p.x + i;
        const y = v[1] === 1 ? p.y + p.h : v[1] === -1 ? p.y - 1 : p.y + i;
        const bt = beltAt(s, x, y);
        if (bt && !bt.item) output.push(bt);
    }
    if (!output.length) return false;
    const bt = output[b.dispatched % output.length];
    b.dispatched++;
    bt.item = item;
    bt.phase = 0;
    return true;
}
function chooseWarehouse(s, b) {
    const available = warehouseStock(b).filter(({item}) => warehouseMatches(item, b.warehouseMode, b.warehouseFilter));
    const total = available.reduce((n, a) => n + a.count, 0);
    if (!total) return null;
    let roll = Math.floor(nextRandom(s) * total);
    for (const entry of available) {
        if (roll < entry.count) return entry.key;
        roll -= entry.count;
    }
    return null;
}
function dispatchWarehouse(s, b, dt) {
    if (b.warehouseMode === 'paused') return;
    // Pause outbound only; incoming belts keep working.
    b.warehouseClock += dt;
    if (b.warehouseCool > 0) {
        b.warehouseCool = Math.max(0, b.warehouseCool - dt);
        return;
    }
    const delay = FACTORY_ECONOMY.warehouseDispatchSeconds[b.warehouseMode];
    if (!delay || b.warehouseClock < delay) return;
    const key = chooseWarehouse(s, b);
    if (key === null) return;
    if (outbound(s, b, decodeItem(key))) {
        b.inventory[key]--;
        b.warehouseClock = 0;
    }
}
export function runBuildings(s, dt) {
    for (const b of s.buildings) {
        if (catalog[b.kind].module) {
            if (b.output) {
                if (outbound(s, b, b.output)) {
                    b.output = null;
                    b.moduleInput = null;
                    b.moduleResult = null;
                }else continue;
            }
            const stock = Object.entries(b.inventory).find(([key, n]) => n > 0);
            if (!stock) {
                b.progress = 0;
                continue;
            }
            const [key] = stock, item = decodeItem(key), mod = catalog[b.kind].module;
            b.moduleInput = item;
            b.moduleResult = isUnit(item.name) && !item.mods.includes(mod) ? {name: item.name, mods: [...item.mods, mod]} : item;
            b.progress += dt * FACTORY_ECONOMY.progressUnitsPerSecond * (b.fastUntil > s.tick ? FACTORY_ECONOMY.productionBoostMultiplier : 1);
            if (b.progress >= FACTORY_ECONOMY.moduleProcessingWork) {
                b.inventory[key]--;
                b.output = b.moduleResult;
                b.progress = 0;
            }
            continue;
        }
        if (b.kind.startsWith('warehouse')) {
            dispatchWarehouse(s, b, dt);
            continue;
        }
        if (catalog[b.kind].resource) {
            b.cycle += dt;
            if (b.cycle >= FACTORY_ECONOMY.miningCycleSeconds) {
                if (outbound(s, b, catalog[b.kind].resource)) {
                    b.cycle -= FACTORY_ECONOMY.miningCycleSeconds;
                }else b.cycle = FACTORY_ECONOMY.miningCycleSeconds;
            }
            continue;
        }
        const list = recipes[b.kind];
        if (!list) continue;
        if (b.output) {
            if (outbound(s, b, b.output)) b.output = null; else continue;
        }
        let rec = list.find(r => r.id === b.recipe);
        if (b.mode === 'auto' && !rec) {
            rec = list.find(r => has(b, r));
            if (rec) b.recipe = rec.id;
        }
        if (!rec || !has(b, rec)) {
            b.progress = 0;
            continue;
        }
        b.progress += dt * FACTORY_ECONOMY.progressUnitsPerSecond * (b.fastUntil > s.tick ? FACTORY_ECONOMY.productionBoostMultiplier : 1);
        if (b.progress >= rec.seconds * FACTORY_ECONOMY.progressUnitsPerSecond) {
            for (const [k, n]of Object.entries(rec.input)) {
                let left = n;
                for (const key of Object.keys(b.inventory)) {
                    if (decodeItem(key).name !== k) continue;
                    const take = Math.min(left, b.inventory[key]);
                    b.inventory[key] -= take;
                    left -= take;
                    if (left === 0) break;
                }
            }
            b.output = {name: rec.name, mods: []};
            b.progress = 0;
        }
    }
}
export function routeBelts(s, dt) {
    const byId = new Map(s.belts.map(b => [b.id, b]));
    for (const b of s.belts) b.phase = Math.min(1, b.phase + dt * FACTORY_ECONOMY.beltCellsPerSecond);
    const intents = [];
    for (const b of s.belts) {
        if (!b.item || b.phase < 1) continue;
        for (let j = 0; j < b.next.length; j++) {
            const ix = (b.turn + j) % b.next.length, target = byId.get(b.next[ix]);
            if (target && !target.item) {
                intents.push({from: b, to: target, item: b.item, ix});
                break;
            }
        }
    }
    // ordered arbitration, one item per cell
    const incoming = new Map();
    for (const intent of intents) {
        const k = intent.to.id;
        if (!incoming.has(k)) incoming.set(k, []);
        incoming.get(k).push(intent);
    }
    for (const [toId, candidates] of incoming) {
        const target = byId.get(toId);
        if (!target || target.item) continue;
        const order = target.previous || [];
        const start = target.mergeTurn || 0;
        const sorted = candidates.sort((a, b) => ((order.indexOf(a.from.id) - start + order.length) % Math.max(1, order.length)) - ((order.indexOf(b.from.id) - start + order.length) % Math.max(1, order.length)));
        const m = sorted.find(q => q.from.item);
        if (!m) continue;
        target.item = m.item;
        target.phase = 0;
        m.from.item = null;
        m.from.phase = 0;
        m.from.turn = (m.ix + 1) % Math.max(1, m.from.next.length);
        target.mergeTurn = (order.indexOf(m.from.id) + 1) % Math.max(1, order.length);
    }
    for (const b of s.belts) {
        if (!b.item || b.phase < 1 || b.next.length) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => within(b.x + dx, b.y + dy, 11, 11, 2, 2))) {
            const adjacent = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [b.x + dx, b.y + dy]).filter(([x, y]) => within(x, y, 11, 11, 2, 2));
            if (adjacent.some(([x, y]) => shippingCell(s, x, y, b.item))) {
                b.item = null;
                b.phase = 0;
            }
            continue;
        }
        const neighbours = [[1, 0], [0, 1], [-1, 0], [0, -1]];
        for (let k = 0; k < 4; k++) {
            const [dx, dy] = neighbours[k], candidate = buildingAt(s, b.x + dx, b.y + dy);
            if (!candidate || catalog[candidate.kind].resource) continue;
            const p = bounds(candidate), f = dir(candidate.rotation);
            if (!candidate.kind.startsWith('warehouse') && (f[0] && dx !== f[0] || f[1] && dy !== f[1])) continue;
            if (!candidate.kind.startsWith('warehouse') && ((f[0] === 1 && b.x !== p.x - 1) || (f[0] === -1 && b.x !== p.x + p.w) || (f[1] === 1 && b.y !== p.y - 1) || (f[1] === -1 && b.y !== p.y + p.h))) continue;
            if (candidate.kind.startsWith('warehouse') && ((f[0] === 1 && b.x === p.x + p.w) || (f[0] === -1 && b.x === p.x - 1) || (f[1] === 1 && b.y === p.y + p.h) || (f[1] === -1 && b.y === p.y - 1))) continue;
            if (candidate.kind.startsWith('warehouse') && Object.values(candidate.inventory).reduce((a, n) => a + n, 0) >= (FACTORY_ECONOMY.warehouseCapacity[candidate.kind])) continue;
            const key = candidate.kind.startsWith('warehouse') || catalog[candidate.kind].module ? encodeItem(b.item) : itemName(b.item);
            candidate.inventory[key] = (candidate.inventory[key] || 0) + 1;
            b.item = null;
            b.phase = 0;
            break;
        }
    }
}
