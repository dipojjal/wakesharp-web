/**
 * Public holidays the shift calendars outline, 2026 to 2029.
 *
 * United States: the federal holidays by their rule, with the names OPM uses
 * (opm.gov, Federal Holidays), on the real day. OPM's own table moves a holiday
 * that falls on a weekend to the nearest weekday for office staff; people on
 * shifts work the day itself.
 *
 * United Kingdom: gov.uk/bank-holidays.json, read 2026-12-30. Where the list has
 * only a substitute day, the holiday's own date is added and the substitute is
 * marked, so a calendar outlines both and counts the holiday once.
 */
export type HolidayRegion = 'us' | 'england-wales' | 'scotland' | 'northern-ireland' | 'none';
export interface Holiday { date: string; name: string; substitute?: boolean }

export const HOLIDAY_REGIONS: { id: HolidayRegion; label: string }[] = [
  { id: 'us', label: 'United States' },
  { id: 'england-wales', label: 'England and Wales' },
  { id: 'scotland', label: 'Scotland' },
  { id: 'northern-ireland', label: 'Northern Ireland' },
  { id: 'none', label: 'None' },
];

const pad = (n: number) => String(n).padStart(2, '0');
/** The nth weekday of a month (0 = Sunday), or the last one when n is -1. */
function nth(year: number, month: number, weekday: number, n: number): string {
  if (n === -1) {
    const last = new Date(Date.UTC(year, month, 0));
    return `${year}-${pad(month)}-${pad(last.getUTCDate() - ((last.getUTCDay() - weekday + 7) % 7))}`;
  }
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return `${year}-${pad(month)}-${pad(1 + ((weekday - first + 7) % 7) + (n - 1) * 7)}`;
}

function unitedStates(year: number): Holiday[] {
  return [
    { date: `${year}-01-01`, name: 'New Year’s Day' },
    { date: nth(year, 1, 1, 3), name: 'Birthday of Martin Luther King, Jr.' },
    { date: nth(year, 2, 1, 3), name: 'Washington’s Birthday' },
    { date: nth(year, 5, 1, -1), name: 'Memorial Day' },
    { date: `${year}-06-19`, name: 'Juneteenth National Independence Day' },
    { date: `${year}-07-04`, name: 'Independence Day' },
    { date: nth(year, 9, 1, 1), name: 'Labor Day' },
    { date: nth(year, 10, 1, 2), name: 'Columbus Day' },
    { date: `${year}-11-11`, name: 'Veterans Day' },
    { date: nth(year, 11, 4, 4), name: 'Thanksgiving Day' },
    { date: `${year}-12-25`, name: 'Christmas Day' },
  ];
}

const NEW_YEAR = 'New Year’s Day';
const JAN_2 = '2nd January';
const PATRICK = 'St Patrick’s Day';
const GOOD_FRIDAY = 'Good Friday';
const EASTER = 'Easter Monday';
const MAY = 'Early May bank holiday';
const SPRING = 'Spring bank holiday';
const BOYNE = 'Battle of the Boyne (Orangemen’s Day)';
const SUMMER = 'Summer bank holiday';
const ANDREW = 'St Andrew’s Day';
const XMAS = 'Christmas Day';
const BOXING = 'Boxing Day';

