const GAME_SLUG = 'lanza-orbes-para';
const SDK = window.LegionSDK?.SDK ?? window.LegionSDK ?? window.Legion?.SDK ?? null;
const emotes = new Map();
const settings = {
  masterVolume: 0.8,
  musicVolume: 0.8,
  graphicsQuality: 'High',
  cameraSensitivity: 1
};

let runtime = null;
let emoteLoadVersion = 0;

async function loadEmoteCatalogue() {
  const loadVersion = ++emoteLoadVersion;
  const { apiUrl } = SDK.environment();
  const response = await fetch(`${apiUrl}/v1/avatar/emotes`);
  if (!response.ok) throw new Error(`Emote catalogue returned HTTP ${response.status}`);
  const result = await response.json();
  const entries = Array.isArray(result) ? result : result.emotes;
  if (!Array.isArray(entries)) throw new Error('Emote catalogue response was not a list');
  if (loadVersion !== emoteLoadVersion) return;

  emotes.clear();
  for (const emote of entries) {
    if (emote?.id && emote.clip?.tracks) emotes.set(emote.id, emote.clip);
  }
}

if (SDK) {
  SDK.init({ gameSlug: GAME_SLUG });
  SDK.game.registerFeature('emotes');
  SDK.leaderboard.define([
    {
      id: 'highest_rarity',
      label: 'Mayor rareza descubierta (1 en X)',
      order: 'desc',
      mode: 'best',
      format: 'compact',
      reset: 'none'
    },
    {
      id: 'accumulated_coins',
      label: 'Monedas acumuladas',
      order: 'desc',
      mode: 'sum',
      format: 'compact',
      reset: 'none'
    }
  ]);
  SDK.ads.declareScreens({
    gameplay: {},
    panel: {}
  });
  SDK.ads.onBreakStart(() => {
    runtime?.setAdPaused(true);
  });
  SDK.ads.onBreakEnd(() => {
    runtime?.setAdPaused(false);
  });
}

function listenToSetting(key, apply) {
  SDK?.settings.listen(key, value => {
    apply(value);
    runtime?.applySettings();
  });
}

if (SDK) {
  listenToSetting('master_volume', value => {
    const volume = Number.parseInt(value, 10);
    if (Number.isFinite(volume)) settings.masterVolume = Math.max(0, Math.min(100, volume)) / 100;
  });
  listenToSetting('music_volume', value => {
    const volume = Number.parseInt(value, 10);
    if (Number.isFinite(volume)) settings.musicVolume = Math.max(0, Math.min(100, volume)) / 100;
  });
  listenToSetting('graphics_quality', value => {
    if (['Low', 'Medium', 'High', 'Ultra'].includes(value)) settings.graphicsQuality = value;
  });
  listenToSetting('camera_sensitivity', value => {
    const sensitivity = Number.parseFloat(value);
    if (Number.isFinite(sensitivity)) settings.cameraSensitivity = Math.max(0.1, Math.min(5, sensitivity));
  });

  loadEmoteCatalogue().catch(error => {
    console.warn('[Boxity] Could not load the emote catalogue:', error);
  });
}

export function attachBoxityRuntime({
  onIdentityChanged,
  onAvatarChanged,
  onRespawnRequest,
  onEmote,
  onReservedAreas,
  setAdPaused,
  applySettings
}) {
  runtime = { setAdPaused, applySettings };
  if (!SDK) {
    console.error('[Boxity] The official SDK did not load.');
    return;
  }

  SDK.auth.onUserChanged(user => {
    const identity = user ?? SDK.auth.getGuest();
    if (identity) onIdentityChanged(identity);
    onAvatarChanged();
  });
  SDK.avatar.onAvatarChanged(onAvatarChanged);
  SDK.player.onEvent((event, data) => {
    if (event === 'respawn_request') onRespawnRequest();
    if (event === 'play_emote') {
      const clip = emotes.get(data);
      if (clip) onEmote(clip);
    }
  });
  SDK.ui.onReservedAreasChange(onReservedAreas);
  SDK.onEnvironmentChanged(() => {
    onAvatarChanged();
    loadEmoteCatalogue().catch(error => {
      console.warn('[Boxity] Could not reload the emote catalogue for this environment:', error);
    });
  });
}

