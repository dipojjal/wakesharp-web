/**
 * What each mode or setting does to an alarm set in the phone's own Clock app,
 * for iPhone, Pixel (Google Clock) and Samsung Galaxy, and the one answer for
 * all the modes that are on together.
 *
 * AlarmModePicker.astro prints its first answer from here at build time and its
 * script redraws it with the same functions. The table in
 * src/content/blog/will-alarm-ring-on-silent-dnd.md gives the same outcomes, so
 * change both together.
 *
 * `source` is the maker's own page. A case without one is our answer, and its
 * text names no maker. This file imports nothing, because the browser loads it.
 */
export type Phone = 'iphone' | 'pixel' | 'samsung';
export type Outcome = 'rings' | 'depends' | 'silent';

export type ModeCase = {
  label: string;
  why: string;
  /** The setting to look at, as a menu path or a short instruction. */
  change?: string;
  source?: { label: string; url: string };
} & (
  | { outcome: 'rings' | 'silent' }
  /** `headline` is the whole answer when this is the only thing it depends on, so it names the condition. */
  | { outcome: 'depends'; headline: string }
);
interface Mode {
  id: string;
  on: Partial<Record<Phone, ModeCase>>;
}

export const PHONES: { id: Phone; name: string; plain: string }[] = [
  { id: 'iphone', name: 'iPhone', plain: 'With nothing switched on, the alarm plays at the alarm volume set in Sounds & Haptics.' },
  { id: 'pixel', name: 'Pixel', plain: 'With nothing switched on, the alarm plays at its own volume, set in the Clock app.' },
  { id: 'samsung', name: 'Samsung Galaxy', plain: 'With nothing switched on, the alarm plays at its own volume, set on each alarm.' },
];

const APPLE_ALARMS = { label: 'Apple: How to set and change alarms on your iPhone', url: 'https://support.apple.com/en-us/118444' };
const APPLE_GUIDE = { label: 'Apple: Set an alarm in Clock on iPhone', url: 'https://support.apple.com/guide/iphone/set-an-alarm-iph2909d3a74/ios' };
const GOOGLE_ALARMS = { label: 'Google: Set, cancel, or snooze alarms', url: 'https://support.google.com/clock/answer/2840926?hl=en' };
const ANDROID_DND = { label: 'Android Help: Modes & Do Not Disturb', url: 'https://support.google.com/android/answer/9069335?hl=en' };
const SAMSUNG_ALARMS = { label: 'Samsung: Set and edit alarms on your Galaxy phone', url: 'https://www.samsung.com/us/support/answer/ANS10002623/' };

const HEADPHONES_ANDROID = {
  label: 'Earbuds or headphones',
  outcome: 'depends',
  headline: 'It depends on your headphones.',
  why: 'Do not count on the phone’s speaker while headphones are connected.',
  change: 'Disconnect them before bed, or run a two-minute test alarm with them on.',
} as const;
const TOTAL_SILENCE = {
  label: 'Total silence (Android 8.1 or older)',
  outcome: 'silent',
  why: 'Android Help on this setting: “Your alarms won’t make noise.”',
  change: 'Quick Settings > Do not disturb > Alarms only, instead of Total silence',
  source: ANDROID_DND,
} as const;
const PHONE_OFF = {
  label: 'Phone off or battery flat',
  outcome: 'silent',
  why: 'A phone without power cannot ring.',
  change: 'Leave the phone on and on the charger overnight.',
} as const;

