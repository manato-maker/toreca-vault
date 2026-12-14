const permissionError = status => status === 401 || status === 403;
const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const IAM_ENDPOINT = 'https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/';
const tokenValid = token => typeof token === 'string' && token.length >= 16 && /^[A-Za-z0-9._~-]+$/.test(token);

export function stagingRuntimeAccount(identity, projectId, projectNumber) {
  if (typeof identity !== 'string' || !/^[a-z0-9-]+$/.test(projectId)
      || !/^[0-9]+$/.test(projectNumber)) return false;
  return (identity.endsWith('@' + projectId + '.iam.gserviceaccount.com')
    && /^[a-z][a-z0-9-]{3,33}$/.test(identity.split('@')[0]))
    || identity === projectNumber + '-compute@developer.gserviceaccount.com';
}

export async function stagingSheetsProvider({
  callerToken, account, projectId, projectNumber, writable = false, makeProvider, fetcher = fetch
}) {
  const direct = makeProvider(callerToken);
  try {
    await direct.probeRead();
    return direct;
  } catch (e) {
    if (!permissionError(e?.status)) throw new Error('Sheets probe failed before writes');
  }

  // Do not add any IAM grants or consult arbitrary accounts. A short-lived
  // Sheets-only token is possible only if the caller already has permission
  // for the runtime identity on the verified staging revision.
  if (!tokenValid(callerToken) || !stagingRuntimeAccount(account, projectId, projectNumber)) {
    throw new Error('verified staging Sheets identity unavailable');
  }
  const reply = await fetcher(IAM_ENDPOINT + encodeURIComponent(account) + ':generateAccessToken', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000),
    headers: { Authorization: 'Bearer ' + callerToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ scope: [writable ? SHEETS_SCOPE : SHEETS_SCOPE + '.readonly'], lifetime: '600s' })
  });
  if (!reply.ok) throw new Error('existing staging Sheets authorization unavailable');
  const result = await reply.json();
  if (!tokenValid(result?.accessToken)) throw new Error('existing staging Sheets authorization unavailable');
  const scoped = makeProvider(result.accessToken);
  try {
    await scoped.probeRead();
    return scoped;
  } catch {
    throw new Error('staging runtime could not read the intake sheet');
  }
}
