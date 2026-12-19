// Il tavolo aperto in Tabletop Simulator 2 dopo il caricamento su Steam Cloud: Stella ci mette gli
// oggetti esportati, oppure aggiorna gli oggetti di Stella già sul tavolo (vedi tableUpdate.ts),
// lasciando posizioni, ordine dei mazzi e carte in mano come sono. Tutto passa da lua.run,
// che richiede un tavolo ospitato su questo computer.

import { readFile, writeFile } from 'fs/promises'
import type { TableUpdateResult } from '../../shared/export'
import { TtsClient } from './automation'
import { freshPieces, planUpdate, type TtsData } from './tableUpdate'

/** Nome dell'argomento di lua.run con il codice da eseguire */
export const LUA_SOURCE_ARG = 'script'
const LUA_TIMEOUT = 60_000
/** Distanza fra gli oggetti messi sul tavolo, in unità di TTS */
const SPACING = 5

/** Stringa lunga di Lua che contiene il testo così com'è: [==[ … ]==] con abbastanza = */
export function luaLongString(text: string): string {
  let eq = ''
  while (text.includes(`]${eq}]`)) eq += '='
  // una riga vuota iniziale verrebbe tolta da Lua: il testo comincia sempre con {
  return `[${eq}[${text}]${eq}]`
}

/** Stringa di Lua fra virgolette: le sequenze di JSON per \ " e a capo valgono anche in Lua */
const luaQuoted = (s: string): string => JSON.stringify(s)

/**
 * Lua che crea un oggetto salvato (uno degli ObjectStates), bloccato in aria sopra il tavolo
 * finché layoutLua non lo mette al suo posto; restituisce il GUID
 */
export function spawnLua(objectJson: string, x: number): string {
  return [
    `local o = spawnObjectJSON({ json = ${luaLongString(objectJson)}, position = { ${x}, 30, 0 } })`,
    'return o and o.getGUID() or nil'
  ].join('\n')
}

/**
 * Lua che, quando tutti gli oggetti sono pronti (immagini caricate), li dispone in righe centrate
 * larghe al massimo il 60% del tavolo, con lo spazio preso dalla misura vera di ciascuno, e li
 * sblocca se non erano bloccati nell'esportazione
 */
export function layoutLua(objects: { guid: string; locked: boolean }[]): string {
  const list = objects
    .map((o) => `  { g = ${luaQuoted(o.guid)}, lock = ${o.locked ? 'true' : 'false'} },`)
    .join('\n')
  return `local list = {
${list}
}
local function ready()
  for _, e in ipairs(list) do
    local o = getObjectFromGUID(e.g)
    if o == nil or o.spawning or o.loading_custom then return false end
  end
  return true
end
local function layout()
  local maxw, top = 30, 1
  local t = Tables and Tables.getTableObject and Tables.getTableObject()
  if t then
    local b = t.getBounds()
    maxw = b.size.x * 0.6
    top = b.center.y + b.size.y / 2
  end
  local rows, row = {}, { items = {}, w = 0, d = 0 }
  for _, e in ipairs(list) do
    local o = getObjectFromGUID(e.g)
    if o then
      local s = o.getBounds().size
      local it = { o = o, w = s.x + 1, d = s.z + 1, h = s.y, lock = e.lock }
      if row.w > 0 and row.w + it.w > maxw then
        table.insert(rows, row)
        row = { items = {}, w = 0, d = 0 }
      end
      table.insert(row.items, it)
      row.w = row.w + it.w
      if it.d > row.d then row.d = it.d end
    end
  end
  if #row.items > 0 then table.insert(rows, row) end
  local total = 0
  for _, r in ipairs(rows) do total = total + r.d end
  local z = total / 2
  for _, r in ipairs(rows) do
    local x = -r.w / 2
    for _, it in ipairs(r.items) do
      it.o.setPosition({ x + it.w / 2, top + it.h / 2 + 0.5, z - r.d / 2 })
      it.o.setLock(it.lock)
      x = x + it.w
    end
    z = z - r.d
  end
end
Wait.condition(layout, ready, 30, layout)
return #list`
}

/**
 * Lua che restituisce, in JSON, i dati degli oggetti del tavolo con dentro un pezzo esportato da
 * Stella (Memo con "stella", anche nelle carte di un mazzo o nei pezzi di un sacchetto)
 */
export function readLua(): string {
  return `local function stella(v)
  if type(v) ~= 'table' then return false end
  if type(v.Memo) == 'string' and string.find(v.Memo, '"stella"', 1, true) then return true end
  if type(v.ContainedObjects) == 'table' then
    for _, c in ipairs(v.ContainedObjects) do
      if stella(c) then return true end
    end
  end
  return false
end
local list = {}
for _, o in ipairs(getAllObjects()) do
  local data = o.getData()
  if stella(data) then table.insert(list, data) end
end
return JSON.encode(list)`
}

/**
 * Lua che ricrea gli oggetti cambiati dove sono (una carta in mano torna nella stessa mano), mette
 * i pezzi usciti da un mazzo dove dice il loro Transform e i pezzi nuovi in colonna accanto al
 * tavolo, a destra. Restituisce quanti oggetti ha creato.
 */
