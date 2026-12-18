import { createHash, randomUUID } from 'node:crypto';
import { packOpeningSourceIds } from './pack-opening-sources.js';

import { validateQueueCommand } from './queue-command-validation.js';
export { validateQueueCommand } from './queue-command-validation.js';

function withoutRecovery({ recoverAtMs, ...fields }) {
  return fields;
}

const clone = (value) => structuredClone(value);
const safeResultCode = (value) => {
  const code = String(value || '');
  return /^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(code) ? code : 'worker-result';
};

function normalizeIntakeReceipt(value) {
  if (value === undefined || value === null) return null;
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.keys(value).some((key) => !['spreadsheetIdHash', 'rowNumber'].includes(key))
    || !/^[a-f0-9]{64}$/.test(String(value.spreadsheetIdHash || ''))
    || !Number.isSafeInteger(value.rowNumber) || value.rowNumber < 2 || value.rowNumber > 100_001) {
    throw new TypeError('intake receipt reference is invalid');
  }
  return { spreadsheetIdHash: value.spreadsheetIdHash, rowNumber: value.rowNumber, state: 'queued' };
}

function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function businessFingerprint(command) {
  const businessCommand = { ...command };
  delete businessCommand.requestId;
  return createHash('sha256').update(canonicalJson(businessCommand)).digest('hex');
}

function normalizeBusinessEventKey(value) {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string') throw new TypeError('businessEventKey must be a string');
  const key = value.trim();
  if (!key || key.length > 256 || /[\u0000-\u001f\u007f]/.test(key)) {
    throw new TypeError('businessEventKey must be 1 to 256 printable characters');
  }
  return key;
}

function safeNow(now) {
  if (!Number.isFinite(now) || now < 0) throw new TypeError('now must be a non-negative timestamp');
}

