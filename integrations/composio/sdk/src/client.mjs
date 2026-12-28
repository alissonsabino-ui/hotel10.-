const REQUIRED_NODE = [22, 22, 3];

function assertNodeVersion(version = process.versions.node) {
  const actual = version.split(".").map(Number);
  for (let i = 0; i < REQUIRED_NODE.length; i++) {
    if ((actual[i] ?? 0) < REQUIRED_NODE[i]) {
      throw new Error("Composio SDK 0.36.0 requires Node.js 22.22.3 or newer.");
    }
    if (actual[i] > REQUIRED_NODE[i]) break;
  }
}

export async function createComposioClient({
  env = process.env,
  ComposioClass,
} = {}) {
  assertNodeVersion();
  const projectKey = env.COMPOSIO_API_KEY?.trim();
  const userKey = env.COMPOSIO_USER_API_KEY?.trim();
  const orgId = env.COMPOSIO_ORG_ID?.trim();
  const projectId = env.COMPOSIO_PROJECT_ID?.trim();

  if (projectKey && userKey) {
    throw new Error("Configure exactly one Composio authentication mode: project key OR user key.");
  }

  let config;
  if (projectKey) {
    if (projectKey.startsWith("uak_")) {
      throw new Error("A uak_ user key cannot be used as COMPOSIO_API_KEY. Use COMPOSIO_USER_API_KEY.");
    }
    config = { apiKey: projectKey };
  } else if (userKey) {
    if (!orgId || !projectId) {
      throw new Error("User-key mode requires both COMPOSIO_ORG_ID and COMPOSIO_PROJECT_ID nano IDs.");
    }
    if (!orgId.startsWith("org_") || !projectId.startsWith("proj_")) {
      throw new Error("Composio scope must use org_... and proj_... nano IDs, not UUIDs.");
    }
    config = { apiKey: null, userApiKey: userKey, orgId, projectId };
  } else {
    throw new Error(
      "Missing Composio credentials. Configure COMPOSIO_API_KEY, or COMPOSIO_USER_API_KEY with COMPOSIO_ORG_ID and COMPOSIO_PROJECT_ID in the server secret store."
    );
  }

  let SDK = ComposioClass;
  if (!SDK) {
    ({ Composio: SDK } = await import("@composio/core"));
  }
  return new SDK(config);
}

export async function listGitHubConnections(client) {
  if (!client?.connectedAccounts?.list) {
    throw new Error("Composio connectedAccounts.list is unavailable.");
  }
  const response = await client.connectedAccounts.list({
    toolkitSlugs: ["github"],
    limit: 100,
  });
  if (!response || typeof response !== "object" || !Array.isArray(response.items)) {
    throw new Error("Unrecognized connected-accounts response shape; refusing to infer connection status.");
  }

  const active = response.items.filter(
    (item) =>
      item?.status === "ACTIVE" &&
      item?.toolkit?.slug === "github" &&
      item?.isDisabled !== true
  );

  return {
    toolkit: "github",
    checked: response.items.length,
    active: active.length,
    accounts: active.map((item) => ({
      status: item.status,
      toolkit: item.toolkit.slug,
    })),
    hasMore: Boolean(response.nextCursor),
  };
}
