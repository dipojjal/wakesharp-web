/**
 * What is true of one city only, for the pages under /tools/sehri-time: the
 * towns compared with it and, where there is something to know, a note. Read by
 * the build, never sent to the browser as data.
 */
import type { Sheet } from '../lib/tools/suhoor';

export const SOURCES = {
  eastLondonTimes: 'https://www.eastlondonmosque.org.uk/prayer-times',
  eastLondonExplained: 'https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained',
  diyanet: 'https://namazvakitleri.diyanet.gov.tr/tr-TR/9541/istanbul-icin-namaz-vakti',
  jakim: 'https://www.e-solat.gov.my/',
  praytimes: 'https://praytimes.org/calculation',
  aladhan: 'https://aladhan.com/calculation-methods',
  geonames: 'https://www.geonames.org/',
  iana: 'https://data.iana.org/time-zones/tzdb/NEWS',
  quran: 'https://quran.com/al-baqarah/187',
  islamicfinder: 'https://www.islamicfinder.org/ramadan-calendar/',
};

/** East London Mosque's printed 2027 times for fast 1 (8 February) and fast 29 (8 March): suhoor and iftar of each. */
export const EAST_LONDON_SHEET: Sheet = [5 * 60 + 47, 17 * 60 + 5, 4 * 60 + 50, 17 * 60 + 55];

export interface CityNote {
  h2: string;
  html: string;
  /** Printed times the note offers to load. */
  sheet?: { label: string; times: Sheet };
}
const alberta: CityNote = {
  h2: 'Older timetables are an hour early',
  html: `<p>Alberta has stayed on UTC-6 since 18 June 2026 and no longer puts its clocks back in November. A timetable made with the old winter clock shows every time an hour too early, iftar included. The times here use the <a href="${SOURCES.iana}">current time zone data</a>.</p>`,
};
export const CITY_NOTES: Partial<Record<string, CityNote>> = {
  calgary: alberta,
  edmonton: alberta,
  vancouver: {
    h2: 'Older timetables are an hour early',
    html: `<p>British Columbia has stayed on UTC-7 since 9 March 2026 and no longer puts its clocks back in November. A timetable made with the old winter clock shows every time an hour too early, iftar included. The times here use the <a href="${SOURCES.iana}">current time zone data</a>.</p>`,
  },
  casablanca: {
    h2: 'Morocco’s clocks changed in September',
    html: `<p>Morocco has been on UTC+0 all year since 20 September 2026. A table that still adds the hour shows suhoor ending an hour too late. The times here use the <a href="${SOURCES.iana}">current time zone data</a>.</p>`,
  },
  london: {
    h2: 'Following East London Mosque',
    html: `<p>Its sheet ends suhoor at 5:47 am on 8 February and 4:50 am on 8 March, later than the 18-degree time here. The mosque does not use a fixed angle: its Fajr is <a href="${SOURCES.eastLondonExplained}">based on dawn as observed in the UK</a>, and its Maghrib includes 3 minutes after sunset. It says these times hold everywhere inside the M25, and that you should follow your local mosque if that one prints others.</p><p>Its <a href="${SOURCES.eastLondonTimes}">2027 timetable</a> has 29 fasts with Eid on 9 March. The mosque waits for the moon sighting before it confirms either date.</p>`,
    sheet: { label: 'Use East London Mosque’s times', times: EAST_LONDON_SHEET },
  },
  istanbul: {
    h2: 'Diyanet’s imsak is the end of suhoor',
    html: `<p><a href="${SOURCES.diyanet}">Diyanet’s table for Istanbul</a> prints imsak at 06:35 and iftar at 18:36 on 8 February. That imsak is the 18-degree time itself, so take no further 10 minutes off it. Its month ends after 29 fasts, with Eid on 9 March.</p>`,
  },
  'kuala-lumpur': {
    h2: 'Imsak and Subuh in JAKIM’s table',
    html: `<p><a href="${SOURCES.jakim}">JAKIM</a> prints both: on 8 February imsak is 6:07 am and Subuh 6:17 am, always 10 minutes apart. Its 2027 table has 30 fasts, with 1 Shawwal on 10 March.</p>`,
  },
};

