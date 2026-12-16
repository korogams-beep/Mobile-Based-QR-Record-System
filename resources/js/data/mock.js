// mock.js — dummy data for frontend phase only
// Shapes match SPEC.md section 6

// ─── Demo accounts (frontend phase only) ─────────────────────────────────────
// Replace with real authentication when the backend is built.
// NEVER use real credentials here.
export const demoAccounts = [
  { username: 'staff1',  password: 'demo1234', role: 'staff', name: 'Field Staff' },
  { username: 'admin1',  password: 'demo1234', role: 'admin', name: 'Administrator' },
]

export const barangays = [
  'Barangay 1 - Poblacion',
  'Barangay 2 - Uno',
  'Barangay 3 - Dos',
  'Bagong Silang',
  'Dela Paz',
  'San Isidro',
  'Pulo',
  'Sala',
]

export const programs = [
  { id: 1, name: 'DOLE TUPAD', max_claims_per_year: 1 },
  { id: 2, name: 'DSWD SLP', max_claims_per_year: 2 },
  { id: 3, name: 'Kabuhayan Grant', max_claims_per_year: 1 },
]

export const beneficiaries = [
  {
    id: 1,
    full_name: 'Maria Santos',
    birthdate: '1988-04-12',
    sex: 'Female',
    barangay: 'Bagong Silang',
    contact_number: '09171234567',
    program: 'DOLE TUPAD',
    livelihood_type: 'Sari-sari Store',
    status: 'approved',
    qr_token: 'tok-maria-santos-aabbcc',
    requirements: [
      { id: 101, type: 'valid_id', file_url: null, status: 'verified', remarks: null },
      { id: 102, type: 'barangay_clearance', file_url: null, status: 'verified', remarks: null },
      { id: 103, type: 'application_form', file_url: null, status: 'verified', remarks: null },
    ],
    assistance_logs: [
      { id: 201, program: 'DOLE TUPAD', date: '2024-03-10', type: 'Cash', amount: 5000 },
    ],
  },
  {
    id: 2,
    full_name: 'Juan dela Cruz',
    birthdate: '1975-09-22',
    sex: 'Male',
    barangay: 'Dela Paz',
    contact_number: '09209876543',
    program: 'DSWD SLP',
    livelihood_type: 'Fishing',
    status: 'pending',
    qr_token: null,
    requirements: [
      { id: 104, type: 'valid_id', file_url: null, status: 'pending', remarks: null },
      { id: 105, type: 'barangay_clearance', file_url: null, status: 'incomplete', remarks: 'Photo is blurry, please resubmit.' },
      { id: 106, type: 'application_form', file_url: null, status: 'pending', remarks: null },
    ],
    assistance_logs: [],
  },
  {
    id: 3,
    full_name: 'Lorna Reyes',
    birthdate: '1992-01-05',
    sex: 'Female',
    barangay: 'San Isidro',
    contact_number: '09351112233',
    program: 'Kabuhayan Grant',
    livelihood_type: 'Handicrafts',
    status: 'approved',
    qr_token: 'tok-lorna-reyes-ddeeff',
    requirements: [
      { id: 107, type: 'valid_id', file_url: null, status: 'verified', remarks: null },
      { id: 108, type: 'barangay_clearance', file_url: null, status: 'verified', remarks: null },
      { id: 109, type: 'application_form', file_url: null, status: 'verified', remarks: null },
    ],
    assistance_logs: [
      { id: 202, program: 'Kabuhayan Grant', date: '2024-01-15', type: 'Livelihood Kit', amount: 8000 },
    ],
  },
  {
    id: 4,
    full_name: 'Roberto Mendoza',
    birthdate: '1980-07-30',
    sex: 'Male',
    barangay: 'Pulo',
    contact_number: '09664445566',
    program: 'DOLE TUPAD',
    livelihood_type: 'Carpentry',
    status: 'rejected',
    qr_token: null,
    requirements: [
      { id: 110, type: 'valid_id', file_url: null, status: 'rejected', remarks: 'Expired ID. Please submit a valid one.' },
      { id: 111, type: 'barangay_clearance', file_url: null, status: 'verified', remarks: null },
      { id: 112, type: 'application_form', file_url: null, status: 'verified', remarks: null },
    ],
    assistance_logs: [],
  },
  {
    id: 5,
    full_name: 'Carla Bautista',
    birthdate: '1995-11-18',
    sex: 'Female',
    barangay: 'Sala',
    contact_number: '09177778899',
    program: 'DSWD SLP',
    livelihood_type: 'Food Vending',
    status: 'approved',
    qr_token: 'tok-carla-bautista-gghhii',
    requirements: [
      { id: 113, type: 'valid_id', file_url: null, status: 'verified', remarks: null },
      { id: 114, type: 'barangay_clearance', file_url: null, status: 'verified', remarks: null },
      { id: 115, type: 'application_form', file_url: null, status: 'verified', remarks: null },
    ],
    assistance_logs: [
      { id: 203, program: 'DSWD SLP', date: `${new Date().getFullYear()}-02-20`, type: 'Cash', amount: 6000 },
      { id: 204, program: 'DSWD SLP', date: `${new Date().getFullYear()}-06-10`, type: 'Cash', amount: 6000 },
    ],
  },
  {
    id: 6,
    full_name: 'Arnaldo Torres',
    birthdate: '1983-03-14',
    sex: 'Male',
    barangay: 'Barangay 1 - Poblacion',
    contact_number: '09290001122',
    program: 'DOLE TUPAD',
    livelihood_type: 'Welding',
    status: 'pending',
    qr_token: null,
    requirements: [
      { id: 116, type: 'valid_id', file_url: null, status: 'verified', remarks: null },
      { id: 117, type: 'barangay_clearance', file_url: null, status: 'pending', remarks: null },
      { id: 118, type: 'application_form', file_url: null, status: 'pending', remarks: null },
    ],
    assistance_logs: [],
  },
  {
    id: 7,
    full_name: 'Nelia Villanueva',
    birthdate: '1970-12-01',
    sex: 'Female',
    barangay: 'Barangay 2 - Uno',
    contact_number: '09123334455',
    program: 'Kabuhayan Grant',
    livelihood_type: 'Tailoring',
    status: 'approved',
    qr_token: 'tok-nelia-villanueva-jjkkll',
    requirements: [
      { id: 119, type: 'valid_id', file_url: null, status: 'verified', remarks: null },
      { id: 120, type: 'barangay_clearance', file_url: null, status: 'verified', remarks: null },
      { id: 121, type: 'application_form', file_url: null, status: 'verified', remarks: null },
    ],
    assistance_logs: [],
  },
  {
    id: 8,
    full_name: 'Efren Castillo',
    birthdate: '1965-05-25',
    sex: 'Male',
    barangay: 'Barangay 3 - Dos',
    contact_number: '09456677889',
    program: 'DSWD SLP',
    livelihood_type: 'Pig Raising',
    status: 'pending',
    qr_token: null,
    requirements: [
      { id: 122, type: 'valid_id', file_url: null, status: 'incomplete', remarks: 'ID is cut off at the edges.' },
      { id: 123, type: 'barangay_clearance', file_url: null, status: 'pending', remarks: null },
      { id: 124, type: 'application_form', file_url: null, status: 'rejected', remarks: 'Wrong form used. Please use the 2024 version.' },
    ],
    assistance_logs: [],
  },
]

