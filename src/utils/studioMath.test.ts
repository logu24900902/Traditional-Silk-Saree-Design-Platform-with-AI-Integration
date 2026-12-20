import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG } from '../data/catalog';
import {
  calculateSpecSummary,
  getNextOrderStage,
  getStageIndex,
  isValidHexColor,
  makeSafeDocId,
} from './studioMath';
import {
  isAuthorizedFounder,
  isPrimaryFounderIdentity,
  validateCommissionInput,
  validateFounderAdminInvite,
} from './authPolicy';

test('calculateSpecSummary computes deterministic pricing, weight, and SKU', () => {
  const base = calculateSpecSummary(DEFAULT_CONFIG);
  assert.equal(base.estimatedPrice > 35000, true);
  assert.equal(base.weightGrams > 700, true);
  assert.equal(base.weavingDays > 25, true);
  assert.match(base.skuCode, /^SPS-KAN-PUMA-/);

  const bridal = calculateSpecSummary({
    ...DEFAULT_CONFIG,
    borderWidth: 'bridal',
    motifDensity: 'allover',
  });
  assert.equal(bridal.estimatedPrice > base.estimatedPrice, true);
  assert.equal(bridal.weavingDays > base.weavingDays, true);
});

test('order stage progression advances linearly and terminates at delivered', () => {
  assert.equal(getNextOrderStage('confirmed'), 'yarn_dyed');
  assert.equal(getNextOrderStage('yarn_dyed'), 'on_loom');
  assert.equal(getNextOrderStage('on_loom'), 'quality_check');
  assert.equal(getNextOrderStage('quality_check'), 'delivered');
  assert.equal(getNextOrderStage('delivered'), null);
  assert.equal(getStageIndex('on_loom'), 2);
});

test('founder authorization enforces verified email and blocks spoofing', () => {
  assert.equal(
    isPrimaryFounderIdentity({ email: 'logu3912@gmail.com', emailVerified: true }),
    true
  );
  assert.equal(
    isPrimaryFounderIdentity({ email: 'logu3912@gmail.com', emailVerified: false }),
    false
  );
  assert.equal(
    isAuthorizedFounder({ email: 'other@example.com', emailVerified: true }, false),
    false
  );
  assert.equal(
    isAuthorizedFounder({ email: 'co@example.com', emailVerified: true }, true),
    true
  );
  assert.equal(
    isAuthorizedFounder({ email: 'co@example.com', emailVerified: false }, true),
    false
  );
});

test('hex color, safe doc ID, and form validations reject invalid inputs', () => {
  assert.equal(isValidHexColor('#0D4A52'), true);
  assert.equal(isValidHexColor('blue'), false);
  assert.match(makeSafeDocId('design'), /^[a-zA-Z0-9_-]+$/);

  assert.equal(
    validateCommissionInput({
      customerName: 'A',
      city: 'Chennai',
      designName: 'Test Saree',
      weaverId: 'weaver-kpm-01',
    }) !== null,
    true
  );
  assert.equal(
    validateCommissionInput({
      customerName: 'Ananya Rao',
      city: 'Chennai',
      designName: 'Bridal Kanchipuram',
      weaverId: 'weaver-kpm-01',
    }),
    null
  );
  assert.equal(
    validateFounderAdminInvite({ uid: 'bad id!', email: 'a@b.com', name: 'Test' }) !== null,
    true
  );
  assert.equal(
    validateFounderAdminInvite({ uid: 'uid_123', email: 'coadmin@silk.in', name: 'Meera K' }),
    null
  );
});
