import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';

const execute = promisify(execFile);
const target = { owner: 'alissonsabino-ui', repo: 'hotel10.-' };
const tool = 'GITHUB_GET_A_REPOSITORY';

export async function check({ account, run = execute } = {}) {
  if (!account || !/^[A-Za-z0-9_.-]+$/.test(account) || account === 'instant_account') {
    throw new Error('Defina COMPOSIO_GITHUB_ACCOUNT com uma conta GitHub já autorizada.');
  }
  let stdout;
  try {
    ({ stdout } = await run('composio', ['execute', tool, '--account', account, '-d', JSON.stringify(target)], { timeout: 30000, maxBuffer: 1024 * 1024, windowsHide: true }));
  } catch {
    throw new Error('Falha na chamada Composio. Verifique CLI, autenticação, conexão e limites; não houve repetição automática.');
  }
  let result;
  try { result = JSON.parse(stdout); } catch { throw new Error('Resposta Composio não é JSON válido.'); }
  if (result?.successful !== true) throw new Error('Composio não confirmou sucesso.');
  const repo = result.data;
  if (repo?.full_name !== `${target.owner}/${target.repo}` || typeof repo.default_branch !== 'string' || typeof repo.private !== 'boolean') {
    throw new Error('Resposta inesperada; identidade do repositório não confirmada.');
  }
  return { verified: true, tool, repository: repo.full_name, defaultBranch: repo.default_branch, visibility: repo.private ? 'private' : 'public' };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { console.log(JSON.stringify(await check({ account: process.env.COMPOSIO_GITHUB_ACCOUNT }), null, 2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
