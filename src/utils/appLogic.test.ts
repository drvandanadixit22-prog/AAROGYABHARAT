import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_SPECIALTIES,
  SAMPLE_DOCTORS,
  SAMPLE_MEDICINES,
  SAMPLE_HOME_REMEDIES,
} from '../data/sampleData';
import { YOGA_POSES } from '../data/sampleYogaData';
import {
  GUIDED_YOGA_SESSIONS,
  getSessionPoses,
  getSessionTotalSeconds,
  formatDurationMinutesSeconds,
  getNextSequenceIndex,
} from '../data/yogaSessions';
import { ALL_LANGUAGES, getTranslations } from './translations';
import { getSpecialtyDetails, translateQualification, translateTimeSlot } from './specialtyTranslations';
import { getSectionText, fmtText } from './uiSectionTranslations';
import { evaluatePoseKinematics } from './poseKinematics';
import {
  calculateExpiryStatus,
  checkDosingIntakeGate,
  filterHomeRemedies,
  processAssistantMessage,
} from './healthLogic';
import {
  BMI_COUNTRY_STANDARDS,
  evaluateBmiByCountry,
  classifyBloodPressure,
} from './bmiStandards';
import {
  getMedicineUnitPrice,
  calculateCartTotals,
  createMedicineOrder,
  getOrderUiText,
  PARTNER_PHARMACIES,
} from './medicineOrderUtils';

test('doctor directory has 32 specialties and at least 50 unique doctors per specialty', () => {
  assert.equal(ALL_SPECIALTIES.length, 32, 'Expected 32 specialties');
  assert.ok(SAMPLE_DOCTORS.length >= 1600, `Expected >= 1600 doctors, got ${SAMPLE_DOCTORS.length}`);

  const ids = new Set<string>();
  const countBySpec = new Map<string, number>();

  for (const doc of SAMPLE_DOCTORS) {
    assert.ok(!ids.has(doc.id), `Duplicate doctor ID found: ${doc.id}`);
    ids.add(doc.id);
    countBySpec.set(doc.specialtyId, (countBySpec.get(doc.specialtyId) ?? 0) + 1);
  }

  for (const spec of ALL_SPECIALTIES) {
    const count = countBySpec.get(spec.id) ?? 0;
    assert.ok(count >= 50, `Specialty ${spec.id} has only ${count} doctors (expected >= 50)`);
  }
});

test('all 22 languages return distinct native UI dictionaries without unwanted fallback', () => {
  assert.equal(ALL_LANGUAGES.length, 22, 'Expected 22 languages in ALL_LANGUAGES');
  const enT = getTranslations('en');
  const mewT = getTranslations('mew');

  for (const lang of ALL_LANGUAGES) {
    const t = getTranslations(lang.code);
    assert.ok(t.appName.length > 0);
    assert.ok(t.navDoctors.length > 0);
    assert.ok(t.navChildCare.length > 0);
    assert.ok(t.navMedicines.length > 0);
    assert.ok(t.navYoga.length > 0);
    assert.ok(t.navOthers.length > 0);
    assert.ok(t.chatLauncherLabel.length > 0);

    if (lang.code !== 'en') {
      assert.notEqual(
        t.consultHeroTitle,
        enT.consultHeroTitle,
        `Language ${lang.code} fell back to English consultHeroTitle`
      );
    }
    if (lang.code !== 'mew') {
      assert.notEqual(
        t.consultHeroTitle,
        mewT.consultHeroTitle,
        `Language ${lang.code} fell back to Mewari consultHeroTitle`
      );
    }
  }
});

test('all 32 specialties have translated names across major languages without falling back to English', () => {
  const checkedLangs = ['sa', 'hi', 'ur', 'pa', 'mr', 'gu', 'ta', 'te', 'kn', 'ml', 'bn', 'or', 'as', 'mew'];
  for (const lang of checkedLangs) {
    for (const spec of ALL_SPECIALTIES) {
      const details = getSpecialtyDetails(spec.id, lang, spec.name, spec.description);
      assert.ok(details.name.length > 0, `Missing name for ${spec.id} in ${lang}`);
      assert.ok(details.description.length > 0, `Missing description for ${spec.id} in ${lang}`);
      assert.notEqual(
        details.name,
        spec.name,
        `Specialty ${spec.id} in ${lang} fell back directly to English name`
      );
    }
  }

  assert.ok(translateQualification('MBBS, MD (Cardiology)', 'sa').includes('हृदयरोग-चिकित्सा'));
  assert.ok(translateQualification('MBBS, MS (Orthopedic Surgery)', 'ur').includes('ہڈیوں کی سرجری'));
  assert.ok(translateTimeSlot('Today, 2:30 PM', 'sa').startsWith('अद्य'));
  assert.ok(translateTimeSlot('Tomorrow, 10:00 AM', 'ur').startsWith('کل'));
});

