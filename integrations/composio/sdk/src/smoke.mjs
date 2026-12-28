import { createComposioClient, listGitHubConnections } from "./client.mjs";

try {
  const client = await createComposioClient();
  const result = await listGitHubConnections(client);
  console.log(JSON.stringify({
    verified: true,
    operation: "connectedAccounts.list",
    ...result,
  }, null, 2));
  if (result.active === 0) process.exitCode = 2;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