/** Durable, create-once V2 command queue. Queue payloads remain available for retry and audit. */
export function createFirestoreCommandQueue(db, collectionPath = 'torecaVaultV2/commandQueue/commands') {
  if (!db || typeof db.doc !== 'function' || typeof db.runTransaction !== 'function') {
    throw new TypeError('a Firestore client is required');
  }
  const refFor = (requestId) => {
    const id = createHash('sha256').update(requestId.trim()).digest('hex');
    return db.doc(`${collectionPath}/${id}`);
  };
  const refForBusinessEvent = (businessEventKeyHash) => db.doc(`${collectionPath}/_event_${businessEventKeyHash}`);

  return {
    async enqueue({ requestId, command, businessEventKey, intakeReceipt: intakeReceiptInput, now = Date.now() }) {
      safeNow(now);
      validateQueueCommand(requestId, command);
      const ref = refFor(requestId);
      const payloadHash = createHash('sha256').update(canonicalJson(command)).digest('hex');
      const normalizedEventKey = normalizeBusinessEventKey(businessEventKey);
      const intakeReceipt = normalizeIntakeReceipt(intakeReceiptInput);
      const businessEventKeyHash = normalizedEventKey
        ? createHash('sha256').update(normalizedEventKey).digest('hex') : '';
      const businessPayloadHash = normalizedEventKey ? businessFingerprint(command) : '';
      const eventRef = businessEventKeyHash ? refForBusinessEvent(businessEventKeyHash) : null;
      return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        const eventSnapshot = eventRef ? await transaction.get(eventRef) : null;
        if (snapshot.exists) {
          const current = snapshot.data();
          if (current.requestId !== requestId.trim() || current.payloadHash !== payloadHash
            || (current.businessEventKeyHash || '') !== businessEventKeyHash) {
            return { status: 'collision', accepted: false };
          }
          // A queue record may have originated from an API request, a Gmail
          // outbox or a DIFFERENT Intake row. Treating that record as an
          // accepted Sheets retry would leave the source row queued forever,
          // because the existing record has no matching receipt correlation.
          // A real replay must retain the same source sheet and row.
          const priorReceipt = current.intakeReceipt || null;
          if (intakeReceipt &&
            (!priorReceipt || priorReceipt.spreadsheetIdHash !== intakeReceipt.spreadsheetIdHash
              || priorReceipt.rowNumber !== intakeReceipt.rowNumber)) {
            return { status: 'collision', accepted: false };
          }
          if (eventSnapshot?.exists) {
            const event = eventSnapshot.data();
            if (event.requestId !== requestId.trim() || event.businessPayloadHash !== businessPayloadHash) {
              return { status: 'business-event-collision', accepted: false };
            }
          } else if (eventRef) {
            transaction.create(eventRef, {
              recordType: 'business-event-index',
              businessEventKeyHash,
              businessPayloadHash,
              requestId: requestId.trim(),
              createdAtMs: current.createdAtMs
            });
          }
          return { status: current.status, accepted: true, duplicate: true };
        }
        if (eventSnapshot?.exists) {
          const event = eventSnapshot.data();
          if (event.businessEventKeyHash !== businessEventKeyHash
            || event.businessPayloadHash !== businessPayloadHash) {
            return { status: 'business-event-collision', accepted: false };
          }
          return {
            status: 'duplicate', accepted: false, duplicate: true,
            businessDuplicate: true, existingRequestId: event.requestId
          };
        }
        transaction.create(ref, {
          requestId: requestId.trim(),
          command: clone(command),
          payloadHash,
          ...(businessEventKeyHash ? { businessEventKeyHash } : {}),
          ...(intakeReceipt ? { intakeReceipt: { ...intakeReceipt, updatedAtMs: now } } : {}),
          status: 'pending',
          attempts: 0,
          createdAtMs: now,
          updatedAtMs: now,
          leaseExpiresAtMs: 0,
          claimToken: ''
        });
        if (eventRef) {
          transaction.create(eventRef, {
            recordType: 'business-event-index',
            businessEventKeyHash,
            businessPayloadHash,
            requestId: requestId.trim(),
            createdAtMs: now
          });
        }
        return { status: 'pending', accepted: true, duplicate: false };
      });
    },

    async claim(requestId, { now = Date.now(), leaseMs = 120_000, maxAttempts = 3 } = {}) {
      safeNow(now);
      if (!Number.isSafeInteger(leaseMs) || leaseMs < 1) throw new TypeError('leaseMs must be a positive integer');
      if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1) throw new TypeError('maxAttempts must be a positive integer');
      const ref = refFor(requestId);
      const claimToken = randomUUID();
      return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists) return { status: 'missing', claimed: false };
        const current = snapshot.data();
        if (current.status === 'done' || current.status === 'review') return { status: current.status, claimed: false };
        if (current.status === 'processing' && Number(current.leaseExpiresAtMs) > now) {
          return { status: 'busy', claimed: false };
        }
        if (current.command?.type === 'open-packs') {
          let sources;
          try {
            sources = packOpeningSourceIds(current.command);
          } catch {
            // Let the command worker record the normal validation outcome.
            sources = [];
          }
          for (const sourceId of sources) {
            const source = await transaction.get(refFor(sourceId));
            const dependency = source.exists ? source.data() : null;
            if (dependency?.requestId !== sourceId || dependency.command?.type !== 'purchase'
              || dependency.command.category !== 'パック' || !['pending', 'processing'].includes(dependency.status)) continue;
            if (current.status === 'processing') {
              // An expired child lease must rejoin the pending batch while waiting.
              transaction.set(ref, { ...withoutRecovery(current), status: 'pending', claimToken: '', leaseExpiresAtMs: 0, updatedAtMs: now });
            }
            return { status: 'pending', claimed: false };
          }
        }
        const attempts = Number(current.attempts || 0);
        if (attempts >= maxAttempts) {
          transaction.set(ref, { ...withoutRecovery(current), status: 'review', resultCode: 'attempt-limit', claimToken: '', leaseExpiresAtMs: 0, updatedAtMs: now });
          return { status: 'exhausted', claimed: false };
        }
        transaction.set(ref, {
          ...current,
          status: 'processing',
          attempts: attempts + 1,
          claimToken,
          leaseExpiresAtMs: now + leaseMs,
          recoverAtMs: now + leaseMs,
          updatedAtMs: now
        });
        return {
          status: 'claimed', claimed: true, claimToken, attempts: attempts + 1, command: clone(current.command),
          ...(current.intakeReceipt ? { intakeReceipt: clone(current.intakeReceipt) } : {})
        };
      });
    },

    async finish(requestId, claimToken, { outcome, resultCode = '', now = Date.now() } = {}) {
      safeNow(now);
      if (!['done', 'pending', 'review'].includes(outcome)) throw new TypeError('outcome must be done, pending, or review');
      const ref = refFor(requestId);
      return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists) return { status: 'missing', updated: false };
        const current = snapshot.data();
        if (current.status !== 'processing' || current.claimToken !== claimToken) {
          return { status: 'lease-lost', updated: false };
        }
        transaction.set(ref, {
          ...withoutRecovery(current),
          status: outcome,
          resultCode: safeResultCode(resultCode),
          claimToken: '',
          leaseExpiresAtMs: 0,
          updatedAtMs: now
        });
        return { status: outcome, updated: true };
      });
    },

    async inspect(requestId) {
      const snapshot = await refFor(requestId).get();
      return snapshot.exists ? clone(snapshot.data()) : null;
    },

    async inspectBusinessEvent(businessEventKey, command) {
      const normalizedKey = normalizeBusinessEventKey(businessEventKey);
      if (!normalizedKey) return null;
      if (!command || typeof command !== 'object' || Array.isArray(command)) {
        throw new TypeError('business event command is invalid');
      }
      const businessEventKeyHash = createHash('sha256').update(normalizedKey).digest('hex');
      const snapshot = await refForBusinessEvent(businessEventKeyHash).get();
      if (!snapshot.exists) return null;
      const event = snapshot.data();
      return {
        requestId: String(event.requestId || ''),
        keyMatches: event.businessEventKeyHash === businessEventKeyHash,
        payloadMatches: event.businessPayloadHash === businessFingerprint(command)
      };
    },

    async inspectByRequestIdHash(requestIdHash) {
      if (typeof requestIdHash !== 'string' || !/^[a-f0-9]{64}$/.test(requestIdHash)) {
        throw new TypeError('requestIdHash is invalid');
      }
      const snapshot = await db.doc(`${collectionPath}/${requestIdHash}`).get();
      return snapshot.exists ? clone(snapshot.data()) : null;
    },

    async listIntakeReceipts({ limit = 20 } = {}) {
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) throw new RangeError('intake receipt limit must be from 1 to 50');
      if (typeof db.collection !== 'function') throw new TypeError('Firestore collection queries are required');
      const snapshot = await db.collection(collectionPath).where('intakeReceipt.state', 'in', ['queued', 'processing']).limit(limit).get();
      return snapshot.docs.map((document) => {
        const row = document.data();
        const receipt = row.intakeReceipt;
        if (typeof row.requestId !== 'string' || !row.requestId.trim()
          || typeof receipt?.spreadsheetIdHash !== 'string' || !/^[a-f0-9]{64}$/.test(receipt.spreadsheetIdHash)
          || !Number.isSafeInteger(receipt.rowNumber) || receipt.rowNumber < 2 || receipt.rowNumber > 100_001
          || !['queued', 'processing'].includes(receipt.state)) {
          throw new Error('Firestore returned an invalid intake receipt reference');
        }
        return {
          requestId: row.requestId,
          requestIdHash: document.id,
          spreadsheetIdHash: receipt.spreadsheetIdHash,
          rowNumber: receipt.rowNumber,
          receiptState: receipt.state
        };
      });
    },

    async setIntakeReceiptStatus(requestId, { state, now = Date.now(), expectedReceipt, expectedResult } = {}) {
      safeNow(now);
      if (!['queued', 'processing', 'final'].includes(state)) throw new TypeError('intake receipt state is invalid');
      const expectedSource = normalizeIntakeReceipt(expectedReceipt);
      if (expectedResult && (!['done', 'review'].includes(expectedResult.status)
        || typeof expectedResult.resultCode !== 'string'
        || !Number.isSafeInteger(expectedResult.updatedAtMs) || expectedResult.updatedAtMs < 0)) {
        throw new TypeError('expected intake queue result is invalid');
      }
      const ref = refFor(requestId);
      return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists) return { updated: false, status: 'missing' };
        const current = snapshot.data();
        if (!current.intakeReceipt) return { updated: false, status: 'not-intake' };
        if ((expectedSource && (current.intakeReceipt.spreadsheetIdHash !== expectedSource.spreadsheetIdHash
          || current.intakeReceipt.rowNumber !== expectedSource.rowNumber))
          || (expectedResult && (current.status !== expectedResult.status
            || (current.resultCode || '') !== expectedResult.resultCode || current.updatedAtMs !== expectedResult.updatedAtMs))) {
          return { updated: false, status: 'receipt-conflict' };
        }
        if (current.intakeReceipt.state === 'final') return { updated: true, status: 'final', duplicate: true };
        transaction.set(ref, {
          ...current,
          intakeReceipt: { ...current.intakeReceipt, state, updatedAtMs: now }
        });
        return { updated: true, status: state, duplicate: false };
      });
    },

    async listPending({ limit = 10, now } = {}) {
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) throw new RangeError('pending command limit must be from 1 to 50');
      if (typeof db.collection !== 'function') throw new TypeError('Firestore collection queries are required');
      const collection = db.collection(collectionPath);
      const pending = collection.where('status', '==', 'pending');
      let docs;
      try {
        docs = (await pending.orderBy('createdAtMs', 'asc').limit(limit).get()).docs;
      } catch (error) {
        // A single-field fallback is safe only if the whole backlog fits the bound.
        if (error.code !== 9 || !/requires an index/i.test(error.message)) throw error;
        docs = (await collection.where('status', '==', 'pending').limit(51).get()).docs;
        if (docs.length > 50) throw error;
      }
      const rows = docs.map(doc => doc.data());
      // Only workers opt in. Never sweep historical leases from before this change.
      if (now !== undefined) {
        safeNow(now);
        const expired = await collection.where('recoverAtMs', '<=', now).orderBy('recoverAtMs', 'asc').limit(limit).get();
        for (const doc of expired.docs) {
          const row = doc.data();
          if (row.status === 'processing' && Number.isSafeInteger(row.recoverAtMs)
            && row.leaseExpiresAtMs === row.recoverAtMs && row.recoverAtMs <= now) rows.push(row);
        }
      }
      const unique = new Map();
      for (const row of rows) {
        if (typeof row.requestId !== 'string' || !row.requestId.trim()) throw new Error('pending command row has an invalid request ID');
        unique.set(row.requestId, { requestId: row.requestId, createdAtMs: Number.isSafeInteger(row.createdAtMs) ? row.createdAtMs : 0 });
      }
      return [...unique.values()].sort((a,b) => a.createdAtMs - b.createdAtMs).slice(0,limit);
    },

    async summarize() {
      if (typeof db.collection !== 'function') throw new TypeError('Firestore collection queries are required for queue summary');
      const collection = db.collection(collectionPath);
      const [unprocessedSnapshot, reviewSnapshot] = await Promise.all([
        collection.where('status', 'in', ['pending', 'processing']).count().get(),
        collection.where('status', '==', 'review').count().get()
      ]);
      const unprocessedCount = unprocessedSnapshot?.data?.().count;
      const reviewCount = reviewSnapshot?.data?.().count;
      if (!Number.isSafeInteger(unprocessedCount) || unprocessedCount < 0
        || !Number.isSafeInteger(reviewCount) || reviewCount < 0) {
        throw new Error('Firestore returned an invalid queue summary');
      }
      return { unprocessedCount, reviewCount };
    }
  };
}