/** Keys of suhoor-places.json rows (see placeKey). */
export const NEARBY: Record<string, string[]> = {
  'new-york': ['us-nj-newark', 'us-nj-paterson', 'us-ny-yonkers', 'us-nj-edison', 'us-ct-stamford', 'us-ct-new-haven'],
  chicago: ['us-il-evanston', 'us-il-naperville', 'us-il-joliet', 'us-il-waukegan', 'us-in-gary', 'us-wi-kenosha'],
  houston: ['us-tx-sugar-land', 'us-tx-pearland', 'us-tx-the-woodlands', 'us-tx-baytown', 'us-tx-galveston', 'us-tx-cypress'],
  dallas: ['us-tx-fort-worth', 'us-tx-irving', 'us-tx-arlington', 'us-tx-plano', 'us-tx-richardson', 'us-tx-denton'],
  detroit: ['us-mi-dearborn', 'us-mi-canton', 'us-mi-ann-arbor', 'us-mi-troy', 'us-mi-sterling-heights', 'us-mi-flint'],
  philadelphia: ['us-nj-cherry-hill', 'us-de-wilmington', 'us-nj-trenton', 'us-pa-allentown', 'us-pa-reading', 'us-pa-lancaster'],
  atlanta: ['us-ga-marietta', 'us-ga-alpharetta', 'us-ga-lawrenceville', 'us-ga-newnan', 'us-ga-athens', 'us-ga-gainesville'],
  boston: ['us-ma-quincy', 'us-ma-lowell', 'us-ma-worcester', 'us-ri-providence', 'us-nh-manchester', 'us-ma-framingham'],
  orlando: ['us-fl-kissimmee', 'us-fl-sanford', 'us-fl-lakeland', 'us-fl-daytona-beach', 'us-fl-melbourne', 'us-fl-ocala'],
  'los-angeles': ['us-ca-long-beach', 'us-ca-anaheim', 'us-ca-irvine', 'us-ca-riverside', 'us-ca-san-bernardino', 'us-ca-oxnard'],
  seattle: ['us-wa-redmond', 'us-wa-kent', 'us-wa-tacoma', 'us-wa-everett', 'us-wa-olympia', 'us-wa-bremerton'],
  'washington-dc': ['us-md-baltimore', 'us-va-alexandria', 'us-va-reston', 'us-md-silver-spring', 'us-md-frederick', 'us-va-leesburg'],
  toronto: ['ca-on-mississauga', 'ca-on-brampton', 'ca-on-markham', 'ca-on-hamilton', 'ca-on-oshawa', 'ca-on-kitchener'],
  montreal: ['ca-qc-laval', 'ca-qc-brossard', 'ca-qc-saint-jerome', 'ca-qc-saint-jean-sur-richelieu', 'ca-qc-granby', 'ca-qc-drummondville'],
  ottawa: ['ca-on-kanata', 'ca-on-orleans', 'ca-on-cornwall', 'ca-on-brockville'],
  calgary: ['ca-ab-airdrie', 'ca-ab-cochrane', 'ca-ab-okotoks', 'ca-ab-chestermere'],
  edmonton: ['ca-ab-st-albert', 'ca-ab-sherwood-park', 'ca-ab-leduc', 'ca-ab-spruce-grove', 'ca-ab-camrose'],
  vancouver: ['ca-bc-surrey', 'ca-bc-burnaby', 'ca-bc-abbotsford', 'ca-bc-chilliwack', 'ca-bc-nanaimo', 'ca-bc-victoria'],
  london: ['gb-luton', 'gb-slough', 'gb-croydon', 'gb-reading', 'gb-southend-on-sea', 'gb-cambridge'],
  birmingham: ['gb-leicester', 'gb-coventry', 'gb-wolverhampton', 'gb-nottingham', 'gb-derby', 'gb-stoke-on-trent'],
  manchester: ['gb-bradford', 'gb-leeds', 'gb-liverpool', 'gb-bolton', 'gb-sheffield', 'gb-preston'],
  glasgow: ['gb-edinburgh', 'gb-paisley', 'gb-stirling', 'gb-kilmarnock', 'gb-dundee', 'gb-ayr'],
  dublin: ['ie-swords', 'ie-bray', 'ie-drogheda', 'ie-navan', 'ie-dundalk', 'ie-carlow'],
  paris: ['fr-versailles', 'fr-creteil', 'fr-argenteuil', 'fr-evry', 'fr-meaux', 'fr-orleans'],
  berlin: ['de-potsdam', 'de-oranienburg', 'de-eberswalde', 'de-brandenburg-an-der-havel', 'de-frankfurt-oder', 'de-cottbus'],
  istanbul: ['tr-gebze', 'tr-izmit', 'tr-yalova', 'tr-bursa', 'tr-silivri', 'tr-corlu'],
  cairo: ['eg-6th-of-october-city', 'eg-helwan', 'eg-banha', 'eg-zagazig', 'eg-faiyum', 'eg-tanta'],
  casablanca: ['ma-mohammedia', 'ma-berrechid', 'ma-settat', 'ma-rabat', 'ma-el-jadida', 'ma-khouribga'],
  lagos: ['ng-ikorodu', 'ng-ota', 'ng-shagamu', 'ng-abeokuta', 'ng-ijebu-ode', 'ng-badagry'],
  nairobi: ['ke-thika', 'ke-kitengela', 'ke-ngong', 'ke-machakos', 'ke-naivasha', 'ke-embu'],
  johannesburg: ['za-pretoria', 'za-soweto', 'za-benoni', 'za-krugersdorp', 'za-vereeniging', 'za-rustenburg'],
  durban: ['za-pinetown', 'za-tongaat', 'za-kwadukuza', 'za-pietermaritzburg', 'za-scottburgh'],
  karachi: ['pk-hub', 'pk-gharo', 'pk-thatta', 'pk-gadani'],
  lahore: ['pk-gujranwala', 'pk-sheikhupura', 'pk-kasur', 'pk-muridke', 'pk-sialkot', 'pk-nankana-sahib'],
  islamabad: ['pk-rawalpindi', 'pk-abbottabad', 'pk-muzaffarabad', 'pk-attock', 'pk-jhelum', 'pk-chakwal'],
  faisalabad: ['pk-chiniot', 'pk-jaranwala', 'pk-gojra', 'pk-jhang', 'pk-sargodha', 'pk-okara'],
  peshawar: ['pk-charsadda', 'pk-nowshera', 'pk-mardan', 'pk-kohat', 'pk-swabi', 'pk-hangu'],
  quetta: ['pk-kuchlagh', 'pk-pishin', 'pk-mastung', 'pk-mach', 'pk-chaman', 'pk-sibi'],
  delhi: ['in-ghaziabad', 'in-gurugram', 'in-faridabad', 'in-meerut', 'in-rohtak', 'in-panipat'],
  mumbai: ['in-thane', 'in-kalyan', 'in-bhiwandi', 'in-panvel', 'in-khopoli', 'in-palghar'],
  hyderabad: ['in-secunderabad', 'in-sangareddy', 'in-bhongir', 'in-vikarabad', 'in-siddipet', 'in-nalgonda'],
  bangalore: ['in-hosur', 'in-tumkur', 'in-kolar', 'in-mandya', 'in-chikkaballapur', 'in-hindupur'],
  chennai: ['in-tambaram', 'in-avadi', 'in-kanchipuram', 'in-chengalpattu', 'in-ranipet', 'in-tirupati'],
  kolkata: ['in-barasat', 'in-hugli', 'in-uluberia', 'in-haldia', 'in-bardhaman', 'in-kharagpur'],
  pune: ['in-pimpri-chinchwad', 'in-talegaon-dabhade', 'in-lonavla', 'in-saswad', 'in-satara', 'in-baramati'],
  lucknow: ['in-kanpur', 'in-unnao', 'in-sitapur', 'in-raebareli', 'in-hardoi', 'in-bahraich'],
  ahmedabad: ['in-gandhinagar', 'in-sanand', 'in-nadiad', 'in-anand', 'in-mehsana', 'in-vadodara'],
  dhaka: ['bd-narayanganj', 'bd-savar', 'bd-gazipur', 'bd-narsingdi', 'bd-comilla', 'bd-tangail'],
  chittagong: ['bd-hathazari', 'bd-patiya', 'bd-rangamati', 'bd-feni', 'bd-bandarban', 'bd-cox-s-bazar'],
  dubai: ['ae-sharjah', 'ae-ajman', 'ae-umm-al-quwain', 'ae-ras-al-khaimah', 'ae-al-ain', 'ae-fujairah'],
  'abu-dhabi': ['ae-musaffah', 'ae-khalifa-city', 'ae-bani-yas', 'ae-al-shamkhah'],
  riyadh: ['sa-diriyah', 'sa-al-kharj', 'sa-ad-dilam', 'sa-rumah'],
  makkah: ['sa-jeddah', 'sa-taif', 'sa-al-jumum', 'sa-khulays'],
  doha: ['qa-al-wakrah', 'qa-al-rayyan', 'qa-lusail', 'qa-al-khor', 'qa-umm-salal-muhammad'],
  'kuwait-city': ['kw-farwaniya', 'kw-jahra', 'kw-ahmadi', 'kw-fahaheel'],
  jakarta: ['id-bekasi', 'id-tangerang', 'id-depok', 'id-bogor', 'id-karawang', 'id-serang'],
  'kuala-lumpur': ['my-shah-alam', 'my-klang', 'my-kajang', 'my-seremban', 'my-sepang', 'my-port-dickson'],
  singapore: ['sg-jurong-west', 'sg-woodlands', 'sg-bedok', 'sg-punggol'],
  sydney: ['au-parramatta', 'au-liverpool', 'au-central-coast', 'au-wollongong'],
  melbourne: ['au-frankston', 'au-geelong', 'au-bacchus-marsh', 'au-ballarat', 'au-warragul'],
};
