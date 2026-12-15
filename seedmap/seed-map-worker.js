/* Фоновый расчёт карты мира по сиду.
   Движок: Cubiomes (MIT, Cubitect), сборка seedmaps-engine-wasm (MIT).
   Точные алгоритмы Minecraft Java Edition 1.21: биомы, структуры, спавн. */
import createModule from './seed_engine.js';

const VER = 28; // Cubiomes MCVersion: 1.21
const mod = await createModule();

// Типы структур, которые движок умеет считать по сетке регионов.
const structures = new Map();
{
    const count = mod._wasm_structure_type_count();
    for (let i = 0; i < count; i++) {
        const len = mod._wasm_structure_name_length(i);
        if (len <= 0) continue;
        const name = mod.UTF8ToString(mod._wasm_structure_name_ptr(i), len);
        if (!name || structures.has(name)) continue;
        structures.set(name, { id: i, step: mod._wasm_structure_region_size(i, VER) });
    }
}

// Цвета и имена биомов для Java 1.21 (один раз при загрузке).
const colors = {};
const names = {};
{
    const ptr = mod._malloc(768);
    mod._wasm_biome_colors(ptr);
    const rgb = new Uint8Array(768);
    rgb.set(new Uint8Array(mod.HEAPU8.buffer, ptr, 768));
    mod._free(ptr);
    for (let id = 0; id < 256; id++) {
        const r = rgb[id * 3], g = rgb[id * 3 + 1], b = rgb[id * 3 + 2];
        if (!(r || g || b)) continue;
        colors[id] = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
        const len = mod._wasm_biome_name_length(VER, id);
        names[id] = len > 0 ? mod.UTF8ToString(mod._wasm_biome_name_ptr(VER, id), len) : '';
    }
}

postMessage({ type: 'meta', colors, names });

let currentSeed = '';
let curLo = 0;
let curHi = 0;
let handle = 0;

function splitSeed(seedText) {
    const seed = BigInt(String(seedText));
    return [
        Number(BigInt.asUintN(32, seed)),
        Number(BigInt.asUintN(32, seed >> 32n))
    ];
}

function ensureSeed(seedText) {
    if (currentSeed === seedText && handle) return;
    if (handle) {
        try { mod._wasm_destroy(handle); } catch (e) { /* ignore */ }
        handle = 0;
    }
    const [lo, hi] = splitSeed(seedText);
    curLo = lo;
    curHi = hi;
    mod._wasm_init(VER, 0, lo, hi);
    handle = mod._wasm_create(VER, 0, lo, hi);
    currentSeed = seedText;
}

function findStructures(keys, box) {
    const out = [];
    const x0 = box.x0, z0 = box.z0, x1 = box.x1, z1 = box.z1;
    const cx0 = Math.floor(x0 / 16), cx1 = Math.floor((x1 - 1) / 16);
    const cz0 = Math.floor(z0 / 16), cz1 = Math.floor((z1 - 1) / 16);
    const ptr = mod._malloc(8);
    try {
        for (const key of keys) {
            const info = structures.get(key);
            if (!info || info.step <= 1) continue;
            const step = info.step;
            const rx0 = Math.floor(cx0 / step) - 1;
            const rx1 = Math.ceil(cx1 / step) + 1;
            const rz0 = Math.floor(cz0 / step) - 1;
            const rz1 = Math.ceil(cz1 / step) + 1;
            for (let rx = rx0; rx <= rx1; rx++) {
                for (let rz = rz0; rz <= rz1; rz++) {
                    const ok = mod._wasm_structure_pos(info.id, VER, curLo, curHi, rx, rz, ptr);
                    if (!ok) continue;
                    const x = mod.getValue(ptr, 'i32');
                    const z = mod.getValue(ptr + 4, 'i32');
                    if (x < x0 || x >= x1 || z < z0 || z >= z1) continue;
                    if (mod._wasm_structure_viable(info.id, x, z) === 1) out.push({ t: key, x, z });
                }
            }
        }
    } finally {
        mod._free(ptr);
    }
    return out;
}

self.onmessage = (e) => {
    const msg = e.data || {};
    const id = msg.id;
    try {
        if (msg.type === 'spawn') {
            ensureSeed(msg.seed);
            const ptr = mod._malloc(8);
            let spawn = null;
            try {
                if (mod._wasm_ctx_get_spawn(handle, ptr)) {
                    spawn = { x: mod.getValue(ptr, 'i32'), z: mod.getValue(ptr + 4, 'i32') };
                }
            } finally {
                mod._free(ptr);
            }
            postMessage({ id, ok: true, spawn });
            return;
        }
        if (msg.type === 'render') {
            ensureSeed(msg.seed);
            const w = msg.w | 0, h = msg.h | 0;
            const count = w * h;
            const ptr = mod._malloc(count * 4);
            if (!ptr) throw new Error('нет памяти');
            const cells = new Int32Array(count);
            try {
                const rc = mod._wasm_ctx_generate_biomes(handle, msg.x | 0, msg.z | 0, w, h, msg.scale | 0, msg.y | 0, ptr);
                if (rc !== 0) throw new Error('биомы: код ' + rc);
                cells.set(new Int32Array(mod.HEAP32.buffer, ptr, count));
            } finally {
                mod._free(ptr);
            }
            let markers = null;
            if (Array.isArray(msg.structures)) markers = findStructures(msg.structures, msg.box);
            postMessage({ id, ok: true, cells, markers }, [cells.buffer]);
            return;
        }
        if (msg.type === 'structures') {
            ensureSeed(msg.seed);
            const markers = findStructures(Array.isArray(msg.structures) ? msg.structures : [], msg.box);
            postMessage({ id, ok: true, markers });
            return;
        }
        postMessage({ id, ok: false, error: 'неизвестный запрос' });
    } catch (err) {
        postMessage({ id, ok: false, error: String((err && err.message) || err) });
    }
};
