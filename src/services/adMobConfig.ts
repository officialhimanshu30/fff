export interface AdMobConfigType {
  appId: string;
  bannerAdUnit: string;
  rewardedAdUnit: string;
  appOpenAdUnit: string;
  interstitialAdUnit: string;
  appOpenDailyLimit: number;
  rewardedCoinsAmount: number;
  rewardedCooldownSeconds: number;
  interstitialMatchFrequency: number;
}

export const ADMOB_CONFIG: AdMobConfigType = {
  appId: 'ca-app-pub-3267843779836307~2206006213',
  bannerAdUnit: 'ca-app-pub-3267843779836307/1093989117',
  rewardedAdUnit: 'ca-app-pub-3267843779836307/1512791515',
  appOpenAdUnit: 'ca-app-pub-3267843779836307/1560892972',
  interstitialAdUnit: 'ca-app-pub-3267843779836307/2762294004',
  appOpenDailyLimit: 3,
  rewardedCoinsAmount: 100,
  rewardedCooldownSeconds: 60, // 60s lock after watching rewarded ad
  interstitialMatchFrequency: 3, // Show interstitial only once every 3 games
};

const APP_OPEN_STORAGE_KEY = 'snake_app_open_ad_tracker_v1';
const REWARDED_LAST_SHOWN_KEY = 'snake_rewarded_ad_last_shown_v1';

export function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getAppOpenAdCountToday(): number {
  try {
    const raw = localStorage.getItem(APP_OPEN_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const today = getTodayDateString();
    if (parsed.date === today && typeof parsed.count === 'number') {
      return parsed.count;
    }
  } catch {
    // Ignore storage errors
  }
  return 0;
}

export function canShowAppOpenAd(): boolean {
  const currentCount = getAppOpenAdCountToday();
  return currentCount < ADMOB_CONFIG.appOpenDailyLimit;
}

export function recordAppOpenAdImpression(): number {
  try {
    const today = getTodayDateString();
    const currentCount = getAppOpenAdCountToday();
    const newCount = currentCount + 1;
    localStorage.setItem(
      APP_OPEN_STORAGE_KEY,
      JSON.stringify({ date: today, count: newCount, lastShown: Date.now() })
    );
    return newCount;
  } catch {
    return 1;
  }
}

export function getRewardedAdCooldownRemaining(): number {
  try {
    const raw = localStorage.getItem(REWARDED_LAST_SHOWN_KEY);
    if (!raw) return 0;
    const lastTime = parseInt(raw, 10);
    if (isNaN(lastTime)) return 0;
    const elapsedSeconds = Math.floor((Date.now() - lastTime) / 1000);
    const remaining = ADMOB_CONFIG.rewardedCooldownSeconds - elapsedSeconds;
    return remaining > 0 ? remaining : 0;
  } catch {
    return 0;
  }
}

export function recordRewardedAdWatched(): void {
  try {
    localStorage.setItem(REWARDED_LAST_SHOWN_KEY, Date.now().toString());
  } catch {}
}
