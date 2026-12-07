import assert from 'node:assert/strict';
import { pass } from '../helpers.mjs';
import { buildLocation, parseArbeitsagenturConfig } from '../../providers/arbeitsagentur.mjs';
import workday, { trueTotalFromFacets } from '../../providers/workday.mjs';

const places = [
  { adresse: { ort: 'Bochum', land: 'DEUTSCHLAND' } },
  { adresse: { ort: 'Hamburg' } },
  { adresse: { ort: 'Wien', land: 'OESTERREICH' } },
];
const { domesticCountry } = parseArbeitsagenturConfig({ arbeitsagentur: { domesticCountry: ' Deutschland ' } });
assert.equal(buildLocation(places, domesticCountry), 'Bochum, Deutschland · Hamburg, Deutschland · Wien, OESTERREICH');
assert.equal(buildLocation(places), 'Bochum · Hamburg · Wien, OESTERREICH');
assert.equal(parseArbeitsagenturConfig({}).domesticCountry, '');
pass('Fork: Arbeitsagentur adds the country to domestic locations only when configured');

assert.equal(trueTotalFromFacets([
  { facetParameter: 'Location_Country', descriptor: 'Location Country', values: [{ count: 1300 }, { count: 1334 }] },
  { facetParameter: 'workerSubType', descriptor: 'Job Type', values: [{ count: 1895 }] },
  { facetParameter: 'timeType', descriptor: 'Time Type', values: [{ count: 1714 }, { count: 181 }] },
]), 1895);
pass('Fork: Workday excludes overlapping location counts when estimating board size');

const postings = Array.from({ length: 205 }, (_, i) => ({
  title: `Engineer ${i}`,
  externalPath: `/job/Sunnyvale/Engineer-${i}_R${i}`,
  locationsText: '3 Locations',
  postedOn: 'Posted Today',
}));
let detailRequests = 0;
const entry = { name: 'Fork test', careers_url: 'https://example.wd1.myworkdayjobs.com/Careers', max_detail_requests: 250 };
const jobs = await workday.fetch(entry, {
  sleep: async () => {},
  async fetchJson(url, options) {
    if (url.endsWith('/jobs')) {
      const { offset } = JSON.parse(options.body);
      return { total: postings.length, jobPostings: postings.slice(offset, offset + 20) };
    }
    detailRequests++;
    return { jobPostingInfo: { location: 'Sunnyvale', additionalLocations: ['Austin', 'Redmond'] } };
  },
});
assert.equal(detailRequests, postings.length);
assert.equal(jobs.filter((job) => job.location === 'Sunnyvale · Austin · Redmond').length, postings.length);
pass('Fork: Workday honours the configured detail request cap above the default');