test('all 30 yoga poses have clean kinematics, grounded posture heights, and expected anatomical vectors', () => {
  assert.equal(YOGA_POSES.length, 30, 'Expected 30 yoga poses');
  const chartNumbers = YOGA_POSES.filter(p => typeof p.chartNumber === 'number').map(p => p.chartNumber);
  assert.equal(chartNumbers.length, 20, 'Expected 20 numbered poses matching wall chart');

  const summaryById = new Map<string, ReturnType<typeof evaluatePoseKinematics>>();

  for (const pose of YOGA_POSES) {
    const k = evaluatePoseKinematics(pose.pose3D);
    summaryById.set(pose.id, k);

    for (const val of [
      k.pelvisWorld.y,
      k.headWorld.y,
      k.leftFootWorld.y,
      k.rightFootWorld.y,
      k.leftHandWorld.y,
      k.rightHandWorld.y,
      k.minLowestPointY,
    ]) {
      assert.ok(Number.isFinite(val), `Non-finite joint coordinate in ${pose.id}`);
    }

    assert.ok(
      k.minLowestPointY >= 0.008,
      `Pose ${pose.id} clips into or below yoga mat: minLowestPointY=${k.minLowestPointY}`
    );
  }

  const dist3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) =>
    Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

  // Standing vertical & mat grounding checks
  for (const standingId of ['tadasana', 'vrikshasana', 'trikonasana', 'virabhadrasana1']) {
    const k = summaryById.get(standingId)!;
    assert.ok(k.headWorld.y > k.pelvisWorld.y + 0.35, `${standingId} head should be well above pelvis`);
    const minFootY = Math.min(k.leftFootWorld.y, k.rightFootWorld.y);
    assert.ok(minFootY >= 0.008 && minFootY <= 0.04, `${standingId} planted foot should rest flush on mat (${minFootY})`);
  }

  // Vrikshasana Anjali mudra palms together at heart/chest
  const vriksha = summaryById.get('vrikshasana')!;
  assert.ok(
    dist3(vriksha.leftPalmWorld, vriksha.rightPalmWorld) < 0.06,
    'Vrikshasana palms should meet at heart center'
  );

  // Dhanurasana hands clasping ankles
  const dhanur = summaryById.get('dhanurasana')!;
  assert.ok(
    dist3(dhanur.leftPalmWorld, dhanur.leftAnkleWorld) < 0.06 &&
      dist3(dhanur.rightPalmWorld, dhanur.rightAnkleWorld) < 0.06,
    'Dhanurasana hands must clasp left & right ankles'
  );

  // Ustrasana hands clasping outer heels
  const ustra = summaryById.get('ustrasana')!;
  assert.ok(
    dist3(ustra.leftPalmWorld, ustra.leftHeelWorld) < 0.06 &&
      dist3(ustra.rightPalmWorld, ustra.rightHeelWorld) < 0.06,
    'Ustrasana hands must clasp heels'
  );

  // Chakrasana & Adho Mukha: all 4 limbs grounded cleanly on mat
  for (const bridgeId of ['chakrasana', 'adho-mukha']) {
    const k = summaryById.get(bridgeId)!;
    assert.ok(
      k.leftPalmWorld.y <= 0.06 && k.rightPalmWorld.y <= 0.06,
      `${bridgeId} palms must be grounded on mat (L=${k.leftPalmWorld.y}, R=${k.rightPalmWorld.y})`
    );
    assert.ok(
      k.leftFootWorld.y <= 0.06 && k.rightFootWorld.y <= 0.06,
      `${bridgeId} feet must be grounded on mat (L=${k.leftFootWorld.y}, R=${k.rightFootWorld.y})`
    );
  }

  // Supine checks
  const shavasana = summaryById.get('shavasana')!;
  assert.ok(shavasana.chestNormalWorld.y > 0.85, `Shavasana chest must face sky (y=${shavasana.chestNormalWorld.y})`);
  assert.ok(Math.abs(shavasana.headWorld.y - shavasana.leftFootWorld.y) < 0.35, 'Shavasana body must lie flat horizontally');

  const sarvangasana = summaryById.get('sarvangasana')!;
  assert.ok(
    sarvangasana.leftFootWorld.y > sarvangasana.pelvisWorld.y + 0.55,
    `Sarvangasana feet must extend above pelvis (foot=${sarvangasana.leftFootWorld.y}, pelvis=${sarvangasana.pelvisWorld.y})`
  );

  const halasana = summaryById.get('halasana')!;
  assert.ok(
    halasana.leftFootWorld.z < halasana.headWorld.z,
    `Halasana feet must reach behind head (footZ=${halasana.leftFootWorld.z}, headZ=${halasana.headWorld.z})`
  );

  // Prone Cobra checks (chest lifted + palms pressed on mat)
  const bhujangasana = summaryById.get('bhujangasana')!;
  assert.ok(bhujangasana.headWorld.y > bhujangasana.pelvisWorld.y + 0.25, 'Bhujangasana head should lift above pelvis');
  assert.ok(bhujangasana.leftPalmWorld.y <= 0.08 && bhujangasana.rightPalmWorld.y <= 0.08, 'Bhujangasana palms should press into mat');
  assert.ok(bhujangasana.chestNormalWorld.y < 0.35, `Bhujangasana chest should face forward/down (y=${bhujangasana.chestNormalWorld.y})`);

  // Inverted V dog check
  const adho = summaryById.get('adho-mukha')!;
  assert.ok(adho.pelvisWorld.y > adho.headWorld.y + 0.15, 'Adho Mukha hips should be higher than head');

  // Weight Loss & Fitness grounded & kinematic checks
  for (const standingWL of ['utkatasana', 'virabhadrasana2', 'malasana']) {
    const k = summaryById.get(standingWL)!;
    assert.ok(k.headWorld.y > k.pelvisWorld.y + 0.30, `${standingWL} head should be above pelvis`);
    assert.ok(
      Math.min(k.leftFootWorld.y, k.rightFootWorld.y) <= 0.08,
      `${standingWL} feet should be grounded near mat`
    );
  }

  const plank = summaryById.get('phalakasana')!;
  assert.ok(
    plank.leftPalmWorld.y <= 0.08 && plank.rightPalmWorld.y <= 0.08,
    `Phalakasana palms should press near mat (L=${plank.leftPalmWorld.y}, R=${plank.rightPalmWorld.y})`
  );
  assert.ok(plank.headWorld.y > plank.pelvisWorld.y, 'Phalakasana shoulders/head should incline above hips');

  const boat = summaryById.get('naukasana')!;
  assert.ok(
    boat.leftFootWorld.y > boat.pelvisWorld.y + 0.18 && boat.headWorld.y > boat.pelvisWorld.y + 0.20,
    `Naukasana heels and head should lift above pelvis in V-balance (foot=${boat.leftFootWorld.y}, pelvis=${boat.pelvisWorld.y})`
  );
});

