const { computePriorityScore } = require('../src/utils/priority');

describe('computePriorityScore', () => {
  it('scores higher for larger quantity and nearer due dates', () => {
    const near = new Date();
    near.setDate(near.getDate() + 1);
    const far = new Date();
    far.setDate(far.getDate() + 40);

    const high = computePriorityScore(500, near.toISOString().slice(0, 10));
    const low = computePriorityScore(10, far.toISOString().slice(0, 10));

    expect(high).toBeGreaterThan(low);
    expect(high).toBeLessThanOrEqual(100);
    expect(low).toBeGreaterThanOrEqual(0);
  });
});
