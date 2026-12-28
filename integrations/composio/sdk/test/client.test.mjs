import test from "node:test";
import assert from "node:assert/strict";
import { createComposioClient, listGitHubConnections } from "../src/client.mjs";

test("requires credentials", async () => {
  await assert.rejects(
    createComposioClient({ env: {}, ComposioClass: class {} }),
    /Missing Composio credentials/
  );
});

test("project key creates project-scoped SDK client", async () => {
  let received;
  class FakeComposio { constructor(config) { received = config; } }
  const client = await createComposioClient({
    env: { COMPOSIO_API_KEY: "ak_project_test" },
    ComposioClass: FakeComposio,
  });
  assert.ok(client instanceof FakeComposio);
  assert.deepEqual(received, { apiKey: "ak_project_test" });
});

test("user key creates user-only client scoped to consumer project", async () => {
  let received;
  class FakeComposio { constructor(config) { received = config; } }
  const client = await createComposioClient({
    env: {
      COMPOSIO_USER_API_KEY: "uak_user_test",
      COMPOSIO_ORG_ID: "org_example",
      COMPOSIO_PROJECT_ID: "proj_example",
    },
    ComposioClass: FakeComposio,
  });
  assert.ok(client instanceof FakeComposio);
  assert.deepEqual(received, {
    apiKey: null,
    userApiKey: "uak_user_test",
    orgId: "org_example",
    projectId: "proj_example",
  });
});

test("rejects missing or malformed user scope", async () => {
  for (const env of [
    { COMPOSIO_USER_API_KEY: "uak_user_test" },
    { COMPOSIO_USER_API_KEY: "uak_user_test", COMPOSIO_ORG_ID: "uuid", COMPOSIO_PROJECT_ID: "uuid" },
    { COMPOSIO_USER_API_KEY: "uak_user_test", COMPOSIO_ORG_ID: "org_example" },
  ]) {
    await assert.rejects(createComposioClient({ env, ComposioClass: class {} }));
  }
});

test("rejects ambiguous credential mode and misplaced user key", async () => {
  await assert.rejects(
    createComposioClient({
      env: { COMPOSIO_API_KEY: "ak_project_test", COMPOSIO_USER_API_KEY: "uak_user_test" },
      ComposioClass: class {},
    }),
    /exactly one/
  );
  await assert.rejects(
    createComposioClient({ env: { COMPOSIO_API_KEY: "uak_user_test" }, ComposioClass: class {} }),
    /cannot be used as COMPOSIO_API_KEY/
  );
});

test("lists active GitHub connections and returns minimal metadata", async () => {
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
            { status: "ACTIVE", isDisabled: true, toolkit: { slug: "github" } },
          ],
          nextCursor: null,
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