test('clinical safety gates work for emergencies, distress, dosing, expiry, and home remedies', () => {
  // Emergency 112/108 suppression
  const emerg = processAssistantMessage('I have severe chest pain right now', {
    age: 45,
    weight: 72,
    medicalConditions: [],
    currentMedicines: [],
    isPregnantOrNursing: false,
    knownAllergies: [],
  });
  assert.equal(emerg.isEmergency, true);
  assert.equal(emerg.reply, '');
  assert.ok(emerg.banner?.includes('112'));

  // Distress Tele-MANAS 14416
  const distress = processAssistantMessage('feeling hopeless want to die', {
    age: 22,
    weight: 60,
    medicalConditions: [],
    currentMedicines: [],
    isPregnantOrNursing: false,
    knownAllergies: [],
  });
  assert.equal(distress.isDistress, true);
  assert.ok(distress.reply.includes('14416'));

  // Pediatric dosing gate requires BOTH age and weight
  const missingWeightGate = checkDosingIntakeGate(
    { age: 5, weight: undefined, medicalConditions: [], currentMedicines: [], isPregnantOrNursing: false, knownAllergies: [] },
    true
  );
  assert.equal(missingWeightGate.canShowDosing, false);

  const okGate = checkDosingIntakeGate(
    { age: 5, weight: 18, medicalConditions: [], currentMedicines: [], isPregnantOrNursing: false, knownAllergies: [] },
    true
  );
  assert.equal(okGate.canShowDosing, true);

  // Expiry statuses against reference date 2026-11-11
  assert.equal(calculateExpiryStatus('2026-10-01', '2026-11-11').status, 'expired');
  assert.equal(calculateExpiryStatus('2027-01-15', '2026-11-11').status, 'expiring-soon');
  assert.equal(calculateExpiryStatus('2028-06-01', '2026-11-11').status, 'valid');

  // Home remedy contraindications (infant <1 blocked from honey, blood thinner blocks ginger)
  const infantFiltered = filterHomeRemedies(
    SAMPLE_HOME_REMEDIES,
    { age: 0.5, weight: 7, medicalConditions: [], currentMedicines: ['warfarin'], isPregnantOrNursing: false, knownAllergies: [] },
    false
  );
  assert.ok(infantFiltered.blockedRemedies.length >= 1);

  // Expanded medicines (>= 100 in each type) and home remedies catalogs
  const allopathicCount = SAMPLE_MEDICINES.filter(m => m.type === 'Allopathic').length;
  const ayurvedicCount = SAMPLE_MEDICINES.filter(m => m.type === 'Ayurvedic').length;
  const homeopathicCount = SAMPLE_MEDICINES.filter(m => m.type === 'Homeopathic').length;
  assert.ok(allopathicCount >= 100, `Expected >= 100 Allopathic medicines, got ${allopathicCount}`);
  assert.ok(ayurvedicCount >= 100, `Expected >= 100 Ayurvedic medicines, got ${ayurvedicCount}`);
  assert.ok(homeopathicCount >= 100, `Expected >= 100 Homeopathic medicines, got ${homeopathicCount}`);
  assert.ok(SAMPLE_HOME_REMEDIES.length >= 25, `Expected >= 25 home remedies, got ${SAMPLE_HOME_REMEDIES.length}`);
  const medIds = new Set<string>();
  const medBarcodes = new Set<string>();
  for (const med of SAMPLE_MEDICINES) {
    assert.ok(!medIds.has(med.id), `Duplicate medicine id: ${med.id}`);
    assert.ok(!medBarcodes.has(med.barcode), `Duplicate medicine barcode: ${med.barcode}`);
    medIds.add(med.id);
    medBarcodes.add(med.barcode);
  }
});

