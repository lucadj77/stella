// Codice Lua che Stella esegue nel Global della partita aperta in Tabletop Simulator (porta
// 39999, "Execute Lua Code"): niente ricaricamento della partita e niente da preparare sul tavolo.
// Ogni evento torna a Stella con sendExternalMessage; le tabelle annidate non passano, quindi
// viaggia tutto come testo JSON ({ json = ... }). I gestori che il tavolo aveva già restano:
// quelli di Stella li chiamano dopo i propri e alla fine li rimettono al loro posto.

const EVENTS = [
  'onObjectPickUp',
  'onObjectDrop',
  'onObjectEnterContainer',
  'onObjectLeaveContainer',
  'onObjectRandomize',
  'onObjectRotate',
  'onObjectEnterZone',
  'onChat',
  'onPlayerChangeColor'
]

/** Funzioni comuni: descrizione di un oggetto e invio a Stella */
const COMMON = `
function stellaSend(t)
  local ok, e = pcall(function() sendExternalMessage({ json = JSON.encode(t) }) end)
  if not ok then print('Stella: ' .. tostring(e)) end
end
function stellaName(c)
  if c == nil then return nil end
  local ok, n = pcall(function() return Player[c].steam_name end)
  if ok then return n end
  return nil
end
function stellaObj(o)
  if o == nil then return nil end
  local r = { guid = o.getGUID(), name = o.getName(), type = o.type }
  pcall(function()
    local d = o.getData()
    r.model = d.Name
    if d.Memo and d.Memo ~= '' then r.memo = d.Memo end
    if d.CardID then r.cardId = d.CardID end
    for _, v in pairs(d.CustomDeck or {}) do r.face = v.FaceURL; break end
    if d.CustomImage and d.CustomImage.ImageURL then r.face = d.CustomImage.ImageURL end
    if d.CustomMesh and d.CustomMesh.DiffuseURL then r.face = d.CustomMesh.DiffuseURL end
  end)
  if o.type == 'Card' then
    pcall(function() r.down = o.is_face_down end)
  end
  if o.type == 'Deck' or o.type == 'Bag' then
    pcall(function() r.count = #o.getObjects() end)
  elseif o.type == 'Dice' then
    pcall(function() r.value = o.getValue() end)
  end
  if o.type == 'Figurine' or (r.model and string.find(string.lower(r.model), 'pawn')) then
    pcall(function()
      local c = o.getColorTint()
      r.tint = { r = c.r, g = c.g, b = c.b }
    end)
  end
  return r
end
`

/** Aggiunge il registratore; se c'era già (partita non ricaricata) lo sostituisce */
export const RECORDER_LUA = `${COMMON}
STELLA_PREV = STELLA_PREV or {}
${EVENTS.map((e) => `if STELLA_PREV.${e} == nil then STELLA_PREV.${e} = ${e} or false end`).join('\n')}
local function chain(name, ...) local f = STELLA_PREV[name]; if f then return f(...) end end
function onObjectPickUp(c, o) stellaSend({ ev = 'pickup', player = c, pname = stellaName(c), obj = stellaObj(o) }); return chain('onObjectPickUp', c, o) end
function onObjectDrop(c, o) stellaSend({ ev = 'drop', player = c, pname = stellaName(c), obj = stellaObj(o) }); return chain('onObjectDrop', c, o) end
function onObjectEnterContainer(k, o) stellaSend({ ev = 'enter', into = stellaObj(k), obj = stellaObj(o) }); return chain('onObjectEnterContainer', k, o) end
function onObjectLeaveContainer(k, o) stellaSend({ ev = 'leave', from = stellaObj(k), obj = stellaObj(o) }); return chain('onObjectLeaveContainer', k, o) end
function onObjectRandomize(o, c)
  if o.type == 'Dice' then
    -- il valore si legge quando il dado si è fermato
    Wait.condition(function() stellaSend({ ev = 'roll', player = c, pname = stellaName(c), obj = stellaObj(o) }) end,
      function() return o == nil or o.resting end, 8)
  else
    stellaSend({ ev = 'randomize', player = c, pname = stellaName(c), obj = stellaObj(o) })
  end
  return chain('onObjectRandomize', o, c)
end
function onObjectRotate(o, s, f, c, os, of) if f ~= of then stellaSend({ ev = 'flip', player = c, pname = stellaName(c), obj = stellaObj(o), flip = f }) end; return chain('onObjectRotate', o, s, f, c, os, of) end
function onObjectEnterZone(z, o)
  local color = nil
  if z.type == 'Hand' then pcall(function() color = z.getValue() end) end
  stellaSend({ ev = 'enterZone', zoneType = z.type, zone = z.getGUID(), zoneColor = color, obj = stellaObj(o) })
  return chain('onObjectEnterZone', z, o)
end
function onPlayerChangeColor(c) stellaSend({ ev = 'color', player = c, pname = stellaName(c) }); return chain('onPlayerChangeColor', c) end
function onChat(m, p)
  local low = string.lower(m)
  if string.sub(low, 1, 5) == 'note:' then stellaSend({ ev = 'note', player = p.color, pname = p.steam_name, text = m, shared = false }); return false end
  if string.sub(low, 1, 6) == 'note+:' then stellaSend({ ev = 'note', player = p.color, pname = p.steam_name, text = m, shared = true }) end
  return chain('onChat', m, p)
end
for _, p in ipairs(Player.getPlayers()) do stellaSend({ ev = 'color', player = p.color, pname = p.steam_name }) end
stellaSend({ ev = 'recorder-ready' })
`

/** Toglie il registratore e rimette i gestori che il tavolo aveva */
export const RESTORE_LUA = `
${EVENTS.map((e) => `if STELLA_PREV and STELLA_PREV.${e} ~= nil then ${e} = STELLA_PREV.${e} or nil end`).join('\n')}
STELLA_PREV = nil
if stellaSend then stellaSend({ ev = 'recorder-removed' }) end
`

/** Pagine del notebook; `ev` distingue quelle d'inizio da quelle di fine registrazione */
export const notebookLua = (ev: 'notebook-start' | 'notebook'): string => `${COMMON}
local ok, t = pcall(getNotebookTabs)
if ok then stellaSend({ ev = '${ev}', tabs = t }) else stellaSend({ ev = '${ev}', tabs = {} }) end
`

/**
 * Tutte le carte e i pezzi del tavolo, anche dentro mazzi e sacchetti: solo i campi che servono a
 * riconoscerli (etichetta, immagine, CardID)
 */
export const SCAN_LUA = `${COMMON}
local list = {}
local function add(d)
  local r = {}
  if d.Memo and d.Memo ~= '' then r.memo = d.Memo end
  if d.CardID then r.cardId = d.CardID end
  for _, v in pairs(d.CustomDeck or {}) do r.face = v.FaceURL; break end
  if d.CustomImage and d.CustomImage.ImageURL then r.face = d.CustomImage.ImageURL end
  if d.CustomMesh and d.CustomMesh.DiffuseURL then r.face = d.CustomMesh.DiffuseURL end
  if r.memo or r.face then table.insert(list, r) end
  for _, c in ipairs(d.ContainedObjects or {}) do add(c) end
end
local count = 0
for _, o in ipairs(getObjects()) do
  count = count + 1
  pcall(function() add(o.getData()) end)
end
stellaSend({ ev = 'scan', objects = list, count = count })
`
