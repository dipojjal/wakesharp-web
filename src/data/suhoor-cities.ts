/**
 * Records behind /tools/sehri-time: the calculation methods, the dates of
 * Ramadan and the cities with a page of their own. The formulas are in
 * src/lib/tools/suhoor.ts; what is particular to one city (nearby towns, notes)
 * is in suhoor-city-pages.ts, which the browser never loads.
 *
 * Coordinates, here and in suhoor-places.json (the city search): GeoNames,
 * cities15000, CC BY 4.0. The search has every place above a floor that is lower
 * where more people fast (50,000 in the US, Canada and the UK, 500,000 in most
 * countries), national capitals and the nearby towns, largest first.
 *
 * suhoor-zones.json holds the UTC offset of every time zone used, in minutes,
 * and each change from 2026-12-01 to 2029-01-01, compiled from IANA release
 * 2026f. It is not read from Intl: browsers and Node still carry older releases
 * that are an hour wrong for Alberta, British Columbia, Manitoba and Morocco.
 */
import { toDay } from '../lib/tools/calendar';

export const SUHOOR_PATH = '/tools/sehri-time';
export const SUHOOR_PAGE = {
  name: 'Sehri Time Today',
  title: 'Sehri Time Today: When Suhoor Ends in Your City',
  h1: 'Sehri time today: when suhoor ends and when to wake up',
  description: 'Sehri time today in your city: when suhoor ends, when iftar starts and when to set your alarm. Print the Ramadan 2027 timetable or add it to your calendar.',
  lede: 'Pick your city for the minute suhoor ends, and set how long you need to cook and eat to get your wake-up time.',
};

/**
 * Ramadan 1448. 8 February is day 1 in the 2027 tables of Diyanet, JAKIM and East
 * London Mosque; countries that wait for the moon may start a day later. After the
 * last fast the pages open on the next 30 days until this is moved on a year.
 */
export const RAMADAN = { year: 2027, first: toDay('2027-02-08'), later: toDay('2027-02-09') };

export type MethodId = 'isna' | 'mwl' | 'karachi' | 'makkah' | 'egypt' | 'diyanet' | 'dubai' | 'qatar' | 'kuwait' | 'morocco' | 'indonesia' | 'singapore' | 'jakim' | 'france' | 'jordan' | 'portugal' | 'tehran' | 'leva';
export interface Method {
  name: string;
  /** Degrees the sun is under the horizon when Fajr begins. */
  fajr: number;
  /** Minutes from sunset to iftar. */
  iftar: number;
  /** Degrees under the horizon at iftar, for the methods that wait for more than sunset. */
  maghrib?: number;
}
/**
 * The angles are PrayTimes' and AlAdhan's published ones, except Malaysia: AlAdhan
 * lists 20 degrees, but JAKIM's own 2027 table has Kuala Lumpur at 06:17 on
 * 8 February, which is 18.
 */
export const METHODS: Record<MethodId, Method> = {
  isna: { name: 'Islamic Society of North America', fajr: 15, iftar: 0 },
  mwl: { name: 'Muslim World League', fajr: 18, iftar: 0 },
  karachi: { name: 'University of Islamic Sciences, Karachi', fajr: 18, iftar: 0 },
  makkah: { name: 'Umm al-Qura, Makkah', fajr: 18.5, iftar: 0 },
  egypt: { name: 'Egyptian General Authority of Survey', fajr: 19.5, iftar: 0 },
  diyanet: { name: 'Diyanet, Turkey', fajr: 18, iftar: 7 },
  dubai: { name: 'Dubai', fajr: 18.2, iftar: 3 },
  qatar: { name: 'Qatar', fajr: 18, iftar: 0 },
  kuwait: { name: 'Kuwait', fajr: 18, iftar: 0 },
  morocco: { name: 'Morocco', fajr: 19, iftar: 5 },
  indonesia: { name: 'Ministry of Religious Affairs, Indonesia', fajr: 20, iftar: 0 },
  singapore: { name: 'MUIS, Singapore', fajr: 20, iftar: 0 },
  jakim: { name: 'JAKIM, Malaysia', fajr: 18, iftar: 1 },
  france: { name: 'Muslims of France', fajr: 12, iftar: 0 },
  jordan: { name: 'Ministry of Awqaf, Jordan', fajr: 18, iftar: 5 },
  portugal: { name: 'Comunidade Islamica de Lisboa', fajr: 18, iftar: 3 },
  tehran: { name: 'Institute of Geophysics, University of Tehran', fajr: 17.7, iftar: 0, maghrib: 4.5 },
  leva: { name: 'Leva Institute, Qom', fajr: 16, iftar: 0, maghrib: 4 },
};
/** Everywhere else it is 18 degrees: where no one authority decides, the earlier end is the safe side. */
export const COUNTRY_METHOD: Partial<Record<string, MethodId>> = {
  US: 'isna', CA: 'isna', SA: 'makkah', AE: 'dubai', QA: 'qatar', KW: 'kuwait', EG: 'egypt', TR: 'diyanet', MA: 'morocco',
  PK: 'karachi', IN: 'karachi', BD: 'karachi', ID: 'indonesia', SG: 'singapore', MY: 'jakim', IR: 'tehran', JO: 'jordan', PT: 'portugal',
};