/** [date, name], plus the substitute day gov.uk lists when the date is a weekend. */
type Row = [date: string, name: string, substitute?: string];
const UK: Record<'england-wales' | 'scotland' | 'northern-ireland', Row[]> = {
  'england-wales': [
    ['2026-01-01', NEW_YEAR], ['2026-04-03', GOOD_FRIDAY], ['2026-04-06', EASTER], ['2026-05-04', MAY], ['2026-05-25', SPRING], ['2026-08-31', SUMMER], ['2026-12-25', XMAS], ['2026-12-26', BOXING, '2026-12-28'],
    ['2027-01-01', NEW_YEAR], ['2027-03-26', GOOD_FRIDAY], ['2027-03-29', EASTER], ['2027-05-03', MAY], ['2027-05-31', SPRING], ['2027-08-30', SUMMER], ['2027-12-25', XMAS, '2027-12-27'], ['2027-12-26', BOXING, '2027-12-28'],
    ['2028-01-01', NEW_YEAR, '2028-01-03'], ['2028-04-14', GOOD_FRIDAY], ['2028-04-17', EASTER], ['2028-05-01', MAY], ['2028-05-29', SPRING], ['2028-08-28', SUMMER], ['2028-12-25', XMAS], ['2028-12-26', BOXING],
    ['2029-01-01', NEW_YEAR], ['2029-03-30', GOOD_FRIDAY], ['2029-04-02', EASTER], ['2029-05-07', MAY], ['2029-05-28', SPRING], ['2029-08-27', SUMMER], ['2029-12-25', XMAS], ['2029-12-26', BOXING],
  ],
  scotland: [
    ['2026-01-01', NEW_YEAR], ['2026-01-02', JAN_2], ['2026-04-03', GOOD_FRIDAY], ['2026-05-04', MAY], ['2026-05-25', SPRING], ['2026-06-15', 'World Cup bank holiday'], ['2026-08-03', SUMMER], ['2026-11-30', ANDREW], ['2026-12-25', XMAS], ['2026-12-26', BOXING, '2026-12-28'],
    ['2027-01-01', NEW_YEAR], ['2027-01-02', JAN_2, '2027-01-04'], ['2027-03-26', GOOD_FRIDAY], ['2027-05-03', MAY], ['2027-05-31', SPRING], ['2027-08-02', SUMMER], ['2027-11-30', ANDREW], ['2027-12-25', XMAS, '2027-12-27'], ['2027-12-26', BOXING, '2027-12-28'],
    ['2028-01-01', NEW_YEAR, '2028-01-03'], ['2028-01-02', JAN_2, '2028-01-04'], ['2028-04-14', GOOD_FRIDAY], ['2028-05-01', MAY], ['2028-05-29', SPRING], ['2028-08-07', SUMMER], ['2028-11-30', ANDREW], ['2028-12-25', XMAS], ['2028-12-26', BOXING],
    ['2029-01-01', NEW_YEAR], ['2029-01-02', JAN_2], ['2029-03-30', GOOD_FRIDAY], ['2029-05-07', MAY], ['2029-05-28', SPRING], ['2029-08-06', SUMMER], ['2029-11-30', ANDREW], ['2029-12-25', XMAS], ['2029-12-26', BOXING],
  ],
  'northern-ireland': [
    ['2026-01-01', NEW_YEAR], ['2026-03-17', PATRICK], ['2026-04-03', GOOD_FRIDAY], ['2026-04-06', EASTER], ['2026-05-04', MAY], ['2026-05-25', SPRING], ['2026-07-12', BOYNE, '2026-07-13'], ['2026-08-31', SUMMER], ['2026-12-25', XMAS], ['2026-12-26', BOXING, '2026-12-28'],
    ['2027-01-01', NEW_YEAR], ['2027-03-17', PATRICK], ['2027-03-26', GOOD_FRIDAY], ['2027-03-29', EASTER], ['2027-05-03', MAY], ['2027-05-31', SPRING], ['2027-07-12', BOYNE], ['2027-08-30', SUMMER], ['2027-12-25', XMAS, '2027-12-27'], ['2027-12-26', BOXING, '2027-12-28'],
    ['2028-01-01', NEW_YEAR, '2028-01-03'], ['2028-03-17', PATRICK], ['2028-04-14', GOOD_FRIDAY], ['2028-04-17', EASTER], ['2028-05-01', MAY], ['2028-05-29', SPRING], ['2028-07-12', BOYNE], ['2028-08-28', SUMMER], ['2028-12-25', XMAS], ['2028-12-26', BOXING],
    ['2029-01-01', NEW_YEAR], ['2029-03-17', PATRICK, '2029-03-19'], ['2029-03-30', GOOD_FRIDAY], ['2029-04-02', EASTER], ['2029-05-07', MAY], ['2029-05-28', SPRING], ['2029-07-12', BOYNE], ['2029-08-27', SUMMER], ['2029-12-25', XMAS], ['2029-12-26', BOXING],
  ],
};

/** The region's holidays in `year`, in date order, substitute days marked. */
export function holidaysFor(region: HolidayRegion, year: number): Holiday[] {
  if (region === 'none') return [];
  if (region === 'us') return unitedStates(year);
  return UK[region]
    .filter(([date]) => date.startsWith(`${year}-`))
    .flatMap(([date, name, substitute]): Holiday[] => [{ date, name }, ...(substitute ? [{ date: substitute, name: `${name} (substitute day)`, substitute: true }] : [])])
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}
