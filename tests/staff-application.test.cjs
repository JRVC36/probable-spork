const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const read = (path) => fs.readFileSync(path, 'utf8');
const expectedHeaders = [
  'Received', 'Applicant name', 'Email', 'Phone', 'City', 'State', 'Church',
  'Denomination', 'Pastor name', 'Years involved in church', 'High-school eligibility',
  'Faith journey, experience, and contribution', 'Roles interested in',
  'Preferred age groups', 'Prior camp experience', 'Relevant experience',
  'Certifications held', 'Certification details / expiration dates',
  'First Aid / CPR status', 'Special skills',
  'Willing to lead prayer, worship, and devotionals',
  'Essential functions / accommodation discussion', 'Availability / sessions',
  'Full-time summer commitment', 'Weekend and evening availability',
  'Availability notes', 'Camper scenario response',
  'Reference 1 name / relationship / phone / email',
  'Reference 2 name / relationship / phone / email',
  'Pay and schedule acknowledged',
  'Application accuracy / screening acknowledgment',
  'Electronic signature', 'Signature date', 'Status',
];

test('summer staff form covers application sections and posts to the staff handler', () => {
  const page = read('summer-staff.html');
  for (const name of [
    'applicant_name', 'email', 'phone', 'city', 'state', 'eligibility', 'church',
    'denomination', 'pastor', 'church_years', 'faith_contribution', 'roles',
    'spiritual_leadership', 'age_groups', 'camp_experience', 'experience',
    'certifications', 'certification_details', 'first_aid_cpr_willing', 'skills',
    'essential_functions', 'availability', 'full_time_commitment',
    'weekend_evening', 'availability_notes', 'camper_scenario', 'ref1', 'ref2',
    'pay_acknowledged', 'agreement', 'signature', 'signed_date',
  ]) assert.ok(page.includes(`name="${name}"`), `missing ${name}`);
  for (const removed of ['dob', 'gender', 'address', 'zip', 'medical_concerns', 'emergency_name', 'pastor_contact']) {
    assert.ok(!page.includes(`name="${removed}"`), `sensitive or deferred field remains: ${removed}`);
  }
  assert.ok(page.includes('data-form="staff_application"'));
  assert.ok(page.includes('data-turnstile-action="staff_application"'));
  const lowerSection = page.slice(page.indexOf('<section class="section-flush-top">'));
  assert.ok(lowerSection.includes('class="shell shell-wide"'));
  assert.ok(!lowerSection.includes('<aside>'));
  assert.ok(!lowerSection.includes('class="facts-card"'));
  const involved = read('get-involved.html');
  assert.equal((involved.match(/href="summer-staff\.html"/g) || []).length, 2);
  assert.ok(!involved.includes('mailto:kevin@jrvc.org?subject=Summer%20staff%202027'));
});

test('SCAT job description from Drive is complete and appears before the application', () => {
  const page = read('summer-staff.html');
  const descriptionStart = page.indexOf('id="scat-job-description"');
  const applicationStart = page.indexOf('Your application');
  assert.ok(descriptionStart >= 0 && descriptionStart < applicationStart);
  for (const phrase of [
    'Summer Camp Assistance Team (SCAT) member',
    'Camp Director / Program Manager',
    'one year out of high school',
    'two miles per day',
    'up to 25 pounds',
    '$550', '$600', 'additional $50', '$0.725 per mile',
    'Saturday noon to Sunday noon',
  ]) assert.ok(page.includes(phrase), `missing SCAT job detail: ${phrase}`);
});

test('staff Apps Script routing writes the exact restricted application sheet schema', () => {
  const context = vm.createContext({ console });
  vm.runInContext(read('deploy/apps-script/Code.gs'), context);
  const config = vm.runInContext('FORMS.staff_application', context);
  assert.equal(config.spreadsheetId, '1qf5vBxzHIftKweeqGOFpMSyQR20FnRGdgPHHuYz-8tM');
  assert.equal(config.sheetName, 'Applications');
  assert.deepEqual(Array.from(config.columns, (column) => column.label), expectedHeaders);
  for (const key of ['eligibility', 'spiritual_leadership', 'first_aid_cpr_willing', 'essential_functions', 'full_time_commitment', 'pay_acknowledged', 'ref1', 'ref2']) {
    assert.ok(config.required.includes(key), `missing required handler field ${key}`);
  }
  for (const deferred of ['dob', 'gender', 'address', 'zip', 'medical_concerns', 'emergency_name', 'emergency_phone', 'pastor_contact']) {
    assert.ok(!config.columns.some((column) => column.key === deferred), `deferred field remains in sheet: ${deferred}`);
  }
  assert.match(config.notifyBody({ applicant_name: 'Test', email: 'test@example.com' }), /restricted Applications sheet/);
});