export function applyInitialSettings() {
  SDK?.settings.triggerAll();
}

export function getBoxityEnvironment() {
  return SDK?.environment() ?? null;
}

export function openBoxityMenu() {
  SDK?.portal.showMenu();
}

export function showBoxityScreen(screen) {
  SDK?.ads.screen(screen);
}

export function startBoxityGameplay() {
  SDK?.game.gameplayStart();
}

export function endBoxityGameplay() {
  SDK?.game.gameplayEnd();
}

export function submitBoxityScore(board, score) {
  if (!SDK || !Number.isFinite(score) || score < 0) return;
  SDK.leaderboard.submit(board, score).catch(error => {
    console.warn(`[Boxity] Could not submit ${board} leaderboard score:`, error);
  });
}

export function getBoxitySDK() {
  return SDK;
}

export function getBoxitySettings() {
  return { ...settings };
}

// ============================================================
// ZONA VIP — API de compras/gemas (con respaldo local seguro)
// ============================================================
export const VIP_GEM_COST = 200;
const VIP_UNLOCK_KEY = 'lanza-orbes-vip-unlocked-v1';
const LOCAL_GEMS_KEY = 'lanza-orbes-local-gems-v1';

export function getVipGemCost() {
  return VIP_GEM_COST;
}

export function isVipUnlockedLocal() {
  try {
    return localStorage.getItem(VIP_UNLOCK_KEY) === '1';
  } catch {
    return false;
  }
}

export function setVipUnlockedLocal(unlocked) {
  try {
    localStorage.setItem(VIP_UNLOCK_KEY, unlocked ? '1' : '0');
  } catch (error) {
    console.warn('[Boxity] Could not persist the VIP unlock flag locally:', error);
  }
}

function readLocalGems() {
  try {
    const value = Number(localStorage.getItem(LOCAL_GEMS_KEY));
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

function writeLocalGems(value) {
  try {
    localStorage.setItem(LOCAL_GEMS_KEY, String(Math.max(0, Math.floor(value))));
  } catch (error) {
    console.warn('[Boxity] Could not persist the local gem balance:', error);
  }
}

export async function getVipGemBalance() {
  try {
    const commerce = SDK?.commerce ?? SDK?.gems ?? SDK?.wallet ?? SDK?.store;
    if (commerce?.getBalance) {
      const balance = await commerce.getBalance();
      const gems = Number(balance?.gems ?? balance?.balance ?? balance);
      if (Number.isFinite(gems)) return gems;
    }
    if (commerce?.getGems) {
      const gems = Number(await commerce.getGems());
      if (Number.isFinite(gems)) return gems;
    }
  } catch (error) {
    console.warn('[Boxity] Could not read the gem balance from the SDK:', error);
  }
  return readLocalGems();
}

export async function purchaseVipZone() {
  if (isVipUnlockedLocal()) return { ok: true, already: true };
  try {
    const commerce = SDK?.commerce ?? SDK?.gems ?? SDK?.wallet ?? SDK?.store;
    if (commerce?.purchase) {
      const result = await commerce.purchase({ sku: 'vip_zone', gems: VIP_GEM_COST, amount: VIP_GEM_COST });
      const success = result?.success ?? result?.ok ?? result?.status === 'ok' ?? true;
      if (success) {
        setVipUnlockedLocal(true);
        return { ok: true };
      }
      return { ok: false, reason: 'purchase_declined' };
    }
  } catch (error) {
    console.warn('[Boxity] The SDK VIP purchase failed; falling back to local gems:', error);
  }

  const balance = await getVipGemBalance();
  if (balance >= VIP_GEM_COST) {
    writeLocalGems(balance - VIP_GEM_COST);
    setVipUnlockedLocal(true);
    return { ok: true };
  }
  return { ok: false, reason: 'insufficient_gems', balance };
}

export function grantVipFree() {
  setVipUnlockedLocal(true);
}