test('all 22 languages provide non-empty localized section text packs and preserve script separation', () => {
  const enPack = getSectionText('en');
  const hiPack = getSectionText('hi');

  for (const lang of ALL_LANGUAGES) {
    const pack = getSectionText(lang.code);
    assert.ok(pack.verifiedSpecBadge.length > 0, `Missing verifiedSpecBadge for ${lang.code}`);
    assert.ok(pack.elderlyTitle.length > 0, `Missing elderlyTitle for ${lang.code}`);
    assert.ok(pack.liveLogisticsBadge.length > 0, `Missing liveLogisticsBadge for ${lang.code}`);
    assert.ok(pack.leadershipBadge.length > 0, `Missing leadershipBadge for ${lang.code}`);
    assert.ok(pack.feedbackBadge.length > 0, `Missing feedbackBadge for ${lang.code}`);
    assert.ok(pack.expirySafetyBadge.length > 0, `Missing expirySafetyBadge for ${lang.code}`);
    assert.ok(pack.lightModeLabel.length > 0, `Missing lightModeLabel for ${lang.code}`);
    assert.ok(pack.sortTopRated.length > 0, `Missing sortTopRated for ${lang.code}`);

    if (lang.code !== 'en') {
      assert.notEqual(pack.verifiedSpecBadge, enPack.verifiedSpecBadge, `${lang.code} verifiedSpecBadge fell back to English`);
      assert.notEqual(pack.elderlyTitle, enPack.elderlyTitle, `${lang.code} elderlyTitle fell back to English`);
      assert.notEqual(pack.liveLogisticsBadge, enPack.liveLogisticsBadge, `${lang.code} liveLogisticsBadge fell back to English`);
      assert.notEqual(pack.leadershipBadge, enPack.leadershipBadge, `${lang.code} leadershipBadge fell back to English`);
      assert.notEqual(pack.feedbackBadge, enPack.feedbackBadge, `${lang.code} feedbackBadge fell back to English`);
      assert.notEqual(pack.lightModeLabel, enPack.lightModeLabel, `${lang.code} lightModeLabel fell back to English`);
      assert.notEqual(pack.sortTopRated, enPack.sortTopRated, `${lang.code} sortTopRated fell back to English`);
    }
  }

  // Ensure non-Devanagari scripts (gu, pa, bn, or, as) do not leak Hindi Devanagari for un-overridden fields
  for (const nonDevanagari of ['ur', 'gu', 'pa', 'bn', 'ta', 'te', 'kn', 'ml', 'or', 'as']) {
    const pack = getSectionText(nonDevanagari);
    assert.notEqual(pack.step1Title, hiPack.step1Title, `${nonDevanagari} should not inherit Hindi Devanagari`);
  }

  const formatted = fmtText(hiPack.showingDoctorsFmt, { from: 1, to: 24, total: 1600 });
  assert.ok(formatted.includes('1–24') && formatted.includes('1600'));
});

test('guided yoga sessions and learning details cover all levels, alignment cues, and modifications', () => {
  const requiredSessionIds = [
    'beginner-yoga',
    'morning-yoga',
    'relaxation-yoga',
    'flexibility-mobility',
    'gentle-evening-yoga',
    'weight-loss-fat-burn',
  ];

  for (const id of requiredSessionIds) {
    const session = GUIDED_YOGA_SESSIONS.find(s => s.id === id);
    assert.ok(session, `Missing required guided yoga session: ${id}`);
    const poses = getSessionPoses(session);
    assert.equal(poses.length, session.poseIds.length, `Session ${id} contains unresolved pose IDs`);
    const totalSeconds = getSessionTotalSeconds(session);
    assert.ok(totalSeconds >= 180, `Session ${id} totalSeconds too short: ${totalSeconds}`);
    assert.match(formatDurationMinutesSeconds(totalSeconds), /^\d+:\d{2}$/);
  }

  assert.equal(getNextSequenceIndex(0, 5), 1);
  assert.equal(getNextSequenceIndex(4, 5, true), 0);
  assert.equal(getNextSequenceIndex(4, 5, false), 4);

  const difficulties = new Set<string>();
  for (const pose of YOGA_POSES) {
    difficulties.add(pose.difficulty);
    assert.ok(pose.sanskritName.length > 0, `Missing sanskritName in ${pose.id}`);
    assert.ok(pose.englishName.length > 0, `Missing englishName in ${pose.id}`);
    assert.ok(pose.breathing.length > 0, `Missing breathing in ${pose.id}`);
    assert.ok(pose.steps.length >= 3, `Expected >= 3 steps in ${pose.id}`);
    assert.ok(pose.benefits.length >= 2, `Expected >= 2 benefits in ${pose.id}`);
    assert.ok(pose.alignmentGuidance.length >= 1, `Missing alignmentGuidance in ${pose.id}`);
    assert.ok(pose.modifications.length >= 1, `Missing modifications in ${pose.id}`);
    assert.ok(pose.contraindications.length >= 1, `Missing contraindications in ${pose.id}`);
  }

  for (const lvl of ['Beginner', 'Intermediate', 'Advanced', 'Gentle']) {
    assert.ok(difficulties.has(lvl), `Expected poses at ${lvl} difficulty level`);
  }
});

