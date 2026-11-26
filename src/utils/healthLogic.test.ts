import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkEmergency,
  checkDistress,
  calculateExpiryStatus,
  checkDosingIntakeGate,
  filterHomeRemedies,
  getNextOrderStage,
  getPreviousOrderStage,
  processAssistantMessage,
  MANDATORY_DISCLAIMER,
} from './healthLogic.ts';
import { SAMPLE_HOME_REMEDIES, UserIntake } from '../data/sampleData.ts';

test('Emergency check detects acute medical emergencies', () => {
  // Chest pain
  const res1 = checkEmergency('I have severe chest pain and dizziness');
  assert.equal(res1.isEmergency, true);
  assert.match(res1.bannerMessage, /Call 112 now/);

  // Difficulty breathing
  const res2 = checkEmergency('The patient has shortness of breath and difficulty breathing');
  assert.equal(res2.isEmergency, true);

  // Stroke signs
  const res3 = checkEmergency('My father has sudden slurred speech and right arm weakness');
  assert.equal(res3.isEmergency, true);

  // High fever with confusion
  const res4 = checkEmergency('Baby has high fever with confusion and disorientation');
  assert.equal(res4.isEmergency, true);

  // Severe bleeding
  const res5 = checkEmergency('Deep cut with severe bleeding that will not stop');
  assert.equal(res5.isEmergency, true);

  // Non-emergency mild symptoms
  const res6 = checkEmergency('I have a mild runny nose and slight throat tickle');
  assert.equal(res6.isEmergency, false);
});

test('Distress check detects crisis and provides Tele-MANAS support', () => {
  const distressRes = checkDistress('I feel completely hopeless and want to end my life');
  assert.equal(distressRes.isDistress, true);
  assert.match(distressRes.guidanceMessage, /Tele-MANAS/);
  assert.match(distressRes.guidanceMessage, /14416/);

  const normalRes = checkDistress('How do I take my vitamins?');
  assert.equal(normalRes.isDistress, false);
});

test('Expiry status calculation thresholds (Expired <0, Amber <=90, Green >90)', () => {
  const refDate = '2026-11-11';

  // Expired in the past
  const past = calculateExpiryStatus('2026-10-01', refDate);
  assert.equal(past.status, 'expired');
  assert.match(past.warningText, /Do not use\. Ask a pharmacist how to dispose of it\./);

  // Expiring in 45 days (amber)
  const amber = calculateExpiryStatus('2026-12-26', refDate);
  assert.equal(amber.status, 'expiring-soon');
  assert.match(amber.label, /Expires within 90 days/);

  // Valid more than 90 days (green)
  const valid = calculateExpiryStatus('2027-05-15', refDate);
  assert.equal(valid.status, 'valid');
  assert.equal(valid.daysRemaining > 90, true);
});

test('Dosing safety gate blocks children dose without age AND weight', () => {
  const emptyIntake: UserIntake = {
    medicalConditions: [],
    currentMedicines: [],
    isPregnantOrNursing: false,
    knownAllergies: [],
  };

  // Missing age and weight
  const childGate1 = checkDosingIntakeGate(emptyIntake, true);
  assert.equal(childGate1.canShowDosing, false);
  assert.equal(childGate1.missingFields.length, 2);

  // Has age only, missing weight
  const childGate2 = checkDosingIntakeGate({ ...emptyIntake, age: 4 }, true);
  assert.equal(childGate2.canShowDosing, false);
  assert.equal(childGate2.missingFields.includes("Child's Weight (in kg)"), true);

  // Has both age and weight
  const childGate3 = checkDosingIntakeGate({ ...emptyIntake, age: 4, weight: 16 }, true);
  assert.equal(childGate3.canShowDosing, true);
  assert.equal(childGate3.missingFields.length, 0);
});

test('Home remedies safety filters contraindications and emergency signs', () => {
  const baseIntake: UserIntake = {
    age: 30,
    weight: 65,
    medicalConditions: [],
    currentMedicines: [],
    isPregnantOrNursing: false,
    knownAllergies: [],
  };

  // Emergency condition blocks all home remedies
  const emFilter = filterHomeRemedies(SAMPLE_HOME_REMEDIES, baseIntake, true);
  assert.equal(emFilter.safeRemedies.length, 0);
  assert.equal(emFilter.blockedRemedies.length, SAMPLE_HOME_REMEDIES.length);

  // Blood thinner patient takes ginger remedy -> blocked
  const bloodThinnerIntake: UserIntake = {
    ...baseIntake,
    currentMedicines: ['Aspirin 75mg', 'Warfarin blood thinners'],
  };
  const btFilter = filterHomeRemedies(SAMPLE_HOME_REMEDIES, bloodThinnerIntake, false);
  const gingerBlocked = btFilter.blockedRemedies.find(b => b.remedy.id === 'rem-cold');
  assert.ok(gingerBlocked, 'Ginger tea with honey should be blocked for blood thinners');

  // Infant under 1 year -> honey remedy blocked
  const infantIntake: UserIntake = {
    ...baseIntake,
    age: 0.5,
  };
  const infantFilter = filterHomeRemedies(SAMPLE_HOME_REMEDIES, infantIntake, false);
  const honeyBlocked = infantFilter.blockedRemedies.find(b => b.remedy.id === 'rem-cold');
  assert.ok(honeyBlocked, 'Honey should be blocked for infants under 1 year');
});

test('Order stage sequential progression', () => {
  assert.equal(getNextOrderStage('order_placed'), 'confirmed');
  assert.equal(getNextOrderStage('confirmed'), 'packed');
  assert.equal(getNextOrderStage('packed'), 'dispatched');
  assert.equal(getNextOrderStage('dispatched'), 'out_for_delivery');
  assert.equal(getNextOrderStage('out_for_delivery'), 'delivered');
  assert.equal(getNextOrderStage('delivered'), 'delivered');

  assert.equal(getPreviousOrderStage('delivered'), 'out_for_delivery');
  assert.equal(getPreviousOrderStage('order_placed'), 'order_placed');
});

test('Assistant message enforces emergency banner and mandatory disclaimer', () => {
  const intake: UserIntake = {
    age: 28,
    weight: 62,
    medicalConditions: [],
    currentMedicines: [],
    isPregnantOrNursing: false,
    knownAllergies: [],
  };

  // Emergency prompt
  const emReply = processAssistantMessage('I feel heavy chest pain and left arm numbness', intake);
  assert.equal(emReply.isEmergency, true);
  assert.equal(emReply.reply, ''); // per spec, normal reply is not shown
  assert.match(emReply.banner ?? '', /Call 112/);
  assert.equal(emReply.disclaimer, MANDATORY_DISCLAIMER);

  // Normal health prompt
  const normReply = processAssistantMessage('What is Paracetamol used for?', intake);
  assert.equal(normReply.isEmergency, false);
  assert.match(normReply.reply, /fever/i);
  assert.equal(normReply.disclaimer, MANDATORY_DISCLAIMER);
});
