// Facility definitions. Edit cost and footprint here; do not edit engine logic.
export const catalog = {
    iron: { name: '鉄鉱石採集', size: [2, 2], cost: 12, resource: '鉄鉱石' },
    copper: { name: '銅鉱石採集', size: [2, 2], cost: 12, resource: '銅鉱石' },
    oil: { name: '原油採集', size: [2, 2], cost: 12, resource: '原油' },
    chem: { name: '化学資源採集', size: [2, 2], cost: 12, resource: '化学資源' },
    smelter: { name: '加工炉', size: [1, 1], cost: 20 },
    assembler: { name: '組立加工機', size: [2, 2], cost: 32 },
    infantry: { name: '歩兵・軽兵器工場', size: [3, 2], cost: 50 },
    vehicle: { name: '車両・重工業工場', size: [3, 3], cost: 75 },
    special: { name: '電子・特殊工場', size: [3, 2], cost: 55 },
    support: { name: '補助・軍需工場', size: [3, 2], cost: 50 },
    warehouseSmall: { name: '小型倉庫', size: [1, 1], cost: 25 },
    warehouseLarge: { name: '大型倉庫', size: [2, 2], cost: 60 },
    moduleAttack: { name: '攻撃強化モジュール', size: [1, 1], cost: 35, module: 'attack' },
    moduleHP: { name: '耐久強化モジュール', size: [1, 1], cost: 35, module: 'hp' },
    moduleReload: { name: '装填強化モジュール', size: [1, 1], cost: 35, module: 'reload' }
};
