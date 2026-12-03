/**
 * Host half of the mascot bundle.
 *
 * The Client module owns the in-window whale. This half adds the desktop pet:
 * a separate transparent, always-on-top PowerShell window (pet.ps1) that draws
 * the same whale on the Windows desktop, plus the state and the route the
 * settings page drives.
 *
 * State: ~/.dsh/pet/<profile>.json — visible, size (50-150 %), edge snapping,
 * and the last dragged position. The window writes x/y back after a drag, so
 * the pet keeps its place between restarts.
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PET_PATH = '/plugin-api/pet';
const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'pet.ps1');
const DEFAULTS = { visible: false, size: 100, snap: true, x: null, y: null, mood: 'idle', skin: 'white', balance: '' };
const MIN_SIZE = 50;
const MAX_SIZE = 150;
/** Moods the pet window can animate. */
const MOODS = new Set(['idle', 'busy', 'done', 'worried']);
/** Skins the pet window can paint. */
const SKINS = new Set(['white', 'blue', 'black']);

function statePath() {
  const home = process.env.DSH_HOME || path.join(homedir(), '.dsh');
  const profile = process.env.DSH_PROFILE || 'default';
  return path.join(home, 'pet', `${profile}.json`);
}

function numberOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function loadState() {
  try {
    const raw = JSON.parse(readFileSync(statePath(), 'utf8'));
    const size = Number(raw && raw.size);
    return {
      visible: raw && raw.visible === true,
      size: Number.isFinite(size) ? Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(size))) : DEFAULTS.size,
      snap: !(raw && raw.snap === false),
      x: numberOrNull(raw && raw.x),
      y: numberOrNull(raw && raw.y),
      mood: raw && MOODS.has(raw.mood) ? raw.mood : DEFAULTS.mood,
      skin: raw && SKINS.has(raw.skin) ? raw.skin : DEFAULTS.skin,
      balance: raw && typeof raw.balance === 'string' ? raw.balance.slice(0, 48) : DEFAULTS.balance,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveState(state) {
  const file = statePath();
  mkdirSync(path.dirname(file), { recursive: true });
  const temporary = file + '.tmp';
  writeFileSync(temporary, JSON.stringify(state, null, 2) + '\n', 'utf8');
  renameSync(temporary, file);
}

function respond(res, status, body) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(text),
  });
  res.end(text);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 16 * 1024) throw new Error('body too large');
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export const inject = ['webServer'];

export function apply(ctx) {
  let state = loadState();
  let child;

  function stop() {
    if (!child) return;
    try {
      child.kill();
    } catch {
      // Already gone.
    }
    child = undefined;
  }

  function start() {
    stop();
    if (!state.visible || process.platform !== 'win32' || !existsSync(SCRIPT)) return;
    try {
      const proc = spawn(
        'powershell.exe',
        [
          '-NoProfile',
          '-NonInteractive',
          '-STA',
          '-ExecutionPolicy',
          'Bypass',
          '-File',
          SCRIPT,
          '-StatePath',
          statePath(),
        ],
        { stdio: 'ignore', windowsHide: true },
      );
      child = proc;
      proc.on('exit', () => {
        if (child === proc) child = undefined;
      });
      proc.on('error', () => {
        if (child === proc) child = undefined;
      });
    } catch {
      child = undefined;
    }
  }

  const handler = async (req, res) => {    state = loadState();
    if (req.method === 'GET' || req.method === 'HEAD') {
      respond(res, 200, { ok: true, running: Boolean(child), state });
      return;
    }
    if (req.method !== 'POST') {
      respond(res, 405, { ok: false, code: 'method' });
      return;
    }
    let body;
    try {
      body = await readJson(req);
    } catch {
      respond(res, 400, { ok: false, code: 'body' });
      return;
    }
    const next = { ...state };
    let restart = false;
    if (typeof body.visible === 'boolean' && body.visible !== next.visible) {
      next.visible = body.visible;
      restart = true;
    }
    if (body.size !== undefined) {
      const size = Number(body.size);
      if (!Number.isFinite(size)) {
        respond(res, 400, { ok: false, code: 'size' });
        return;
      }
      const clamped = Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(size)));
      if (clamped !== next.size) {
        next.size = clamped;
        restart = true;
      }
    }
    if (typeof body.snap === 'boolean' && body.snap !== next.snap) {
      next.snap = body.snap;
      restart = true;
    }
    if (body.reset === true) {
      next.x = null;
      next.y = null;
      restart = true;
    }
    if (typeof body.mood === 'string' && MOODS.has(body.mood)) {
      next.mood = body.mood;
    }
    if (typeof body.skin === 'string' && SKINS.has(body.skin)) {
      next.skin = body.skin;
    }
    if (typeof body.balance === 'string') {
      next.balance = body.balance.slice(0, 48);
    }
    try {
      saveState(next);
    } catch {
      respond(res, 500, { ok: false, code: 'store' });
      return;
    }
    state = next;
    if (restart) start();
    else if (!child && state.visible) start();
    respond(res, 200, { ok: true, running: Boolean(child), state });
  };

  ctx.effect(() => ctx.webServer.register({ kind: 'exact', path: PET_PATH, handler }));
  ctx.effect(() => () => stop());

  // The pet follows the session on its own: a user message starts the busy
  // rock, the end of a turn earns a hop, and the whale settles back to idle.
  let moodTimer;
  const setMood = (mood) => {
    if (!state.visible || state.mood === mood) return;
    state = { ...state, mood };
    try {
      saveState(state);
    } catch {
      // A read-only home must not break the pet.
    }
  };
  ctx.on('session/event', (session, event) => {
    if (!event || typeof event.type !== 'string' || !state.visible) return;
    if (event.type === 'user/message') {
      clearTimeout(moodTimer);
      setMood('busy');
      return;
    }
    if (event.type === 'turn/end') {
      setMood('done');
      clearTimeout(moodTimer);
      moodTimer = setTimeout(() => setMood('idle'), 4000);
    }
  });
  ctx.effect(() => () => clearTimeout(moodTimer));

  start();
}