// Lookup by token (for Monitoring/Result page)
export const beneficiaryByToken = {
  'tok-maria-santos-aabbcc':    beneficiaries[0],
  'tok-lorna-reyes-ddeeff':     beneficiaries[2],
  'tok-carla-bautista-gghhii':  beneficiaries[4],
  'tok-nelia-villanueva-jjkkll': beneficiaries[6],
}

// Count how many assistance logs fall in the current calendar year.
function countCurrentYearClaims(logs) {
  const thisYear = new Date().getFullYear()
  return logs.filter((log) => new Date(log.date).getFullYear() === thisYear).length
}

// Returns { eligible, reason, claimsThisYear }
export function getEligibility(beneficiary) {
  const program = programs.find((p) => p.name === beneficiary.program)
  const max = program?.max_claims_per_year ?? 1
  const claimsThisYear = countCurrentYearClaims(beneficiary.assistance_logs)

  const eligible =
    beneficiary.status === 'approved' && claimsThisYear < max

  const reason = eligible
    ? null
    : beneficiary.status !== 'approved'
      ? 'unverified_requirements'
      : 'repeat_claim'

  return { eligible, reason, claimsThisYear }
}

export function getScanResult(token) {
  const beneficiary = beneficiaryByToken[token]
  if (!beneficiary) return null
  const program = programs.find((p) => p.name === beneficiary.program)
  const { eligible, reason, claimsThisYear } = getEligibility(beneficiary)
  return {
    beneficiary,
    eligibility: {
      eligible,
      reason,
      claimsThisYear,
      maxClaimsPerYear: program?.max_claims_per_year ?? 1,
    },
  }
}

