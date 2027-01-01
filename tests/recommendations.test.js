import test from 'node:test';
import assert from 'node:assert/strict';
import Profile from '../js/db/emissionProfile.schema.js';
import Recommendation from '../js/db/recommendation.schema.js';
import storage from '../js/db/co2Storage.service.js';
import { DEFAULT_EMISSION_PROFILES } from '../js/db/recommendationDefaults.js';
import { analyzeEmissions } from '../js/db/emissionRuleEngine.service.js';

const source = (actualPercentage, emissionSource = 'HVAC') => ({ emissionSource, actualPercentage });
const globalProfile = { emissionSource: 'HVAC', expectedContributionPercentage: 30 };
const analyze = aggregatedEmissionData => analyzeEmissions({
  buildingType: 'OFFICE', buildingId: 'A', organizationId: 'org', aggregatedEmissionData
});

test('invalid and unprofiled readings cannot inflate the score', async t => {
  t.mock.method(Profile, 'getByBuildingType', async () => [globalProfile]);
  const invalid = [null, source(NaN), source(Infinity), source(-1), source(101)];
  const missing = [...invalid, source(40, 'OTHER')];
  assert.equal((await analyze(missing)).summary.healthScore, null);
  const { summary } = await analyze([...missing, source(60)]);
  assert.equal(summary.healthScore, 70);
  assert.equal(summary.invalidCount, 5);
  assert.equal(summary.unprofiledCount, 1);
  assert.equal(summary.comparedCount, 1);
});

test('organization overrides win in either query order', async t => {
  const local = { ...globalProfile, expectedContributionPercentage: 50, organizationId: 'org' };
  const rows = [local, globalProfile];
  t.mock.method(Profile, 'getByBuildingType', async () => rows);
  for (let i = 0; i < 2; i++) {
    assert.equal((await analyze([source(50)])).summary.healthScore, 100);
    rows.reverse();
  }
});

test('active building results respect organization scope', () => {
  for (const org of [null, 'org']) {
    const [stage] = Recommendation.getActiveByBuilding('A', org).pipeline();
    assert.equal(stage.$match.organizationId, org);
  }
});

test('tolerance and severity boundaries use percentage points', async t => {
  t.mock.method(Profile, 'getByBuildingType', async () => [globalProfile]);
  for (const [value, severity] of [[40, null], [50, 'LOW'], [70, 'MEDIUM'], [71, 'HIGH']]) {
    assert.equal((await analyze([source(value)])).analysis[0].severity, severity);
  }
});

test('demo shares sum to 100 and produce actionable insights', async t => {
  t.mock.method(Profile, 'getByBuildingType', async type =>
    DEFAULT_EMISSION_PROFILES.filter(row => row.buildingType === type));
  for (const buildingType of ['OFFICE', 'CAMPUS']) {
    const buildingId = buildingType.toLowerCase() + '-demo-001';
    const aggregatedEmissionData = await storage.getAggregatedEmissions(buildingId);
    assert.equal(aggregatedEmissionData.reduce((sum, row) => sum + row.actualPercentage, 0), 100);
    const result = await analyzeEmissions({ buildingId, buildingType, aggregatedEmissionData });
    assert.equal(result.summary.unprofiledCount, 0);
    assert.ok(result.hasAlerts);
  }
});

test('explicit building type overrides location inference for live readings', async t => {
  t.mock.method(storage, 'init', async () => {});
  t.mock.method(storage, 'getRecent', async () => [{ timestamp: new Date(), co2: 500 }]);
  const rows = await storage.getAggregatedEmissions('A', 'INDUSTRIAL');
  assert.ok(rows.some(row => row.emissionSource === 'FUEL'));
});