export function applyLua(
  replace: { guid: string; data: unknown }[],
  popped: unknown[],
  added: unknown[]
): string {
  const json = JSON.stringify({ replace, popped, added })
  return `local plan = JSON.decode(${luaLongString(json)})
local hand = {}
for _, color in ipairs(Player.getAvailableColors and Player.getAvailableColors() or {}) do
  local p = Player[color]
  if p and p.getHandObjects then
    for _, h in ipairs(p.getHandObjects() or {}) do hand[h.getGUID()] = color end
  end
end
local n = 0
for _, r in ipairs(plan.replace or {}) do
  local o = getObjectFromGUID(r.guid)
  if o then
    local color = hand[r.guid]
    o.destruct()
    local made = spawnObjectData({ data = r.data })
    if made and color then
      local t = Player[color].getHandTransform()
      if t then made.setPosition(t.position) end
    end
    n = n + 1
  end
end
for _, d in ipairs(plan.popped or {}) do
  if spawnObjectData({ data = d }) then n = n + 1 end
end
local x, top = 25, 2
local t = Tables and Tables.getTableObject and Tables.getTableObject()
if t then
  local b = t.getBounds()
  x = b.center.x + b.size.x / 2 + 4
  top = b.center.y + b.size.y / 2 + 2
end
local z = 0
for i, d in ipairs(plan.added or {}) do
  local o = spawnObjectData({ data = d, position = { x, top, z } })
  if o then n = n + 1 end
  z = z - 4
end
return n`
}

/** Numero restituito da lua.run, nella forma diretta o dentro value/result */
export function luaNumber(r: unknown): number {
  if (typeof r === 'number') return r
  if (r && typeof r === 'object') {
    const o = r as Record<string, unknown>
    for (const k of ['value', 'result', 'returnValue']) if (k in o) return luaNumber(o[k])
    if (Array.isArray(o.values)) return luaNumber(o.values[0])
  }
  return 0
}

/** Testo restituito da lua.run, nella forma diretta o dentro value/result */
export function luaString(r: unknown): string {
  if (typeof r === 'string') return r
  if (r && typeof r === 'object') {
    const o = r as Record<string, unknown>
    for (const k of ['value', 'result', 'returnValue']) if (k in o) return luaString(o[k])
    if (Array.isArray(o.values)) return luaString(o.values[0])
  }
  return ''
}

/** Posizioni in fila, centrate, per n oggetti (in attesa, in aria) */
export function rowPositions(n: number): { x: number; z: number }[] {
  return Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * SPACING, z: 0 }))
}

/** Mette sul tavolo gli oggetti dei file salvati (uno per set); restituisce quanti */
export async function addToTable(client: TtsClient, jsonFiles: string[]): Promise<number> {
  const objects: Record<string, unknown>[] = []
  for (const file of jsonFiles) {
    const saved = JSON.parse(await readFile(file, 'utf8')) as {
      ObjectStates?: Record<string, unknown>[]
    }
    objects.push(...(saved.ObjectStates ?? []))
  }
  const at = rowPositions(objects.length)
  const spawned: { guid: string; locked: boolean }[] = []
  for (const [i, o] of objects.entries()) {
    // bloccato mentre aspetta in aria; layoutLua rimette il blocco dell'esportazione
    const json = JSON.stringify({ ...o, Locked: true })
    const r = await client.run(
      'lua.run',
      { [LUA_SOURCE_ARG]: spawnLua(json, at[i].x) },
      LUA_TIMEOUT
    )
    const guid = luaString(r)
    if (guid) spawned.push({ guid, locked: o.Locked === true })
  }
  if (spawned.length)
    await client.run('lua.run', { [LUA_SOURCE_ARG]: layoutLua(spawned) }, LUA_TIMEOUT)
  return spawned.length
}

/**
 * Aggiorna gli oggetti di Stella sul tavolo con i file appena esportati (che hanno già gli
 * indirizzi di Steam Cloud)
 */
export async function updateTable(
  client: TtsClient,
  jsonFiles: string[],
  how: { newDeckName: string; sets: string[]; partial: boolean },
  /** Dove scrivere cosa c'era sul tavolo e cosa si è cambiato (fuori da Saved Objects) */
  logFile?: string
): Promise<TableUpdateResult> {
  const objects: TtsData[] = []
  for (const file of jsonFiles) {
    const saved = JSON.parse(await readFile(file, 'utf8')) as { ObjectStates?: TtsData[] }
    objects.push(...(saved.ObjectStates ?? []))
  }
  const read = luaString(await client.run('lua.run', { [LUA_SOURCE_ARG]: readLua() }, LUA_TIMEOUT))
  const table = read ? (JSON.parse(read) as TtsData[] | Record<string, TtsData>) : []
  // un elenco vuoto, in JSON di Lua, può tornare come oggetto
  const list = Array.isArray(table) ? table : Object.values(table)
  const plan = planUpdate(list, freshPieces(objects), how)
  // quello che il tavolo aveva e quello che si cambia, per capire un aggiornamento che non torna
  if (logFile)
    await writeFile(logFile, JSON.stringify({ table: list, plan }, null, 1)).catch(() => undefined)
  if (plan.replace.length || plan.popped.length || plan.added.length)
    await client.run(
      'lua.run',
      { [LUA_SOURCE_ARG]: applyLua(plan.replace, plan.popped, plan.added) },
      LUA_TIMEOUT
    )
  return {
    updated: plan.updated,
    recreated: plan.recreated,
    added: plan.addedCount,
    missing: plan.missing
  }
}

/**
 * I file da mettere sul tavolo: di ogni oggetto una copia sola, quella dell'ultima cartella
 * scritta (Saved Objects quando l'esportazione va in entrambe)
 */
export function tableFiles(jsonFiles: string[]): string[] {
  const byName = new Map<string, string>()
  for (const f of jsonFiles) byName.set(f.split(/[\\/]/).pop() as string, f)
  return [...byName.values()]
}
