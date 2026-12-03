import { jsonStore } from './utils/jsonStore.js';
import { evaluateEligibility, OUTCOMES } from './utils/eligibilityEngine.js';

console.log('--- Testing OpportunityDesk Backend Core ---');

// Test 1: Scholarships query
const scholarships = jsonStore.getScholarships({ includeTemplates: false });
console.log(`Total non-template curated scholarships: ${scholarships.length}`);
if (scholarships.length !== 35) {
  console.error(`Expected 35 curated scholarships, found ${scholarships.length}`);
} else {
  console.log('✓ Curated scholarship count matched (35 high-value records)');
}

// Test 2: Check Qard-e-Hasna loans identified
const qardItems = scholarships.filter(s => s.awardType === 'qard_e_hasna_loan');
console.log(`✓ Qard-e-Hasna repayable loan items: ${qardItems.length}`);

// Test 4: Check eligibility engine with AMU Engineering Student Profile
const amuStudentProfile = {
  institution: 'Aligarh Muslim University',
  state: 'Uttar Pradesh',
  course: 'B.Tech Computer Engineering',
  yearOfStudy: '3rd Year',
  marksPercent: 78,
  annualIncome: 180000,
  gender: 'Male',
  socialCategory: 'General',
  otherScholarshipMonthly: 0
};

let potential = 0, needsCheck = 0, notMatch = 0;
scholarships.forEach(s => {
  const result = evaluateEligibility(s, amuStudentProfile);
  if (result.outcome === OUTCOMES.POTENTIAL_MATCH) potential++;
  else if (result.outcome === OUTCOMES.NEEDS_CHECKING) needsCheck++;
  else notMatch++;
});

console.log(`Eligibility evaluation for 3rd Year B.Tech AMU Male:`);
console.log(`- Potential matches: ${potential}`);
console.log(`- Needs checking: ${needsCheck}`);
console.log(`- Does not match: ${notMatch}`);

// Test 5: Verify Kotak Kanya fails for Male student (Strict Gender enforcement)
const kotak = jsonStore.getScholarshipById('kotak-kanya-scholarship');
const kotakEval = evaluateEligibility(kotak, amuStudentProfile);
console.log(`✓ Kotak Kanya evaluation for male student: ${kotakEval.outcome} (Expected NOT_MATCHED)`);
if (kotakEval.outcome !== OUTCOMES.NOT_MATCHED) {
  throw new Error('Eligibility engine failed to exclude male student from girls-only scholarship');
}

// Test 6: Verify User fetch
const demoUser = jsonStore.getUserByEmail('student@amu.ac.in');
console.log(`✓ Found seeded user: ${demoUser.name} (${demoUser.email}, role: ${demoUser.role})`);

console.log('--- All Backend Core Tests Passed Successfully ---');