/** In the order the chips are shown. */
export const MODES: Mode[] = [
  {
    id: 'dnd',
    on: {
      iphone: { label: 'Do Not Disturb', outcome: 'rings', why: 'Apple says it doesn’t affect the sound of a Clock alarm.', source: APPLE_ALARMS },
      pixel: {
        label: 'Do Not Disturb',
        outcome: 'depends',
        headline: 'Yes, unless alarms are blocked.',
        why: 'Android allows alarms on Do Not Disturb by default. If they were blocked in the mode’s filters, the alarm stays silent.',
        change: 'Settings > Modes > Do Not Disturb > Notification filters > Alarms & other interruptions: allow alarms',
        source: ANDROID_DND,
      },
      samsung: {
        label: 'Do not disturb',
        outcome: 'depends',
        headline: 'Yes, if alarms are allowed.',
        why: 'It rings when alarms are on the list of exceptions.',
        change: 'Quick settings > touch and hold Do not disturb > Allowed during Do not disturb > Alarms and sounds: select Alarms',
        source: { label: 'Samsung: Use Do not disturb mode on your Galaxy phone', url: 'https://www.samsung.com/us/support/answer/ANS10002889/' },
      },
    },
  },
  {
    id: 'silent',
    on: {
      iphone: { label: 'Silent mode', outcome: 'rings', why: 'The Ring/Silent switch and the Action button silence the ringer, not a Clock alarm.', source: APPLE_ALARMS },
      pixel: {
        label: 'Vibrate or mute',
        outcome: 'rings',
        why: 'These change calls and notifications. The alarm has its own volume.',
        source: { label: 'Android Help: Change volume, sound, & vibrate settings', url: 'https://support.google.com/android/answer/9082609?hl=en' },
      },
      samsung: {
        label: 'Vibrate or mute',
        outcome: 'depends',
        headline: 'Yes, unless one Clock switch is on.',
        why: 'One switch in Samsung’s Clock app silences alarms while the phone is muted.',
        change: 'Clock > Alarm tab > More options > Settings: turn off “Silence alarms when system sound is off”',
        source: SAMSUNG_ALARMS,
      },
    },
  },
  {
    id: 'sleep',
    on: {
      iphone: { label: 'Sleep Focus or another Focus', outcome: 'rings', why: 'Apple’s iPhone guide says an alarm sounds with Do Not Disturb “or another Focus” turned on.', source: APPLE_GUIDE },
      pixel: {
        label: 'Bedtime or another mode',
        outcome: 'depends',
        headline: 'Yes, if that mode allows alarms.',
        why: 'Each mode has its own filters, so allowing alarms in Do Not Disturb does not cover this one.',
        change: 'Settings > Modes > the mode > Notification filters > Alarms & other interruptions: allow alarms',
        source: ANDROID_DND,
      },
      samsung: {
        label: 'Sleep mode',
        outcome: 'depends',
        headline: 'It depends on what Sleep mode turns on.',
        why: 'It can switch on Do not disturb (under Stay focused) and Power saving (under Other actions).',
        change: 'Clock > Alarm tab > Sleep mode under your Sleep mode alarm: check Stay focused and Other actions',
        source: SAMSUNG_ALARMS,
      },
    },
  },
  {
    id: 'airplane',
    on: {
      iphone: {
        label: 'Airplane Mode',
        outcome: 'rings',
        why: 'The alarm is stored on the phone and needs no signal. The mode only turns off radios.',
        source: { label: 'Apple: What Airplane Mode turns off', url: 'https://support.apple.com/en-us/108785' },
      },
      pixel: {
        label: 'Airplane mode',
        outcome: 'rings',
        why: 'The alarm is stored on the phone and needs no signal. The mode only turns off radios.',
        source: { label: 'Google: What Airplane mode turns off', url: 'https://support.google.com/pixelphone/answer/12639358?hl=en' },
      },
      samsung: { label: 'Airplane mode', outcome: 'rings', why: 'The alarm is stored on the phone and needs no signal. The mode only turns off radios.' },
    },
  },
  {
    id: 'saver',
    on: {
      iphone: {
        label: 'Low Power Mode',
        outcome: 'rings',
        why: 'It limits things like email fetch, Background App Refresh and automatic downloads. Alarms are not on Apple’s list.',
        source: { label: 'Apple: Use Low Power Mode', url: 'https://support.apple.com/en-us/101604' },
      },
      pixel: {
        label: 'Battery Saver',
        outcome: 'depends',
        headline: 'Yes, unless Battery Saver stops it.',
        why: 'Google Clock warns: “Battery Saver may have prevented your alarm from going off.”',
        change: 'Turn off Battery Saver, or Settings > Battery > Battery Saver > Extreme Battery Saver > Essential apps: add Clock',
        source: GOOGLE_ALARMS,
      },
      samsung: {
        label: 'Power saving',
        outcome: 'depends',
        headline: 'It depends on Power saving.',
        why: 'It reduces background activity.',
        change: 'Settings > Battery > Power saving: turn it off overnight, or run a two-minute test alarm with it on',
        source: { label: 'Samsung: Use Power saving mode', url: 'https://www.samsung.com/ca/support/mobile-devices/power-saving-mode-on-your-samsung-galaxy/' },
      },
    },
  },
  {
    id: 'headphones',
    on: {
      iphone: { label: 'AirPods or headphones', outcome: 'rings', why: 'The alarm plays at a set volume through both the iPhone’s speakers and the headphones.', source: APPLE_GUIDE },
      pixel: HEADPHONES_ANDROID,
      samsung: HEADPHONES_ANDROID,
    },
  },
  {
    id: 'standby',
    on: {
      iphone: {
        label: 'StandBy',
        outcome: 'rings',
        why: 'The alarm sounds, but StandBy turns off its vibration.',
        change: 'Clock > Alarms > Edit > the alarm > Sound: make sure it is not None',
        source: APPLE_ALARMS,
      },
    },
  },
  {
    id: 'schedule',
    on: {
      iphone: {
        label: 'Wake-up alarm from a sleep schedule',
        outcome: 'rings',
        why: 'It has its own volume, so it can be quieter than your other alarms.',
        change: 'Clock > Alarms > Change > Alarm Options > Alarm volume',
        source: { label: 'Apple: Change your wake up alarm in Clock', url: 'https://support.apple.com/guide/iphone/change-your-wake-up-alarm-iphf2a780f81/ios' },
      },
    },
  },
  {
    id: 'volume',
    on: {
      iphone: {
        label: 'Ringer or alarm volume low',
        outcome: 'depends',
        headline: 'Yes, but it may be too quiet.',
        why: 'The alarm plays at that volume, so it can be too quiet to wake you.',
        change: 'Settings > Sounds & Haptics > Ringtone and Alerts: raise the slider and turn off Change with Buttons. On iOS 27, turn off Match Ringtone Volume under Alarms and Timers to set the alarm on its own',
        source: APPLE_ALARMS,
      },
      pixel: {
        label: 'Alarm volume under 30%',
        outcome: 'depends',
        headline: 'Yes, but it may be too quiet.',
        why: 'Google Clock warns that below 30% the volume “may be too low”.',
        change: 'Clock > More > Settings > Alarm volume',
        source: GOOGLE_ALARMS,
      },
      samsung: {
        label: 'Alarm volume low',
        outcome: 'depends',
        headline: 'Yes, but it may be too quiet.',
        why: 'Each alarm has its own volume slider, so one can be quieter than the rest.',
        change: 'Clock > Alarm tab > the alarm > Alarm sound: drag the slider up',
        source: SAMSUNG_ALARMS,
      },
    },
  },
  {
    id: 'nosound',
    on: {
      iphone: {
        label: 'Alarm sound set to None',
        outcome: 'silent',
        why: 'The alarm only vibrates.',
        change: 'Clock > Alarms > Edit > the alarm > Sound: choose a sound',
        source: APPLE_ALARMS,
      },
      pixel: {
        label: 'Alarm sound set to silent',
        outcome: 'silent',
        why: 'With vibration off as well, Google says the alarm “won’t go off”.',
        change: 'Clock > Alarm > the alarm > the alarm sound: choose a sound',
        source: GOOGLE_ALARMS,
      },
      samsung: {
        label: 'Alarm sound set to silent',
        outcome: 'silent',
        why: 'At best the alarm vibrates.',
        change: 'Clock > Alarm tab > the alarm > Alarm sound: choose a sound',
      },
    },
  },
  {
    id: 'notifications',
    on: {
      pixel: {
        label: 'Clock notifications off',
        outcome: 'silent',
        why: 'Google Clock’s message: “To hear your alarms, turn on Clock notifications in Settings.”',
        change: 'Settings > Notifications > App notifications > Clock: turn them on',
        source: GOOGLE_ALARMS,
      },
    },
  },
  {
    id: 'otherapp',
    on: {
      iphone: {
        label: 'Alarm from another app',
        outcome: 'depends',
        headline: 'Yes, if the app has alarm permission.',
        why: 'An app with alarm permission breaks through Silent mode and Focus. One that only sends notifications does not.',
        change: 'Allow the app to set alarms when it asks. Notification permission is not enough.',
        source: { label: 'Apple: Wake up to the AlarmKit API', url: 'https://developer.apple.com/videos/play/wwdc2025/230/' },
      },
      pixel: {
        label: 'Alarm from another app',
        outcome: 'depends',
        headline: 'Yes, if the app is still running.',
        why: 'The app has to play on Android’s alarm volume, and still be running when the alarm is due.',
        change: 'Settings > Apps > the app > App battery usage > Unrestricted',
        source: { label: 'Android alarm not ringing? Blame the battery optimizer', url: '/blog/android-alarm-not-ringing-battery-optimizer' },
      },
      samsung: {
        label: 'Alarm from another app',
        outcome: 'depends',
        headline: 'Yes, unless the app is in deep sleep.',
        why: 'Samsung says an app under Deep sleeping apps “will never run in the background”.',
        change: 'Settings > Battery and device care > Battery > Background usage limits > Never sleeping apps: add the app',
        source: { label: 'Samsung: Sleeping apps on your Galaxy device', url: 'https://www.samsung.com/us/support/answer/ANS10003442/' },
      },
    },
  },
  { id: 'total', on: { pixel: TOTAL_SILENCE, samsung: TOTAL_SILENCE } },
  { id: 'off', on: { iphone: PHONE_OFF, pixel: PHONE_OFF, samsung: PHONE_OFF } },
];