// Analytics data
export const analytics = {
  totals: {
    beneficiaries: 8,
    approved: 4,
    pending: 3,
    assistance_amount: 25000,
  },
  per_barangay: [
    { name: 'Bagong Silang', count: 1 },
    { name: 'Dela Paz', count: 1 },
    { name: 'San Isidro', count: 1 },
    { name: 'Pulo', count: 1 },
    { name: 'Sala', count: 1 },
    { name: 'Poblacion', count: 1 },
    { name: 'Brgy 2 - Uno', count: 1 },
    { name: 'Brgy 3 - Dos', count: 1 },
  ],
  per_program: [
    { name: 'DOLE TUPAD', count: 3 },
    { name: 'DSWD SLP', count: 3 },
    { name: 'Kabuhayan Grant', count: 2 },
  ],
  requirement_status: [
    { status: 'verified', count: 14 },
    { status: 'pending', count: 5 },
    { status: 'incomplete', count: 2 },
    { status: 'rejected', count: 3 },
  ],
  trend: [
    { month: 'Jan', amount: 8000 },
    { month: 'Feb', amount: 6000 },
    { month: 'Mar', amount: 5000 },
    { month: 'Apr', amount: 0 },
    { month: 'May', amount: 0 },
    { month: 'Jun', amount: 6000 },
    { month: 'Jul', amount: 0 },
    { month: 'Aug', amount: 0 },
  ],
}

// Staff accounts (for Admin/StaffIndex & Admin/StaffForm)
export const staffAccounts = [
  {
    id: 1,
    name: 'Ana Dizon',
    email: 'ana.dizon@example.com',
    role: 'staff',
    status: 'active',
  },
  {
    id: 2,
    name: 'Paolo Ramos',
    email: 'paolo.ramos@example.com',
    role: 'staff',
    status: 'active',
  },
  {
    id: 3,
    name: 'Grace Mercado',
    email: 'grace.mercado@example.com',
    role: 'staff',
    status: 'disabled',
  },
]

// Assistance & repeat-claim log (for Admin/AssistanceLog)
export const assistanceLogEntries = [
  {
    id: 1,
    beneficiary_name: 'Carla Bautista',
    status: 'repeat_claim',
    details: 'DSWD SLP · blocked at scan · 2026-12-12 · 2 of 2 claims used',
    logged_by: 'Ana Dizon',
    amount: null,
  },
  {
    id: 2,
    beneficiary_name: 'Maria Santos',
    status: 'released',
    details: 'DOLE TUPAD · Cash · 2026-12-14',
    logged_by: 'Paolo Ramos',
    amount: 5000,
  },
  {
    id: 3,
    beneficiary_name: 'Lorna Reyes',
    status: 'released',
    details: 'Kabuhayan Grant · Livelihood Kit · 2026-12-10',
    logged_by: 'Ana Dizon',
    amount: 8000,
  },
  {
    id: 4,
    beneficiary_name: 'Nelia Villanueva',
    status: 'unverified',
    details: 'Kabuhayan Grant · blocked at scan · 2026-12-09',
    logged_by: 'Paolo Ramos',
    amount: null,
  },
]
