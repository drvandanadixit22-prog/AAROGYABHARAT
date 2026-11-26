import test from 'node:test';
import assert from 'node:assert/strict';
import { 
  getSpecialtyDetails, 
  translateTimeSlot, 
  translateQualification, 
  translateLanguages 
} from './specialtyTranslations.ts';

test('getSpecialtyDetails returns Sanskrit for oncology and immunology', () => {
  const oncoSa = getSpecialtyDetails('oncology', 'sa', 'Oncologist', 'Cancer');
  assert.match(oncoSa.name, /अर्बुदरोग-चिकित्सा/);
  assert.match(oncoSa.name, /Oncologist/);

  const immunoSa = getSpecialtyDetails('allergy-immunology', 'sa', 'Immunologist', 'Immunity');
  assert.match(immunoSa.name, /व्याधिक्षमत्व-चिकित्सा/);
  assert.match(immunoSa.name, /Immunologist/);
});

test('getSpecialtyDetails returns Hindi for oncology and immunology', () => {
  const oncoHi = getSpecialtyDetails('oncology', 'hi', 'Oncologist', 'Cancer');
  assert.match(oncoHi.name, /कैंसर एवं अर्बुद रोग विशेषज्ञ/);

  const immunoHi = getSpecialtyDetails('allergy-immunology', 'hi', 'Immunologist', 'Immunity');
  assert.match(immunoHi.name, /एलर्जी एवं रोग प्रतिरोधक विशेषज्ञ/);
});

test('translateTimeSlot translates Today/Tomorrow while preserving digits', () => {
  const slotSa = translateTimeSlot('Today, 2:30 PM', 'sa');
  assert.equal(slotSa, 'अद्य, 2:30 PM');

  const slotHi = translateTimeSlot('Tomorrow, 10:30 AM', 'hi');
  assert.equal(slotHi, 'कल, 10:30 AM');
});

test('translateQualification translates specialty names while keeping degrees', () => {
  const qualSa = translateQualification('MBBS, MD (General Medicine)', 'sa');
  assert.equal(qualSa, 'MBBS, MD (सामान्य-चिकित्सा)');

  const qualHi = translateQualification('MBBS, MD, DM (Cardiology)', 'hi');
  assert.equal(qualHi, 'MBBS, MD, DM (हृदय रोग)');
});

test('translateLanguages translates spoken languages', () => {
  const langsSa = translateLanguages(['English', 'Hindi', 'Marathi'], 'sa');
  assert.equal(langsSa, 'आङ्ग्लम्, हिन्दी, मराठी');

  const langsHi = translateLanguages(['English', 'Hindi'], 'hi');
  assert.equal(langsHi, 'अंग्रेज़ी, हिन्दी');
});