test('prenatal yoga filtering strictly excludes unsafe prone, supine, inversion, and twist exercises when pregnant', async () => {
  const { getSuggestedPoses, getSuggestedSessions } = await import('../data/yogaSessions');

  const allPoses = getSuggestedPoses(false);
  const prenatalPoses = getSuggestedPoses(true);
  assert.equal(allPoses.length, 30);
  assert.ok(prenatalPoses.length > 0 && prenatalPoses.length < allPoses.length);

  const unsafeIds = new Set([
    'bhujangasana',
    'dhanurasana',
    'paschimottanasana',
    'setu-bandhasana',
    'chakrasana',
    'halasana',
    'sarvangasana',
    'matsyasana',
    'ustrasana',
    'ardha-matsyendrasana',
    'shavasana',
    'adho-mukha',
    'shalabhasana',
    'makarasana',
    'phalakasana',
    'naukasana',
    'pawanmuktasana',
  ]);

  for (const pose of prenatalPoses) {
    assert.equal(pose.pregnancySafe, true, `Unsafe pose leaked into prenatal list: ${pose.id}`);
    assert.ok(!unsafeIds.has(pose.id), `Contraindicated pose ${pose.id} should be excluded during pregnancy`);
    assert.ok(pose.pregnancyNote.length > 0, `Missing pregnancyNote on ${pose.id}`);
  }

  const prenatalSessions = getSuggestedSessions(true);
  assert.ok(prenatalSessions.length >= 2, 'Expected at least 2 prenatal-safe guided sessions');
  const poseMap = new Map(allPoses.map(p => [p.id, p]));
  for (const session of prenatalSessions) {
    assert.equal(session.pregnancySafe, true, `Unsafe session leaked into prenatal suggestions: ${session.id}`);
    for (const pid of session.poseIds) {
      assert.equal(poseMap.get(pid)?.pregnancySafe, true, `Prenatal session ${session.id} references unsafe pose ${pid}`);
    }
  }
});

test('country-specific BMI standards accurately differentiate India ICMR, USA CDC/WHO, Japan JASSO, and BP categories', () => {
  assert.equal(Object.keys(BMI_COUNTRY_STANDARDS).length, 14);

  // 49 kg, 155 cm -> BMI ~ 20.4 kg/m2 (Healthy Normal in both USA and India)
  const us49 = evaluateBmiByCountry(49, 155, 'usa');
  const in49 = evaluateBmiByCountry(49, 155, 'india');
  assert.equal(us49.bmiRounded, '20.4');
  assert.equal(us49.category.key, 'normal');
  assert.equal(in49.category.key, 'normal');

  // 57 kg, 155 cm -> BMI ~ 23.7 kg/m2 (Healthy Normal in USA/UK/Europe, Overweight in India/Singapore)
  const us57 = evaluateBmiByCountry(57, 155, 'usa');
  const in57 = evaluateBmiByCountry(57, 155, 'india');
  const sg57 = evaluateBmiByCountry(57, 155, 'singapore');
  assert.equal(us57.bmiRounded, '23.7');
  assert.equal(us57.category.key, 'normal');
  assert.equal(in57.category.key, 'overweight');
  assert.equal(sg57.category.key, 'overweight');

  // Japan JASSO threshold starts Obesity Class 1 at 25.0
  const jp255 = evaluateBmiByCountry(70, 165, 'japan');
  assert.equal(jp255.bmiRounded, '25.7');
  assert.equal(jp255.category.key, 'obese1');

  // Blood pressure classification
  assert.ok(classifyBloodPressure(116, 74).label.includes('Optimal Normal'));
  assert.ok(classifyBloodPressure(125, 78).label.includes('Elevated'));
  assert.ok(classifyBloodPressure(135, 85).label.includes('Stage 1'));
  assert.ok(classifyBloodPressure(148, 94).label.includes('Stage 2'));
  assert.ok(classifyBloodPressure(185, 95).label.includes('Urgency'));
});

