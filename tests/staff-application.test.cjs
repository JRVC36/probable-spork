const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const read = (path) => fs.readFileSync(path, 'utf8');
const expectedHeaders = [
  'Received', 'Applicant name', 'Date of birth', 'Gender', 'Email', 'Phone',
  'Address', 'City', 'State', 'ZIP', 'Church', 'Denomination', 'Pastor',
  'Pastor contact', 'Years involved in church', 'Faith journey and service motivation',
  'Roles interested in', 'Preferred age groups', 'Prior camp experience',
  'Relevant experience', 'Certifications', 'Special skills',
  'Can walk up to two miles in varied terrain',
  'Can lift up to 25 pounds and participate in physical activities',
  'Medical concerns or accommodations', 'Availability / sessions',
  'Weekend and evening availability', 'Emergency contact name',
  'Emergency contact relationship', 'Emergency contact phone',
  'Reference 1 name / relationship / phone / email',
  'Reference 2 name / relationship / phone / email', 'Personal statement',
  'Agreement accepted', 'Electronic signature', 'Signature date', 'Status',
];

test('summer staff form covers application sections and posts to the staff handler', () => {
  const page = read('summer-staff.html');
  for (const name of [
    'applicant_name', 'dob', 'gender', 'email', 'phone', 'address', 'church',
    'denomination', 'pastor', 'faith_journey', 'roles', 'age_groups',
    'camp_experience', 'experience', 'certifications', 'skills',
    'walk_two_miles', 'lift_25', 'medical_concerns', 'availability',
    'weekend_evening', 'emergency_name', 'emergency_phone', 'ref1', 'ref2',
    'statement', 'agreement', 'signature', 'signed_date',
  ]) assert.ok(page.includes(`name="${name}"`), `missing ${name}`);
  assert.ok(page.includes('data-form="staff_application"'));
  assert.ok(page.includes('data-turnstile-action="staff_application"'));
  const involved = read('get-involved.html');
  assert.equal((involved.match(/href="summer-staff\.html"/g) || []).length, 2);
  assert.ok(!involved.includes('mailto:kevin@jrvc.org?subject=Summer%20staff%202027'));
});

test('staff Apps Script routing writes the exact restricted application sheet schema', () => {
  const context = vm.createContext({ console });
  vm.runInContext(read('deploy/apps-script/Code.gs'), context);
  const config = vm.runInContext('FORMS.staff_application', context);
  assert.equal(config.spreadsheetId, '1qf5vBxzHIftKweeqGOFpMSyQR20FnRGdgPHHuYz-8tM');
  assert.equal(config.sheetName, 'Applications');
  assert.deepEqual(Array.from(config.columns, (column) => column.label), expectedHeaders);
  assert.ok(config.required.includes('ref1'));
  assert.ok(config.required.includes('ref2'));
  assert.match(config.notifyBody({ applicant_name: 'Test', email: 'test@example.com' }), /restricted Applications sheet/);
});
