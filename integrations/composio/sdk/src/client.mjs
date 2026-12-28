const REQUIRED_NODE = [22, 22, 3];

function assertNodeVersion(version = process.versions.node) {
  const actual = version.split(".").map(Number);
  const older = actual.findIndex((part, index) => part !== REQUIRED_NODE[index]);
  if (older !== -1 && actual[older] < REQUIRED_NODE[older]) {
    throw new Error("Composio SDK 0.36.0 requires Node.js 22.22.3 or newer.");
  }
}

export async function createComposioClient({
  env = process.env,
  ComposioClass,
} = {}) {
  assertNodeVersion();
  const apiKey = env.COMPOSIO_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "COMPOSIO_API_KEY is missing. Configure a project API key in the server secret store; do not paste it into source code."
    );
  }
  if (apiKey.startsWith("uak_")) {
    throw new Error(
      "A Composio user API key cannot be used as a project API key. Configure a project key or implement an explicitly scoped consumer client."
    );
  }

  let SDK = ComposioClass;
  if (!SDK) {
    ({ Composio: SDK } = await import("@composio/core"));
  }
  return new SDK({ apiKey });
}

export async function listGitHubConnections(client) {
  if (!client?.connectedAccounts?.list) {
    throw new Error("Composio connectedAccounts.list is unavailable.");
  }
  const response = await client.connectedAccounts.list({
    toolkitSlugs: ["github"],
    limit: 100,
  });
  if (!response || typeof response !== "object") {
    throw new Error("Composio returned an invalid connected-accounts response.");
  }

  const items = Array.isArray(response.items)
    ? response.items
    : Array.isArray(response.data)
      ? response.data
      : Array.isArray(response.connectedAccounts)
        ? response.connectedAccounts
        : null;

  if (!items) {
    throw new Error("Unrecognized connected-accounts response shape; refusing to infer connection status.");
  }

  const active = items.filter(
    (item) =>
      item?.status === "ACTIVE" &&
      (item?.toolkit?.slug === "github" || item?.toolkitSlug === "github")
  );

  return {
    toolkit: "github",
    checked: items.length,
    active: active.length,
    accounts: active.map((item) => ({
      status: item.status,
      toolkit: item.toolkit?.slug ?? item.toolkitSlug,
    })),
  };
}