test('Panch Tatva verse and Health AI assistant localize across all 22 languages including Punjabi', () => {
  const nonDevanagariLangs = ['en', 'ur', 'pa', 'gu', 'ta', 'te', 'kn', 'ml', 'bn', 'or', 'as'];
  const hiVerse = getTranslations('hi').verse;
  for (const code of nonDevanagariLangs) {
    const t = getTranslations(code);
    assert.ok(t.verse.length > 10, `Expected non-empty verse for ${code}`);
    assert.notEqual(t.verse, hiVerse, `Language ${code} verse should not fall back to Hindi Devanagari`);
    assert.ok(!/[\u0901-\u0963\u0966-\u097F]/.test(t.verse), `Non-Devanagari language ${code} verse contains Devanagari characters: ${t.verse}`);
  }

  // Punjabi Gurmukhi verse check
  assert.ok(/[\u0A00-\u0A7F]/.test(getTranslations('pa').verse), 'Punjabi verse must use Gurmukhi script');

  const adultIntake = {
    age: 30,
    weight: 68,
    medicalConditions: [],
    currentMedicines: [],
    isPregnantOrNursing: false,
    knownAllergies: [],
  };
  const emptyIntake = {
    medicalConditions: [],
    currentMedicines: [],
    isPregnantOrNursing: false,
    knownAllergies: [],
  };

  const enFallback = processAssistantMessage('hello doctor', adultIntake, 'en');
  for (const lang of ALL_LANGUAGES) {
    // 1. Symptom answer in target language (English keyword + native quick prompt)
    const feverAns = processAssistantMessage('What is Paracetamol used for?', adultIntake, lang.code);
    assert.ok(feverAns.reply.length > 20, `Empty fever reply for ${lang.code}`);
    assert.ok(feverAns.disclaimer.length > 10, `Empty disclaimer for ${lang.code}`);

    // 2. Fallback in target language
    const fb = processAssistantMessage('general wellness question xyz', adultIntake, lang.code);
    if (lang.code !== 'en') {
      assert.notEqual(fb.reply, enFallback.reply, `Assistant fallback for ${lang.code} fell back to English`);
      assert.notEqual(feverAns.reply, processAssistantMessage('What is Paracetamol used for?', adultIntake, 'en').reply);
    }

    // 3. Emergency & pediatric gate
    const em = processAssistantMessage('chest pain', adultIntake, lang.code);
    assert.equal(em.isEmergency, true);
    assert.ok(em.banner?.includes('112'));

    const childGate = processAssistantMessage('paracetamol syrup dose for my child', emptyIntake, lang.code);
    assert.equal(childGate.requiresIntake, true);
  }

  // Punjabi native-script queries should work seamlessly in Gurmukhi
  const paFever = processAssistantMessage('ਪੈਰਾਸੀਟਾਮੋਲ ਕਿਸ ਕੰਮ ਆਉਂਦੀ ਹੈ?', adultIntake, 'pa');
  assert.ok(/[\u0A00-\u0A7F]/.test(paFever.reply), 'Punjabi fever reply must be in Gurmukhi');
  assert.ok(paFever.reply.includes('ਬੁਖਾਰ'), 'Punjabi fever reply should address fever');

  const paEmergency = processAssistantMessage('ਮੈਨੂੰ ਛਾਤੀ ਵਿੱਚ ਤੇਜ਼ ਦਰਦ ਹੋ ਰਿਹਾ ਹੈ', adultIntake, 'pa');
  assert.equal(paEmergency.isEmergency, true);
  assert.ok(/[\u0A00-\u0A7F]/.test(paEmergency.banner ?? ''), 'Punjabi emergency banner must be in Gurmukhi');

  const paChildDose = processAssistantMessage('ਮੇਰੇ ਬੱਚੇ ਲਈ ਪੈਰਾਸੀਟਾਮੋਲ ਸਿਰਪ ਦੀ ਖੁਰਾਕ ਕਿੰਨੀ ਹੈ?', emptyIntake, 'pa');
  assert.equal(paChildDose.requiresIntake, true);
  assert.ok(/[\u0A00-\u0A7F]/.test(paChildDose.reply), 'Punjabi pediatric gate reply must be in Gurmukhi');
});

test('medicine ordering utilities compute deterministic INR prices, cart totals, and valid prototype orders', () => {
  const alloMed = SAMPLE_MEDICINES.find(m => m.type === 'Allopathic')!;
  const ayuMed = SAMPLE_MEDICINES.find(m => m.type === 'Ayurvedic')!;
  const homeoMed = SAMPLE_MEDICINES.find(m => m.type === 'Homeopathic')!;

  const p1 = getMedicineUnitPrice(alloMed);
  assert.equal(p1, getMedicineUnitPrice(alloMed), 'Unit price must be deterministic');
  assert.ok(p1 >= 35 && p1 <= 400);
  assert.ok(getMedicineUnitPrice(ayuMed) >= 50);
  assert.ok(getMedicineUnitPrice(homeoMed) >= 50);

  const lowSubtotalTotals = calculateCartTotals([{ medicine: alloMed, quantity: 1 }]);
  assert.equal(lowSubtotalTotals.totalQuantity, 1);
  assert.equal(lowSubtotalTotals.subtotal, p1);
  assert.equal(lowSubtotalTotals.deliveryFee, p1 >= 199 ? 0 : 25);
  assert.equal(lowSubtotalTotals.totalAmount, p1 + lowSubtotalTotals.deliveryFee);

  const highSubtotalTotals = calculateCartTotals([
    { medicine: alloMed, quantity: 3 },
    { medicine: ayuMed, quantity: 2 },
  ]);
  assert.equal(highSubtotalTotals.totalQuantity, 5);
  assert.equal(highSubtotalTotals.deliveryFee, 0);

  const created = createMedicineOrder({
    items: [
      { medicine: alloMed, quantity: 2 },
      { medicine: ayuMed, quantity: 1 },
    ],
    pharmacyName: PARTNER_PHARMACIES[0],
    deliveryAddress: '14 Chetak Marg, Udaipur 313001',
    recipientName: 'Ameya Dixit',
    now: new Date('2026-11-12T10:30:00'),
  });

  assert.ok(created.id.startsWith('order-'));
  assert.ok(created.orderNumber.startsWith('IND-PHARM-'));
  assert.equal(created.currentStage, 'order_placed');
  assert.equal(created.isDelayed, false);
  assert.equal(created.items.length, 2);
  assert.ok(created.deliveryAddress.includes('Ameya Dixit'));
  assert.ok(created.totalAmount > 0);

  // Order UI localization in Hindi & Punjabi
  assert.ok(/[\u0900-\u097F]/.test(getOrderUiText('hi').orderMedicineBtn));
  assert.ok(/[\u0A00-\u0A7F]/.test(getOrderUiText('pa').orderMedicineBtn));
  assert.ok(/[\u0A00-\u0A7F]/.test(getOrderUiText('pa').trackOrderLiveBtn));
});

