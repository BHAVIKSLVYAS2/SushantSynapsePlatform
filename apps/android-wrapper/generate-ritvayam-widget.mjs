import {mkdirSync, writeFileSync} from 'node:fs';
import {homeCalendar} from '../rashifal-kundli/frontend/home-calendar.mjs';
import {limbText} from '../rashifal-kundli/frontend/display-text.mjs';
import {dailyAlmanac} from '../../packages/vedic/daily-almanac.mjs';
import {panchangSnapshot} from '../../packages/vedic/panchang.mjs';
import {getPlace} from '../../packages/vedic/places.mjs';

// Each UTC instant is noon in Asia/Kolkata. The ISO date is also the IST date.
const start = Date.parse('2026-01-01T06:30:00Z');
const end = Date.parse('2029-01-01T06:30:00Z');
const days = {};
for (let noon = start; noon < end; noon += 86_400_000) {
  const {utcInstant, samvat, month} = homeCalendar(noon, 'en');
  days[utcInstant.slice(0, 10)] = {samvat, month};
}
writeFileSync(new URL('./app/src/main/assets/ritvayam-noon.json', import.meta.url), JSON.stringify(days));

const folder = new URL('./app/src/main/assets/ritvayam-cities/', import.meta.url);
mkdirSync(folder, {recursive: true});
const ids = [1279233, 1277333, 1275841, 1275817, 1274746, 1264527, 1271476,
  1269843, 1269515, 1273874, 1275004, 1264733, 1275339, 1262180, 1261481,
  1260086, 1259229, 1255364, 1253405];
const cities = {};
for (const id of ids) {
  const place = getPlace(`geonames:${id}`);
  cities[id] = place.name;
  const entries = {};
  for (const localDate of Object.keys(days)) {
    const almanac = dailyAlmanac({localDate, placeId: place.id});
    const {sunrise, sunset, moonrise, moonset, daytimeReferences: refs} = almanac;
    const panchang = panchangSnapshot({timeScale: 'UTC', utcInstant: new Date(sunrise).toISOString(),
      calculationProfileId: 'IN_LAHIRI_DEFAULT_V1'});
    const tithi = panchang.nearBoundaryLimbs.includes('tithi') ? null : limbText('tithi', panchang.limbs.tithi, 'en');
    const midnight = Date.parse(localDate + 'T00:00:00+05:30');
    // Offsets may cross midnight. Keep exact milliseconds for slot boundary comparisons.
    const offset = instant => {
      if (instant === null) return null;
      if (!Number.isFinite(instant)) throw new TypeError(`Invalid timing for ${place.name} on ${localDate}`);
      return instant - midnight;
    };
    const range = ({start, end}) => [offset(start), offset(end)];
    entries[localDate] = {
      tithi, sun: [offset(sunrise), offset(sunset)], moon: [offset(moonrise), offset(moonset)],
      rahu: range(refs.rahu), gulika: range(refs.gulika), mandi: offset(refs.mandi.instant),
      periods: [...almanac.previousNight, ...almanac.day, ...almanac.night]
        .filter(slot => slot.end > midnight && slot.start < midnight + 86_400_000)
        .map(slot => [...range(slot), slot.name])
    };
  }
  writeFileSync(new URL(`${id}.json`, folder), JSON.stringify(entries));
  console.log(`Generated Ritvayam timings for ${place.name}`);
}
writeFileSync(new URL('index.json', folder), JSON.stringify(cities));