export interface Verdict {
  outcome: Outcome;
  headline: string;
  /** What the answer is for: the phone and what is on. */
  about: string;
  /** One per chosen mode this phone has, worst first. */
  reasons: (ModeCase & { id: string })[];
}

const WORST_FIRST: Outcome[] = ['silent', 'depends', 'rings'];
const phoneOf = (phone: Phone) => PHONES.find((p) => p.id === phone)!;
const listed = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

export function verdict(phone: Phone, ids: readonly string[]): Verdict {
  const chosen = MODES.flatMap((mode) => {
    const found = mode.on[phone];
    return found && ids.includes(mode.id) ? [{ id: mode.id, ...found }] : [];
  });
  // StandBy takes the vibration away and None takes the sound, which leaves nothing.
  const none = chosen.find((c) => c.id === 'nosound');
  const standby = chosen.find((c) => c.id === 'standby');
  if (none && standby) {
    none.why = 'With StandBy on as well, there is neither sound nor vibration.';
    Object.assign(standby, { outcome: 'silent', why: 'StandBy turns off the vibration, all this alarm had left.', change: undefined });
  }
  const reasons = WORST_FIRST.flatMap((outcome) => chosen.filter((c) => c.outcome === outcome));
  const conditions = reasons.flatMap((r) => (r.outcome === 'depends' ? [r.headline] : []));
  const outcome = reasons[0]?.outcome ?? 'rings';
  const { name, plain } = phoneOf(phone);
  return {
    outcome,
    headline: { silent: 'No, it makes no sound.', depends: conditions.length === 1 ? conditions[0] : `It depends on ${conditions.length} settings.`, rings: 'Yes, it rings.' }[outcome],
    about: !reasons.length ? plain : reasons.length > 4 ? `${name}, with ${reasons.length} of these chosen` : `${name}: ${listed(reasons.map((r) => r.label))}`,
    reasons,
  };
}

