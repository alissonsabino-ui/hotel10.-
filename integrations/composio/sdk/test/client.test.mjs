import test from "node:test";
import assert from "node:assert/strict";
import { createComposioClient, listGitHubConnections } from "../src/client.mjs";

test("requires a project API key before loading the SDK", async () => {
  await assert.rejects(
    createComposioClient({ env: {}, ComposioClass: class { constructor() { assert.fail("must not construct"); } } }),
    /COMPOSIO_API_KEY is missing/
  );
});

test("rejects user keys in the project-key slot", async () => {
  await assert.rejects(
    createComposioClient({ env: { COMPOSIO_API_KEY: "uak_example" }, ComposioClass: class {} }),
    /cannot be used as a project API key/
  );
});

test("constructs the SDK with the project key without logging it", async () => {
  let received;
  class FakeComposio {
    constructor(config) { received = config; }
  }
  const client = await createComposioClient({
    env: { COMPOSIO_API_KEY: "ak_test_only" },
    ComposioClass: FakeComposio,
  });
  assert.ok(client instanceof FakeComposio);
  assert.deepEqual(received, { apiKey: "ak_test_only" });
});

test("lists only active GitHub connections and returns minimal metadata", async () => {
  let query;
  const client = {
    connectedAccounts: {
      async list(input) {
        query = input;
        return {
          items: [
            { status: "ACTIVE", toolkit: { slug: "github" }, id: "private-id", token: "secret" },
            { status: "INACTIVE", toolkit: { slug: "github" } },
            { status: "ACTIVE", toolkit: { slug: "slack" } },
          ],
        };
      },
    },
  };
  const result = await listGitHubConnections(client);
  assert.deepEqual(query, { toolkitSlugs: ["github"], limit: 100 });
  assert.equal(result.active, 1);
  assert.deepEqual(result.accounts, [{ status: "ACTIVE", toolkit: "github" }]);
  assert.equal(JSON.stringify(result).includes("secret"), false);
  assert.equal(JSON.stringify(result).includes("private-id"), false);
});

test("fails closed on unknown API response shapes", async () => {
  await assert.rejects(
    listGitHubConnections({ connectedAccounts: { list: async () => ({ results: [] }) } }),
    /Unrecognized connected-accounts response shape/
  );
});