export type CityGroup = 'us' | 'ca' | 'europe' | 'africa' | 'pakistan' | 'india' | 'gulf' | 'pacific';
export const CITY_GROUPS: [CityGroup, string][] = [
  ['us', 'United States'], ['ca', 'Canada'], ['europe', 'UK and Europe'], ['africa', 'Africa'],
  ['pakistan', 'Pakistan'], ['india', 'India and Bangladesh'], ['gulf', 'Gulf'], ['pacific', 'Asia Pacific'],
];
export const CITY_COUNTRIES: Record<string, string> = {
  US: 'United States', CA: 'Canada', GB: 'United Kingdom', IE: 'Ireland', FR: 'France', DE: 'Germany', TR: 'Turkey', EG: 'Egypt', MA: 'Morocco', NG: 'Nigeria', KE: 'Kenya',
  ZA: 'South Africa', PK: 'Pakistan', IN: 'India', BD: 'Bangladesh', AE: 'United Arab Emirates', SA: 'Saudi Arabia', QA: 'Qatar', KW: 'Kuwait', ID: 'Indonesia', MY: 'Malaysia', SG: 'Singapore', AU: 'Australia',
};
export interface City {
  slug: string;
  name: string;
  cc: string;
  /** State or province code, US and Canada only. */
  region: string;
  lat: number;
  lng: number;
  zone: string;
  group: CityGroup;
  /** Minutes the city's own timetable waits after sunset. */
  iftarExtra?: number;
  /** Other names people type, in lower case. */
  aliases?: string[];
}
/** The first city of a time zone is the one a visitor in that zone is shown, so order matters. */
export const SUHOOR_CITIES: City[] = [
  { slug: 'new-york', name: 'New York', cc: 'US', region: 'NY', lat: 40.714, lng: -74.006, zone: 'America/New_York', group: 'us', aliases: ['nyc', 'new york city', 'brooklyn', 'queens', 'bronx', 'manhattan'] },
  { slug: 'chicago', name: 'Chicago', cc: 'US', region: 'IL', lat: 41.85, lng: -87.65, zone: 'America/Chicago', group: 'us' },
  { slug: 'houston', name: 'Houston', cc: 'US', region: 'TX', lat: 29.763, lng: -95.363, zone: 'America/Chicago', group: 'us' },
  { slug: 'dallas', name: 'Dallas', cc: 'US', region: 'TX', lat: 32.783, lng: -96.807, zone: 'America/Chicago', group: 'us' },
  { slug: 'detroit', name: 'Detroit', cc: 'US', region: 'MI', lat: 42.331, lng: -83.046, zone: 'America/Detroit', group: 'us' },
  { slug: 'philadelphia', name: 'Philadelphia', cc: 'US', region: 'PA', lat: 39.952, lng: -75.164, zone: 'America/New_York', group: 'us' },
  { slug: 'atlanta', name: 'Atlanta', cc: 'US', region: 'GA', lat: 33.749, lng: -84.388, zone: 'America/New_York', group: 'us' },
  { slug: 'boston', name: 'Boston', cc: 'US', region: 'MA', lat: 42.358, lng: -71.06, zone: 'America/New_York', group: 'us' },
  { slug: 'orlando', name: 'Orlando', cc: 'US', region: 'FL', lat: 28.538, lng: -81.379, zone: 'America/New_York', group: 'us' },
  { slug: 'los-angeles', name: 'Los Angeles', cc: 'US', region: 'CA', lat: 34.052, lng: -118.244, zone: 'America/Los_Angeles', group: 'us', aliases: ['la'] },
  { slug: 'seattle', name: 'Seattle', cc: 'US', region: 'WA', lat: 47.606, lng: -122.332, zone: 'America/Los_Angeles', group: 'us' },
  { slug: 'washington-dc', name: 'Washington, DC', cc: 'US', region: '', lat: 38.895, lng: -77.036, zone: 'America/New_York', group: 'us', aliases: ['dc', 'washington dc'] },
  { slug: 'toronto', name: 'Toronto', cc: 'CA', region: 'ON', lat: 43.653, lng: -79.384, zone: 'America/Toronto', group: 'ca' },
  { slug: 'montreal', name: 'Montreal', cc: 'CA', region: 'QC', lat: 45.509, lng: -73.588, zone: 'America/Toronto', group: 'ca', aliases: ['montréal'] },
  { slug: 'ottawa', name: 'Ottawa', cc: 'CA', region: 'ON', lat: 45.411, lng: -75.698, zone: 'America/Toronto', group: 'ca' },
  { slug: 'calgary', name: 'Calgary', cc: 'CA', region: 'AB', lat: 51.05, lng: -114.085, zone: 'America/Edmonton', group: 'ca' },
  { slug: 'edmonton', name: 'Edmonton', cc: 'CA', region: 'AB', lat: 53.55, lng: -113.469, zone: 'America/Edmonton', group: 'ca' },
  { slug: 'vancouver', name: 'Vancouver', cc: 'CA', region: 'BC', lat: 49.25, lng: -123.119, zone: 'America/Vancouver', group: 'ca' },
  { slug: 'london', name: 'London', cc: 'GB', region: '', lat: 51.509, lng: -0.126, zone: 'Europe/London', group: 'europe', iftarExtra: 3 },
  { slug: 'birmingham', name: 'Birmingham', cc: 'GB', region: '', lat: 52.481, lng: -1.9, zone: 'Europe/London', group: 'europe' },
  { slug: 'manchester', name: 'Manchester', cc: 'GB', region: '', lat: 53.481, lng: -2.237, zone: 'Europe/London', group: 'europe' },
  { slug: 'glasgow', name: 'Glasgow', cc: 'GB', region: '', lat: 55.865, lng: -4.258, zone: 'Europe/London', group: 'europe' },
  { slug: 'dublin', name: 'Dublin', cc: 'IE', region: '', lat: 53.333, lng: -6.249, zone: 'Europe/Dublin', group: 'europe' },
  { slug: 'paris', name: 'Paris', cc: 'FR', region: '', lat: 48.853, lng: 2.349, zone: 'Europe/Paris', group: 'europe' },
  { slug: 'berlin', name: 'Berlin', cc: 'DE', region: '', lat: 52.524, lng: 13.411, zone: 'Europe/Berlin', group: 'europe' },
  { slug: 'istanbul', name: 'Istanbul', cc: 'TR', region: '', lat: 41.014, lng: 28.95, zone: 'Europe/Istanbul', group: 'europe' },
  { slug: 'cairo', name: 'Cairo', cc: 'EG', region: '', lat: 30.063, lng: 31.25, zone: 'Africa/Cairo', group: 'africa' },
  { slug: 'casablanca', name: 'Casablanca', cc: 'MA', region: '', lat: 33.588, lng: -7.611, zone: 'Africa/Casablanca', group: 'africa', aliases: ['dar el beida'] },
  { slug: 'lagos', name: 'Lagos', cc: 'NG', region: '', lat: 6.454, lng: 3.395, zone: 'Africa/Lagos', group: 'africa' },
  { slug: 'nairobi', name: 'Nairobi', cc: 'KE', region: '', lat: -1.283, lng: 36.817, zone: 'Africa/Nairobi', group: 'africa' },
  { slug: 'johannesburg', name: 'Johannesburg', cc: 'ZA', region: '', lat: -26.202, lng: 28.044, zone: 'Africa/Johannesburg', group: 'africa', aliases: ['joburg'] },
  { slug: 'durban', name: 'Durban', cc: 'ZA', region: '', lat: -29.858, lng: 31.029, zone: 'Africa/Johannesburg', group: 'africa' },
  { slug: 'karachi', name: 'Karachi', cc: 'PK', region: '', lat: 24.861, lng: 67.01, zone: 'Asia/Karachi', group: 'pakistan' },
  { slug: 'lahore', name: 'Lahore', cc: 'PK', region: '', lat: 31.558, lng: 74.351, zone: 'Asia/Karachi', group: 'pakistan' },
  { slug: 'islamabad', name: 'Islamabad', cc: 'PK', region: '', lat: 33.721, lng: 73.043, zone: 'Asia/Karachi', group: 'pakistan' },
  { slug: 'faisalabad', name: 'Faisalabad', cc: 'PK', region: '', lat: 31.416, lng: 73.09, zone: 'Asia/Karachi', group: 'pakistan' },
  { slug: 'peshawar', name: 'Peshawar', cc: 'PK', region: '', lat: 34.008, lng: 71.578, zone: 'Asia/Karachi', group: 'pakistan' },
  { slug: 'quetta', name: 'Quetta', cc: 'PK', region: '', lat: 30.184, lng: 67.001, zone: 'Asia/Karachi', group: 'pakistan' },
  { slug: 'delhi', name: 'Delhi', cc: 'IN', region: '', lat: 28.652, lng: 77.231, zone: 'Asia/Kolkata', group: 'india', aliases: ['new delhi'] },
  { slug: 'mumbai', name: 'Mumbai', cc: 'IN', region: '', lat: 19.073, lng: 72.883, zone: 'Asia/Kolkata', group: 'india', aliases: ['bombay'] },
  { slug: 'hyderabad', name: 'Hyderabad', cc: 'IN', region: '', lat: 17.384, lng: 78.456, zone: 'Asia/Kolkata', group: 'india' },
  { slug: 'bangalore', name: 'Bangalore', cc: 'IN', region: '', lat: 12.972, lng: 77.594, zone: 'Asia/Kolkata', group: 'india', aliases: ['bengaluru'] },
  { slug: 'chennai', name: 'Chennai', cc: 'IN', region: '', lat: 13.088, lng: 80.278, zone: 'Asia/Kolkata', group: 'india', aliases: ['madras'] },
  { slug: 'kolkata', name: 'Kolkata', cc: 'IN', region: '', lat: 22.563, lng: 88.363, zone: 'Asia/Kolkata', group: 'india', aliases: ['calcutta'] },
  { slug: 'pune', name: 'Pune', cc: 'IN', region: '', lat: 18.52, lng: 73.855, zone: 'Asia/Kolkata', group: 'india', aliases: ['poona'] },
  { slug: 'lucknow', name: 'Lucknow', cc: 'IN', region: '', lat: 26.839, lng: 80.923, zone: 'Asia/Kolkata', group: 'india' },
  { slug: 'ahmedabad', name: 'Ahmedabad', cc: 'IN', region: '', lat: 23.026, lng: 72.587, zone: 'Asia/Kolkata', group: 'india' },
  { slug: 'dhaka', name: 'Dhaka', cc: 'BD', region: '', lat: 23.71, lng: 90.407, zone: 'Asia/Dhaka', group: 'india', aliases: ['dacca'] },
  { slug: 'chittagong', name: 'Chittagong', cc: 'BD', region: '', lat: 22.338, lng: 91.832, zone: 'Asia/Dhaka', group: 'india', aliases: ['chattogram'] },
  { slug: 'dubai', name: 'Dubai', cc: 'AE', region: '', lat: 25.077, lng: 55.309, zone: 'Asia/Dubai', group: 'gulf' },
  { slug: 'abu-dhabi', name: 'Abu Dhabi', cc: 'AE', region: '', lat: 24.451, lng: 54.397, zone: 'Asia/Dubai', group: 'gulf' },
  { slug: 'riyadh', name: 'Riyadh', cc: 'SA', region: '', lat: 24.688, lng: 46.722, zone: 'Asia/Riyadh', group: 'gulf', aliases: ['riyad'] },
  { slug: 'makkah', name: 'Makkah', cc: 'SA', region: '', lat: 21.427, lng: 39.826, zone: 'Asia/Riyadh', group: 'gulf', aliases: ['mecca'] },
  { slug: 'doha', name: 'Doha', cc: 'QA', region: '', lat: 25.285, lng: 51.531, zone: 'Asia/Qatar', group: 'gulf' },
  { slug: 'kuwait-city', name: 'Kuwait City', cc: 'KW', region: '', lat: 29.367, lng: 47.974, zone: 'Asia/Kuwait', group: 'gulf', aliases: ['kuwait'] },
  { slug: 'jakarta', name: 'Jakarta', cc: 'ID', region: '', lat: -6.215, lng: 106.845, zone: 'Asia/Jakarta', group: 'pacific' },
  { slug: 'kuala-lumpur', name: 'Kuala Lumpur', cc: 'MY', region: '', lat: 3.141, lng: 101.687, zone: 'Asia/Kuala_Lumpur', group: 'pacific', aliases: ['kl'] },
  { slug: 'singapore', name: 'Singapore', cc: 'SG', region: '', lat: 1.29, lng: 103.85, zone: 'Asia/Singapore', group: 'pacific' },
  { slug: 'sydney', name: 'Sydney', cc: 'AU', region: '', lat: -33.868, lng: 151.207, zone: 'Australia/Sydney', group: 'pacific' },
  { slug: 'melbourne', name: 'Melbourne', cc: 'AU', region: '', lat: -37.814, lng: 144.963, zone: 'Australia/Melbourne', group: 'pacific' },
];
/** Names people type for places that have no page. */
export const PLACE_ALIASES: Record<string, string> = {
  medina: 'madinah', 'al madinah': 'madinah', saigon: 'ho chi minh city', kiev: 'kyiv', baroda: 'vadodara', gurgaon: 'gurugram', benares: 'varanasi', mangalore: 'mangaluru', mysore: 'mysuru', cologne: 'koln', penang: 'george town',
};
