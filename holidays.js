// The holidays Woven knows, in San Francisco and Barcelona: which day each one is, and what the cloth says that day.
// The website has the same list.
// [month, day, what it is called, what the cloth says]. The cloth has room for 11 letters and spaces
const FIXED = [
  [1, 1, 'New Year', 'NEW YEAR'], [1, 6, 'Three Kings', 'THREE KINGS'], [2, 14, 'Valentine’s Day', 'VALENTINES'], [3, 17, 'St Patrick’s Day', 'ST PATRICKS'],
  [4, 23, 'Sant Jordi', 'SANT JORDI'], [5, 1, 'May Day', 'MAY DAY'], [6, 19, 'Juneteenth', 'JUNETEENTH'], [6, 21, 'Yoga Day', 'YOGA DAY'], [6, 24, 'Sant Joan', 'SANT JOAN'],
  [7, 4, 'Fourth of July', 'JULY FOURTH'], [9, 11, 'La Diada', 'LA DIADA'], [9, 24, 'La Mercè', 'LA MERCE'], [10, 31, 'Halloween', 'HALLOWEEN'], [11, 1, 'All Saints', 'ALL SAINTS'],
  [11, 11, 'Veterans Day', 'VETERANS'], [12, 24, 'Christmas Eve', 'XMAS EVE'], [12, 25, 'Christmas', 'CHRISTMAS'], [12, 26, 'Sant Esteve', 'SANT ESTEVE'], [12, 31, 'New Year’s Eve', 'NYE'],
];
// [month, weekday, which one, name, cloth]: Sunday is 0, and -1 is the last one of the month
const WEEKDAYS = [
  [1, 1, 3, 'Martin Luther King Day', 'MLK DAY'], [2, 1, 3, 'Presidents’ Day', 'PRESIDENTS'], [5, 0, 2, 'Mother’s Day', 'MOTHERS DAY'], [5, 1, -1, 'Memorial Day', 'MEMORIAL'],
  [6, 0, 3, 'Father’s Day', 'FATHERS DAY'], [6, 0, -1, 'Pride', 'PRIDE'], [9, 1, 1, 'Labor Day', 'LABOR DAY'], [11, 4, 4, 'Thanksgiving', 'GIVE THANKS'],
];
const EASTER = [[-2, 'Good Friday', 'GOOD FRIDAY'], [0, 'Easter', 'EASTER']]; // days from Easter Sunday
// The moon decides this one, so it is a list: [month, day] for each year. Add years before it runs out
const LUNAR = { 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28], 2037: [2, 15], 2038: [2, 4], 2039: [1, 24], 2040: [2, 12] };

const at = (year, month, day) => new Date(year, month - 1, day, 12);
function nth(year, month, weekday, which) {
  if (which < 0) { const last = at(year, month + 1, 0); return at(year, month, last.getDate() - (last.getDay() - weekday + 7) % 7); }
  return at(year, month, 1 + (weekday - at(year, month, 1).getDay() + 7) % 7 + (which - 1) * 7);
}
function easter(year) { // the sum of Meeus, Jones and Butcher
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 19 * l) / 433);
  const month = Math.floor((h + l - 7 * m + 90) / 25);
  return at(year, month, (h + l - 7 * m + 33 * month + 19) % 32);
}
export function all(year) { // every holiday of a year. On a day with two, the first one here wins
  const sunday = easter(year), moon = LUNAR[year];
  return [
    ...WEEKDAYS.map(([month, weekday, which, name, says]) => ({ day: nth(year, month, weekday, which), name, says })),
    ...EASTER.map(([days, name, says]) => ({ day: at(year, sunday.getMonth() + 1, sunday.getDate() + days), name, says })),
    ...(moon ? [{ day: at(year, ...moon), name: 'Lunar New Year', says: 'LUNAR YEAR' }] : []),
    ...FIXED.map(([month, day, name, says]) => ({ day: at(year, month, day), name, says })),
  ];
}
export const on = (date) => all(date.getFullYear()).find(({ day }) => day.toDateString() === date.toDateString());
