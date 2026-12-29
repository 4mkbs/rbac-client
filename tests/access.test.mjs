import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';
import { accountsToClose, grantNote, grantState, hasLeft, today } from '../src/lib/access.ts';

const person = (name, lastDay = null) => ({ id: name, name, email: null, jobTitle: '', lastDay });
const grant = (personId, endsOn = null, appId = 'a') => ({
  id: `${personId}.${appId}`,
  personId,
  appId,
  level: 'READ',
  endsOn,
});

// Late evening and early morning, where the local day and the UTC day differ
for (const [zone, time, expected] of [
  ['Asia/Dhaka', '2026-12-29T19:00:00Z', '2026-12-30'],
  ['America/New_York', '2026-12-30T03:00:00Z', '2026-12-29'],
]) {
  describe(`days in ${zone}`, () => {
    const oldZone = process.env.TZ;
    beforeEach(() => {
      process.env.TZ = zone;
      mock.timers.enable({ apis: ['Date'], now: new Date(time) });
    });
    afterEach(() => {
      mock.timers.reset();
      if (oldZone === undefined) delete process.env.TZ;
      else process.env.TZ = oldZone;
    });
    const day = (offset) => new Date(Date.parse(expected) + offset * 86_400_000).toISOString().slice(0, 10);

    it('uses the local day', () => assert.equal(today(), expected));

    it('counts the last day itself as still working', () => {
      assert.equal(hasLeft(person('A', day(0))), false);
      assert.equal(hasLeft(person('A', day(-1))), true);
    });

    it('ends temporary access after its last day', () => {
      const a = person('A');
      assert.deepEqual(
        [2, 1, 0, -1].map((n) => grantNote(a, grant('A', day(n)))),
        ['2 days left', '1 day left', 'Ends today', 'Time is over']
      );
      assert.equal(grantState(a, grant('A')), 'open');
    });

    it('lists who left first, then who is leaving, then ended access, each once', () => {
      const groups = accountsToClose({
        apps: [{ id: 'a', name: 'AWS' }, { id: 'b', name: 'Figma' }],
        people: [person('Leaving', day(3)), person('Left', day(-3)), person('Stays'), person('Closed', day(-9))],
        grants: [
          grant('Leaving'),
          grant('Left', day(-5), 'b'),
          grant('Left'),
          grant('Stays', day(-1)),
          grant('Stays', day(4), 'b'),
        ],
      });
      assert.deepEqual(
        groups.map((g) => [g.title, g.urgent, g.items.map((i) => i.appName)]),
        [
          ['Left', true, ['AWS', 'Figma']],
          ['Leaving', false, ['AWS']],
          ['Temporary access that ended', true, ['AWS']],
        ]
      );
    });
  });
}
