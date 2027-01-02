/**
 * Public product facts: which release each store serves and which missions
 * the site may name. Checked 2027-01-01 against the stores and the app repo.
 *
 * The App Store serves 2.40 (itunes.apple.com/lookup?id=6801198703, released
 * 2026-12-31) and Google Play serves 2.24 (versionCode 25, updated 2026-12-30).
 * Android 2.24 has every mission the site names (GameRegistry.kt,
 * DeviceValidation.SQUATS_RELEASED), up to four in a sequence
 * (MissionSequence.MAXIMUM), group alarms (GroupAlarmFeature.SHOWS_PANEL_ROW; since 2.20),
 * the 30-second repeat (WakeContract.RE_RING_SECONDS) and the Loud sound
 * category (ToneCategory.LOUD). So nothing on the site is marked iPhone-only any
 * more except what really differs: AlarmKit, weather, and the app's languages
 * (SITE.appLanguages and SITE.iosAppLanguages in src/config/site.ts).
 *
 * The version numbers appear in copy only through this record: ReleaseNotice
 * fills {iosVersion} and {androidVersion}, and /press and /compare read it. A
 * new release is this one edit plus `npm run features:build`.
 *
 * The warm-up games have no entry point in the app since iOS 2.23, so they are
 * not offered. Retired serial_sevens resolves to math_sprint.
 */
export const RELEASE = {
  /** The newest public release, the one the copy describes. */
  version: '2.40',
  status: 'live',
  publicIOS: '2.40',
  /** Play production. */
  publicAndroid: '2.24',
  checked: '2027-01-01',
} as const;
const definitions = [
  ['math_sprint', 'mind', 'math-alarm-clock', '2.14'],
  ['memory_match', 'mind', 'puzzle-alarm-clock', '2.14'],
  ['sequence_recall', 'mind', 'puzzle-alarm-clock', '2.14'],
  ['colour_clash', 'mind', 'puzzle-alarm-clock', '2.14'],
  ['type_quote', 'mind', 'puzzle-alarm-clock', '2.14'],
  ['photo_proof', 'camera', 'photo-alarm-clock', '2.14'],
  ['object_scan', 'camera', 'object-scan-alarm', '2.14'],
  ['fetch', 'camera', 'photo-alarm-clock', '2.14'],
  ['face_check', 'camera', 'photo-alarm-clock', '2.14'],
  ['fruit_slash', 'camera', 'photo-alarm-clock', '2.14'],
  ['walk_steps', 'movement', 'walking-alarm-clock', '2.14'],
  ['first_light', 'movement', 'walking-alarm-clock', '2.14'],
  ['squats', 'movement', 'walking-alarm-clock', '2.21'],
  ['push_ups', 'movement', 'walking-alarm-clock', '2.18'],
  ['name_five', 'voice', 'puzzle-alarm-clock', '2.14'],
  ['surprise', 'random', 'puzzle-alarm-clock', '2.14'],
] as const;
/** `since` is the first public iPhone release that offered the mission to every subscriber. */
export const MISSIONS = definitions.map(([id, group, feature, since]) => ({ id, group, feature, public: true, since, platform: 'ios' } as const));
export const HIDDEN_MISSIONS = [
  { id: 'serial_sevens', public: false, reason: 'retired; migrated to math_sprint' },
] as const;
/** Listed in the app's catalog but not reachable: the Sharpness warm-up has no entry point since iOS 2.23. */
export const WARMUP_ONLY = ['word_dash', 'reaction_tap'] as const;
const compare = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });
export const publicMissions = () => MISSIONS.filter(m => m.public && compare(m.since, RELEASE.version) <= 0);
export const FEATURE_SLUGS = ['loud-alarm-clock','object-scan-alarm','math-alarm-clock','puzzle-alarm-clock','photo-alarm-clock','walking-alarm-clock','calendar-alarm-clock','shift-work-alarm-clock','sharpness-score'] as const;