test('subscription plans calculate monthly/yearly consultation discounts, annual savings, and localized copy', async () => {
  const {
    SUBSCRIPTION_PLANS,
    buildSubscriptionQrPayload,
    calculateDiscountedFee,
    calculateAnnualSavingsEstimate,
    getYearlyBillingSavingsPercent,
    getSubscriptionUiText,
  } = await import('./subscriptionData');

  assert.equal(SUBSCRIPTION_PLANS.length, 3);
  const individualPlan = SUBSCRIPTION_PLANS.find(p => p.id === 'individual')!;
  const familyPlan = SUBSCRIPTION_PLANS.find(p => p.id === 'family')!;
  const seniorPlan = SUBSCRIPTION_PLANS.find(p => p.id === 'senior')!;
  assert.equal(individualPlan.monthlyPriceInr, 250);
  assert.equal(seniorPlan.monthlyPriceInr, 450);
  assert.equal(familyPlan.monthlyPriceInr, 500);
  assert.equal(individualPlan.yearlyPriceInr, 700);
  assert.equal(seniorPlan.yearlyPriceInr, 900);
  assert.equal(familyPlan.yearlyPriceInr, 1000);
  for (const plan of SUBSCRIPTION_PLANS) {
    assert.ok(plan.monthlyPriceInr <= 1000, `${plan.id} monthly price exceeds 1000`);
    assert.ok(plan.yearlyPriceInr <= 1000, `${plan.id} yearly price exceeds 1000`);
  }
  assert.equal(familyPlan.discountPercent, 45);
  assert.ok(getYearlyBillingSavingsPercent(familyPlan) >= 25);

  const qrPayPayload = buildSubscriptionQrPayload({
    tierId: 'individual',
    billingCycle: 'monthly',
    priceInr: 250,
    discountPercent: 30,
    mode: 'subscribe',
  });
  assert.ok(qrPayPayload.startsWith('upi://pay?'));
  assert.ok(qrPayPayload.includes('am=250'));
  assert.ok(qrPayPayload.includes('cu=INR'));

  const qrPassPayload = buildSubscriptionQrPayload({
    tierId: 'family',
    billingCycle: 'yearly',
    priceInr: 1000,
    discountPercent: 45,
    subscriberName: 'Vandana Dixit',
    mode: 'member-pass',
  });
  assert.ok(qrPassPayload.startsWith('AAROGYABHARAT-PASS|'));
  assert.ok(qrPassPayload.includes('DISCOUNT=45PCT'));

  const noSub = calculateDiscountedFee(600, null);
  assert.equal(noSub.finalFee, 600);
  assert.equal(noSub.discountPercent, 0);

  const withFamilySub = calculateDiscountedFee(600, {
    tierId: 'family',
    billingCycle: 'yearly',
    discountPercent: 45,
    priceInr: familyPlan.yearlyPriceInr,
    activatedAt: '2026-11-18',
    subscriberName: 'Vandana Dixit',
  });
  assert.equal(withFamilySub.originalFee, 600);
  assert.equal(withFamilySub.finalFee, 330);
  assert.equal(withFamilySub.savings, 270);

  const estimate = calculateAnnualSavingsEstimate(12, 600, familyPlan, 'yearly');
  assert.equal(estimate.withoutPlanCost, 7200);
  assert.ok(estimate.breakEvenVisits >= 1);

  const hiUi = getSubscriptionUiText('hi');
  const paUi = getSubscriptionUiText('pa');
  assert.ok(hiUi.reasons.length >= 3);
  assert.ok(/[\u0900-\u097F]/.test(hiUi.whySectionTitle));
  assert.ok(/[\u0A00-\u0A7F]/.test(paUi.whySectionTitle));
});

