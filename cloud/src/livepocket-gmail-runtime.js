import { createGoogleGmailApiProvider } from './google-gmail-api-provider.js';
import { createGmailClassifierProcessor } from './gmail-classifier-processor.js';
import { createGmailCommandOutbox } from './gmail-command-outbox.js';
import { createFirestoreGmailCommandOutbox } from './firestore-gmail-command-outbox.js';
import { createFirestoreGmailClassificationStore } from './firestore-gmail-classifications.js';
import { createFirestoreGmailCheckpointStore } from './firestore-gmail-checkpoints.js';
import { createFirestoreJobLedger } from './job-ledger.js';
import { createScheduledGmailHandlers } from './scheduled-gmail-handlers.js';
import { runScheduledTick } from './scheduled-runtime.js';

/** Explicit, opt-in composition. The host supplies an existing Gmail read-only token
 * provider and its own isolated state/queue. Does not create a scheduler or credentials. */
export function createLivePocketGmailTick({ db, documentPath, commandQueue, heartbeatStore, getAccessToken, fetchImpl, clock = Date.now }) {
  if (typeof documentPath !== 'string' || !/^[^/]+\/[^/]+$/.test(documentPath)) {
    throw new TypeError('an explicit canonical document path is required');
  }
  const path = group => `${documentPath}/livePocket${group}`;
  const gmail = createGoogleGmailApiProvider({ getAccessToken, fetchImpl, includeLotteryMetadata: true });
  const provider = {
    getMessageForClassification: gmail.getMessageForClassification,
    listMessages: (query, options) => gmail.listMessages(query + ' from:noreply@livepocket.jp', options)
  };
  const ledger = createFirestoreJobLedger(db, path('Jobs'));
  const checkpointStore = createFirestoreGmailCheckpointStore(db, path('Checkpoints'), { clock });
  const process = createGmailClassifierProcessor({
    provider,
    classificationStore: createFirestoreGmailClassificationStore(db, path('Classifications')),
    commandOutbox: createGmailCommandOutbox({
      store: createFirestoreGmailCommandOutbox(db, path('Outbox')),
      commandQueue
    }),
    classify: () => ({ kind: 'ignore', reason: 'not-lottery-mail' })
  });
  const handlers = createScheduledGmailHandlers({ provider, checkpointStore, ledger, processMessage: process, clock });
  return ({ scheduledAt, triggeredAt }) => runScheduledTick({
    now: triggeredAt, scheduledAt, ledger, heartbeatStore, handlers, jobKinds: new Set(Object.keys(handlers)), clock
  });
}
