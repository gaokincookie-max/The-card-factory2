// Bounded, presentation-only impact stream. Not part of simulation/save state.
const streams = new WeakMap();
const LIMIT = 128;
export function clearBattleVisualEvents(battle) { streams.delete(battle); }
export function readBattleVisualEvents(battle) {
    return streams.get(battle)?.events ?? [];
}
export function recordBattleImpact(battle, target, kind, amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    let stream = streams.get(battle);
    if (!stream) streams.set(battle, stream = { next: 1, events: [] });
    stream.events.push({
        seq: stream.next++, time: battle.time, kind, amount,
        team: target.team, column: target.column ?? null, row: target.row ?? null,
        unitId: target.id ?? null
    });
    if (stream.events.length > LIMIT) stream.events.splice(0, stream.events.length - LIMIT);
}