test('coupons, bank card offers, itemized GST pharmacy bills, and medicine composition helpers work accurately', async () => {
  const { getMedicineComposition, getMedicineDosageForm } = await import('./medicineComposition');
  const { formatPharmacyInvoiceText } = await import('./medicineOrderUtils');

  // Composition & dosage form accuracy across catalog
  const para = SAMPLE_MEDICINES.find(m => m.id === 'med-para-500')!;
  const diclo = SAMPLE_MEDICINES.find(m => m.id === 'med-allo-108')!;
  const vasaka = SAMPLE_MEDICINES.find(m => m.id === 'med-ayur-110')!;
  const calendula = SAMPLE_MEDICINES.find(m => m.id === 'med-hom-110')!;

  assert.equal(getMedicineDosageForm(para), 'tablet');
  assert.equal(getMedicineDosageForm(vasaka), 'syrup');
  assert.equal(getMedicineDosageForm(calendula), 'ointment');
  assert.ok(getMedicineComposition(para).includes('Paracetamol'));
  assert.ok(getMedicineComposition(diclo).includes('Diclofenac Sodium'));
  assert.ok(getMedicineComposition(vasaka).includes('Adhatoda vasica'));
  assert.ok(getMedicineComposition(calendula).includes('Calendula officinalis'));

  // FREEDEL waives ₹25 delivery fee on small single-pack order
  const singlePackTotals = calculateCartTotals([{ medicine: para, quantity: 1 }], {
    couponCode: 'FREEDEL',
  });
  assert.equal(singlePackTotals.deliveryFee, 0);
  assert.equal(singlePackTotals.appliedCouponCode, 'FREEDEL');

  // Stacking AAROGYA15 + HDFC10 on larger cart
  const stackedTotals = calculateCartTotals(
    [
      { medicine: para, quantity: 3 },
      { medicine: vasaka, quantity: 2 },
    ],
    {
      couponCode: 'AAROGYA15',
      bankCardId: 'HDFC10',
    }
  );
  assert.ok(stackedTotals.couponDiscount > 0);
  assert.ok(stackedTotals.bankDiscount > 0);
  assert.equal(stackedTotals.totalDiscount, stackedTotals.couponDiscount + stackedTotals.bankDiscount);
  assert.ok(stackedTotals.cgstAmount > 0 && stackedTotals.sgstAmount > 0);
  assert.equal(stackedTotals.totalAmount, stackedTotals.netMedicinesAmount + stackedTotals.deliveryFee);

  const billedOrder = createMedicineOrder({
    items: [
      { medicine: para, quantity: 3 },
      { medicine: vasaka, quantity: 2 },
    ],
    pharmacyName: PARTNER_PHARMACIES[0],
    deliveryAddress: '24 Fateh Sagar Link Road, Udaipur',
    recipientName: 'Vandana Dixit',
    couponCode: 'AAROGYA15',
    bankCardId: 'HDFC10',
    now: new Date('2026-11-26T12:15:00'),
  });

  assert.ok(billedOrder.invoiceNumber?.startsWith('INV-AB-'));
  assert.ok(billedOrder.gstin && billedOrder.gstin.length >= 10);
  assert.equal(billedOrder.couponCode, 'AAROGYA15');
  assert.ok((billedOrder.discountAmount ?? 0) > 0);
  assert.ok(billedOrder.items.every(it => Boolean(it.composition) && typeof it.lineTotal === 'number'));

  const invoiceText = formatPharmacyInvoiceText(billedOrder);
  assert.ok(invoiceText.includes('AAROGYABHARAT PHARMACY TAX INVOICE'));
  assert.ok(invoiceText.includes(billedOrder.invoiceNumber!));
  assert.ok(invoiceText.includes('AAROGYA15'));
});

test('external ambulance helplines, pregnancy & missed-appointment reminders, and medicine comparison presets work accurately', async () => {
  const {
    EXTERNAL_AMBULANCE_HELPLINES,
    syncPregnancyReminders,
    evaluateMissedStatuses,
    getReminderSummaryCounts,
  } = await import('./privacyAndReminders');
  const {
    MEDICINE_COMPARISON_PRESETS,
    findLowestPriceMedicineId,
  } = await import('./medicineComposition');
  const { getMedicineUnitPrice } = await import('./medicineOrderUtils');

  // External ambulance & emergency numbers present (108, 102 Pregnancy Ambulance, 112)
  const helplineNumbers = EXTERNAL_AMBULANCE_HELPLINES.map(h => h.number);
  assert.ok(helplineNumbers.includes('108'));
  assert.ok(helplineNumbers.includes('102'));
  assert.ok(helplineNumbers.includes('112'));
  const line102 = EXTERNAL_AMBULANCE_HELPLINES.find(h => h.number === '102')!;
  assert.ok(line102.label.includes('Pregnancy Ambulance'));
  assert.ok(!line102.label.toLowerCase().includes('maternal'));

  // Pregnancy mode automatically creates ANC reminders including missed recovery & upcoming checkups
  const refDate = new Date('2026-11-26T10:00:00');
  const pregReminders = syncPregnancyReminders([], true, refDate);
  const summary = getReminderSummaryCounts(pregReminders);
  assert.ok(summary.pregnancyCount >= 2);
  assert.ok(summary.missedCount >= 1);
  assert.ok(summary.upcomingCount >= 1);

  // Past-due upcoming reminders are automatically flagged as missed
  const evaluated = evaluateMissedStatuses(
    [
      {
        id: 'rem-past',
        title: 'Past ANC Checkup',
        category: 'pregnancy',
        specialtyId: 'gynecology',
        specialtyName: 'Obstetrics & Gynecology (OB/GYN)',
        doctorName: 'Dr. Kavita Joshi',
        scheduledDate: '2026-11-24',
        scheduledTime: '10:00 AM',
        status: 'upcoming',
        visitType: 'Clinic Visit',
        notes: 'Routine ANC',
        isPregnancyRelated: true,
      },
    ],
    refDate
  );
  assert.equal(evaluated[0].status, 'missed');

  // Cross-system Medicine Comparison Presets map to valid catalog medicines across Allopathic, Ayurvedic, Homeopathic
  assert.ok(MEDICINE_COMPARISON_PRESETS.length >= 4);
  for (const preset of MEDICINE_COMPARISON_PRESETS) {
    const meds = preset.medicineIds
      .map(id => SAMPLE_MEDICINES.find(m => m.id === id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
    assert.equal(meds.length, 3, `Preset ${preset.id} should resolve all 3 medicines`);
    const types = new Set(meds.map(m => m.type));
    assert.equal(types.size, 3, `Preset ${preset.id} should compare Allopathic, Ayurvedic & Homeopathic`);
    const lowestId = findLowestPriceMedicineId(meds, getMedicineUnitPrice);
    assert.ok(lowestId && preset.medicineIds.includes(lowestId));
  }
});


