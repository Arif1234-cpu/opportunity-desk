import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { jsonStore } from './utils/jsonStore.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seedDatabase() {
  console.log('--- Initializing OpportunityDesk Database Seeding ---');

  // 1. Load Initial Scholarships (Supplied PDF Dataset - 47 records)
  const initialPath = path.join(__dirname, 'data', 'initialScholarships.json');
  let initialRecords = [];
  if (fs.existsSync(initialPath)) {
    const raw = fs.readFileSync(initialPath, 'utf-8');
    initialRecords = JSON.parse(raw);
    console.log(`[Seed] Loaded ${initialRecords.length} initial records from supplied dataset.`);
  } else {
    console.warn('[Seed] Warning: initialScholarships.json not found.');
  }

  // 2. Load Expanded Scholarships (NSP, UP State, AMU Funds, Private/Corporate)
  const expandedPath = path.join(__dirname, 'data', 'expandedScholarships.json');
  let expandedRecords = [];
  if (fs.existsSync(expandedPath)) {
    const raw = fs.readFileSync(expandedPath, 'utf-8');
    expandedRecords = JSON.parse(raw);
    console.log(`[Seed] Loaded ${expandedRecords.length} expanded records from research additions.`);
  }

  // 3. Save all into Database Store (Replace scholarships list with curated set)
  const allRecords = [...initialRecords, ...expandedRecords];
  jsonStore.data.scholarships = allRecords;
  jsonStore.persist();
  console.log(`[Seed] Successfully synchronized ${allRecords.length} curated scholarship records.`);

  // 4. Seed Development Admin and Student Accounts if not existing
  const existingAdmin = jsonStore.getUserByEmail('admin@opportunitydesk.edu');
  if (!existingAdmin) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('AdminPass123!', salt);
    jsonStore.saveUser({
      id: 'adm-demo-default',
      name: 'OpportunityDesk Administrator',
      email: 'admin@opportunitydesk.edu',
      passwordHash,
      role: 'admin',
      savedScholarships: [],
      applications: [],
      createdAt: new Date().toISOString()
    });
    console.log('[Seed] Created default dev admin: admin@opportunitydesk.edu / AdminPass123!');
  } else {
    console.log('[Seed] Admin account already exists.');
  }

  const existingStudent = jsonStore.getUserByEmail('student@amu.ac.in');
  if (!existingStudent) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('StudentPass123!', salt);
    jsonStore.saveUser({
      id: 'usr-student-demo',
      name: 'Mohammad Arif Khan',
      email: 'student@amu.ac.in',
      passwordHash,
      role: 'student',
      profile: {
        institution: 'Aligarh Muslim University',
        state: 'Uttar Pradesh',
        course: 'B.Tech',
        branch: 'Computer Engineering',
        yearOfStudy: '3rd Year',
        marksPercent: 82.5,
        annualIncome: 250000,
        gender: 'Male',
        socialCategory: 'General',
        parentOccupation: '',
        otherScholarshipMonthly: 0
      },
      savedScholarships: [
        'aligarh-alumni-association-washington-dc',
        'up-postmatric-scholarship-general-obc-minority'
      ],
      applications: [
        {
          id: 'app-seed-1',
          scholarshipId: 'aligarh-alumni-association-washington-dc',
          scholarshipName: 'Aligarh Alumni Association Washington DC Scholarship',
          status: 'Applied',
          personalNotes: 'Submitted form to Alumni Affairs Committee office with fee receipt and grade card.',
          personalReminderDeadline: '2026-11-20',
          createdAt: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    });
    console.log('[Seed] Created demo student: student@amu.ac.in / StudentPass123!');
  }

  console.log('--- OpportunityDesk Database Seeding Completed Successfully ---');
}

seedDatabase().catch(err => {
  console.error('[Seed Error]:', err);
});
