import test from 'node:test';
import assert from 'node:assert/strict';
import { check } from './check.mjs';
const fixture = { successful: true, data: { full_name: 'alissonsabino-ui/hotel10.-', default_branch: 'main', private: false, secret: 'not-exported' } };
test('executes one read-only call and returns minimal metadata', async () => {
  let calls = 0;
  const result = await check({ account: 'authorized-account', run: async (bin, args) => {
    calls++; assert.equal(bin, 'composio'); assert.deepEqual(args, ['execute', 'GITHUB_GET_A_REPOSITORY', '--account', 'authorized-account', '-d', '{"owner":"alissonsabino-ui","repo":"hotel10.-"}']);
    return { stdout: JSON.stringify(fixture) };
  }});
  assert.equal(calls, 1); assert.equal(result.verified, true); assert.equal(result.visibility, 'public'); assert.equal(result.secret, undefined);
});
test('requires explicit account, rejects instant and invalid account', async () => {
  for (const account of [undefined, 'instant_account', '--bad; command']) await assert.rejects(check({ account, run: async () => assert.fail('must not execute') }));
});
test('fails closed on unsuccessful or malformed response', async () => {
  for (const stdout of ['bad JSON', '{"successful":false}', JSON.stringify({ ...fixture, data: { ...fixture.data, full_name: 'other/repo' } })]) await assert.rejects(check({ account: 'authorized-account', run: async () => ({ stdout }) }));
});
test('does not retry or expose raw process errors', async () => {
  let calls = 0; await assert.rejects(check({ account: 'authorized-account', run: async () => { calls++; throw new Error('secret'); } }), e => !e.message.includes('secret')); assert.equal(calls, 1);
});