/** The answer and every setting behind it, as text for a note or a message. Empty when there is nothing to change. */
export function settingsText(phone: Phone, ids: readonly string[]): string {
  const { headline, about, reasons } = verdict(phone, ids);
  const steps = reasons.filter((r) => r.change);
  if (!steps.length) return '';
  return [`Will the alarm ring? ${headline}`, about, '', ...steps.map((r) => `${r.label}\n${r.change}${r.source?.url.startsWith('https:') ? `\n${r.source.url}` : ''}\n`)].join('\n').trimEnd();
}

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const WORD: Record<Outcome, string> = { rings: 'Rings', depends: 'Depends', silent: 'No sound' };
const MARK: Record<Outcome, string> = {
  rings: '<path d="m7 12.5 3.4 3.4L17 9"/>',
  depends: '<path d="M9.2 9.4a2.9 2.9 0 1 1 4.3 2.6c-1 .5-1.5 1.1-1.5 2.1"/><path d="M12 17.2v.1"/>',
  silent: '<path d="m8.3 8.3 7.4 7.4m0-7.4-7.4 7.4"/>',
};
const icon = (outcome: Outcome) => `<svg class="am-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/>${MARK[outcome]}</svg>`;

export function renderVerdict(phone: Phone, ids: readonly string[]): string {
  const v = verdict(phone, ids);
  return `<div class="am-verdict am-${v.outcome}">${icon(v.outcome)}<div><p class="am-headline">${escape(v.headline)}</p><p class="am-about">${escape(v.about)}</p></div></div>`;
}

export function renderChips(phone: Phone, ids: readonly string[]): string {
  return MODES.flatMap(({ id, on }) => {
    const found = on[phone];
    return found ? [`<label class="am-chip"><input type="checkbox" name="mode" value="${id}"${ids.includes(id) ? ' checked' : ''}><span>${escape(found.label)}</span></label>`] : [];
  }).join('');
}

export function renderReasons(phone: Phone, ids: readonly string[]): string {
  return verdict(phone, ids)
    .reasons.map(
      (r) =>
        `<li class="am-reason am-${r.outcome}"><p class="am-mode">${icon(r.outcome)}<b>${escape(r.label)}</b> <span>${WORD[r.outcome]}</span></p><p>${escape(r.why)}</p>` +
        (r.change ? `<p><b>${r.outcome === 'rings' ? 'Check' : 'Change'}:</b> ${escape(r.change)}</p>` : '') +
        (r.source ? `<p><a href="${escape(r.source.url)}">${escape(r.source.label)}</a></p>` : '') +
        '</li>',
    )
    .join('');
}
