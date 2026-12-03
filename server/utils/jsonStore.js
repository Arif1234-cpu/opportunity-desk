import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, '..', 'data', 'database.json');

class JsonStore {
  constructor() {
    this.data = {
      scholarships: [],
      users: [],
      submissions: []
    };
    this.init();
  }

  init() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        this.data = JSON.parse(raw);
      } else {
        this.persist();
      }
    } catch (err) {
      console.error('[JsonStore] Error initializing database:', err);
    }
  }

  persist() {
    try {
      const dir = path.dirname(DATA_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[JsonStore] Error saving database:', err);
    }
  }

  // Scholarships
  getScholarships(filter = {}) {
    let results = [...this.data.scholarships];

    // Exclude reference templates by default unless explicitly requested
    if (!filter.includeTemplates) {
      results = results.filter(s => !s.isTemplate);
    }

    if (filter.category) {
      results = results.filter(s => s.category.toLowerCase().includes(filter.category.toLowerCase()));
    }

    if (filter.awardType) {
      results = results.filter(s => s.awardType === filter.awardType);
    }

    if (filter.status) {
      results = results.filter(s => s.currentStatus.toLowerCase() === filter.status.toLowerCase());
    }

    if (filter.search) {
      const q = filter.search.toLowerCase();
      results = results.filter(s =>
        (s.name && s.name.toLowerCase().includes(q)) ||
        (s.provider && s.provider.toLowerCase().includes(q)) ||
        (s.category && s.category.toLowerCase().includes(q)) ||
        (s.studyLevel && s.studyLevel.toLowerCase().includes(q)) ||
        (s.otherCriteriaExclusions && s.otherCriteriaExclusions.toLowerCase().includes(q))
      );
    }

    if (filter.institution) {
      const inst = filter.institution.toLowerCase();
      results = results.filter(s =>
        s.institutionEligibility && s.institutionEligibility.toLowerCase().includes(inst)
      );
    }

    if (filter.state) {
      const st = filter.state.toLowerCase();
      results = results.filter(s =>
        s.domicileGeography && s.domicileGeography.toLowerCase().includes(st)
      );
    }

    return results;
  }

  getScholarshipById(id) {
    return this.data.scholarships.find(s => s.id === id);
  }

  saveScholarship(scholarship) {
    const index = this.data.scholarships.findIndex(s => s.id === scholarship.id);
    if (index >= 0) {
      this.data.scholarships[index] = {
        ...this.data.scholarships[index],
        ...scholarship,
        updatedAt: new Date().toISOString()
      };
    } else {
      this.data.scholarships.push({
        ...scholarship,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    this.persist();
    return this.getScholarshipById(scholarship.id);
  }

  deleteScholarship(id) {
    const index = this.data.scholarships.findIndex(s => s.id === id);
    if (index >= 0) {
      const removed = this.data.scholarships.splice(index, 1)[0];
      this.persist();
      return removed;
    }
    return null;
  }

  // Users
  getUserByEmail(email) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  getUserById(id) {
    return this.data.users.find(u => u.id === id);
  }

  saveUser(user) {
    const index = this.data.users.findIndex(u => u.id === user.id);
    if (index >= 0) {
      this.data.users[index] = {
        ...this.data.users[index],
        ...user,
        updatedAt: new Date().toISOString()
      };
    } else {
      this.data.users.push({
        ...user,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    this.persist();
    return this.getUserById(user.id);
  }

  // Application tracker for a user
  getUserApplications(userId) {
    const user = this.getUserById(userId);
    return user ? (user.applications || []) : [];
  }

  updateUserApplication(userId, applicationData) {
    const user = this.getUserById(userId);
    if (!user) return null;

    if (!user.applications) user.applications = [];
    const index = user.applications.findIndex(a => a.id === applicationData.id);

    if (index >= 0) {
      user.applications[index] = {
        ...user.applications[index],
        ...applicationData,
        updatedAt: new Date().toISOString()
      };
    } else {
      user.applications.push({
        ...applicationData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }

    this.saveUser(user);
    return user.applications;
  }

  deleteUserApplication(userId, appId) {
    const user = this.getUserById(userId);
    if (!user || !user.applications) return false;

    user.applications = user.applications.filter(a => a.id !== appId);
    this.saveUser(user);
    return true;
  }

  // Submissions
  getSubmissions() {
    return this.data.submissions || [];
  }

  addSubmission(sub) {
    if (!this.data.submissions) this.data.submissions = [];
    const entry = {
      ...sub,
      id: sub.id || 'sub-' + Date.now(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    this.data.submissions.push(entry);
    this.persist();
    return entry;
  }

  updateSubmissionStatus(id, status, notes = '') {
    if (!this.data.submissions) return null;
    const item = this.data.submissions.find(s => s.id === id);
    if (item) {
      item.status = status;
      item.reviewNotes = notes;
      item.reviewedAt = new Date().toISOString();
      this.persist();
      return item;
    }
    return null;
  }
}

export const jsonStore = new JsonStore();
