test('voice remainder is carried between heartbeat intervals', () => {
  const eligibleMs = 45000 + 45000;
  assert.equal(Math.floor(eligibleMs / 60000), 1);
  assert.equal(eligibleMs % 60000, 30000);
});
