/** Approved game constants. Change values here when balancing, not in UI.
 * Other numeric tuning remains in the original engine and battle modules until migrated.
 */
export const FACTORY_RULES = Object.freeze({
    boardSize: 24,
    startMaterials: 100,
    materialsPerSecond: 1,
    maxStepSeconds: 0.2
});
export const BATTLE_RULES = Object.freeze({
    preparationSeconds: 300,
    headquartersHP: 10000,
    debrisSeconds: 10,
    columns: 5,
    rows: 2
});
