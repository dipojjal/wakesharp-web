/**
 * What /features/google-calendar-alarm stands on: its own words, the makers'
 * help pages its steps follow, and the mornings it draws.
 */
import { alarmFor, type AgendaDay, type AgendaEvent, type Alarm } from '../lib/calendar-alarm';

export const CALENDAR_PAGE = {
  path: '/features/google-calendar-alarm',
  name: 'Google Calendar alarm',
  title: 'Google Calendar Alarm for iPhone and Android',
  h1: 'Google Calendar alarm that moves with your first event',
  description: 'Wake up before your first Google Calendar event with an alarm that moves when the event moves. Setup steps for Google, Outlook and Apple calendars.',
  lede: 'Google Calendar itself only sends notifications. The WakeSharp alarm app rings a set time before the day’s first event that starts before noon, and moves when the event moves. Google and Outlook work on iPhone and Android, Apple Calendar on iPhone.',
  /** Written into the page's JSON-LD, where src/lib/sitemap.ts reads it. */
  updated: '2027-01-01',
} as const;

/** The makers' own help pages. */
export const SOURCES = {
  googleIphone: 'https://support.google.com/calendar/answer/99358?hl=en&co=GENIE.Platform%3DiOS',
  googleShared: 'https://support.google.com/calendar/answer/99358?hl=en&co=GENIE.Platform%3DDesktop',
  googleAndroid: 'https://support.google.com/calendar/answer/6261951',
  notifyAndroid: 'https://support.google.com/calendar/answer/37242?hl=en&co=GENIE.Platform%3DAndroid',
  notifyIphone: 'https://support.google.com/calendar/answer/37242?hl=en&co=GENIE.Platform%3DiOS',
  appleAccounts: 'https://support.apple.com/guide/iphone/change-calendar-settings-iphc37be2016/ios',
  appleAccess: 'https://support.apple.com/guide/iphone/control-access-to-information-in-apps-iph251e92810/ios',
  outlookIphone: 'https://support.microsoft.com/en-us/outlook/install-mobile/set-up-an-outlook-account-on-the-ios-mail-app',
  outlookAndroid: 'https://support.microsoft.com/en-au/outlook/how-do-i-sync-my-outlook-calendar-to-the-default-calendar-app-s',
  androidPermissions: 'https://support.google.com/android/answer/9431959?hl=en',
} as const;

/* ---- The demo ---- */

/** The standup stood at 9:00 and was moved to 8:00. */
export const WAS_AT = 540;
export const MOVED_TO = 480;
/** The app's own preset for "Still wake me at". */
export const STILL_WAKE_AT = 450;
const LEAD = 90;
const STANDUP_LENGTH = 30;

export interface DemoState { standup: number; lead: number; stillWake: boolean; cleared: boolean }
export const demoStart = (standup: number): DemoState => ({ standup, lead: LEAD, stillWake: false, cleared: false });

/** The demo's Thursday: what the calendar shows, and the alarm with it. */
export function demoMorning({ standup, lead, stillWake, cleared }: DemoState): { day: AgendaDay; alarm: Alarm; was?: Alarm } {
  const fallback = stillWake ? STILL_WAKE_AT : null;
  const events = (at: number): AgendaEvent[] => [
    { title: 'Birthday: Mum', start: null, calendar: 'google' },
    ...(cleared ? [] : [
      { title: 'Vendor call', start: 420, length: 30, calendar: 'google', declined: true },
      { title: 'Standup', start: at, length: STANDUP_LENGTH, calendar: 'google' },
      { title: 'Design review', start: 660, length: 60, calendar: 'google' },
    ] satisfies AgendaEvent[]),
  ];
  const now = events(standup);
  const moved = !cleared && standup !== WAS_AT;
  return {
    day: { events: now, lead, ghost: moved ? { start: WAS_AT, length: STANDUP_LENGTH } : undefined },
    alarm: alarmFor(now, lead, fallback),
    was: moved ? alarmFor(events(WAS_AT), lead, fallback) : undefined,
  };
}

/* ---- The three mornings under it ---- */

const day = (name: string, ...events: AgendaEvent[]): AgendaDay => ({ name, lead: LEAD, events });
const lecture = (title: string, start: number): AgendaEvent => ({ title, start, length: 90, calendar: 'google' });

const classes = [day('Mon', lecture('Biology', 540)), day('Tue', lecture('Statistics', 480)), day('Wed', lecture('History', 660))];
const shared = day('Thu',
  { title: 'Team call', start: 510, length: 45, calendar: 'outlook' },
  { title: 'Dentist', start: 600, length: 60, calendar: 'google' });
const free = day('Fri', { title: 'Public holiday', start: null, calendar: 'google' });

export const MORNINGS: { title: string; text: string; days: AgendaDay[]; alarms: { label: string; alarm: Alarm }[] }[] = [
  {
    title: 'Classes at a different hour each day',
    text: 'Biology at 9:00, statistics at 8:00, history at 11:00. One alarm covers all three.',
    days: classes,
    alarms: classes.map((d) => ({ label: d.name!, alarm: alarmFor(d.events, d.lead, null) })),
  },
  {
    title: 'Work in Outlook, life in Google',
    text: 'With both calendars on the phone, the earliest event sets the alarm. Here that is the team call in Outlook.',
    days: [shared],
    alarms: [{ label: 'Thu', alarm: alarmFor(shared.events, shared.lead, null) }],
  },
  {
    title: 'A day with nothing on',
    text: 'The alarm skips it and you sleep in. If you have to be up anyway, give it a time of your own.',
    days: [free],
    alarms: [
      { label: 'Skip the day', alarm: alarmFor(free.events, free.lead, null) },
      { label: 'Still wake me at', alarm: alarmFor(free.events, free.lead, STILL_WAKE_AT) },
    ],
  },
];
