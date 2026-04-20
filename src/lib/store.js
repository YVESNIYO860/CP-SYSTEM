// Mock seed data for the UR CP System
export const SEED_DATA = {
  colleges: [
    { id: 'c1', name: 'College of Science and Technology', abbr: 'CST', createdAt: '2024-01-10' },
    { id: 'c2', name: 'College of Business and Economics', abbr: 'CBE', createdAt: '2024-01-10' },
    { id: 'c3', name: 'College of Education', abbr: 'CE', createdAt: '2024-01-10' },
    { id: 'c4', name: 'College of Medicine and Health Sciences', abbr: 'CMHS', createdAt: '2024-01-10' },
  ],
  departments: [
    { id: 'd1', name: 'Computer Science', collegeId: 'c1', createdAt: '2024-01-15' },
    { id: 'd2', name: 'Electrical Engineering', collegeId: 'c1', createdAt: '2024-01-15' },
    { id: 'd3', name: 'Information Technology', collegeId: 'c1', createdAt: '2024-01-15' },
    { id: 'd4', name: 'Business Administration', collegeId: 'c2', createdAt: '2024-01-15' },
    { id: 'd5', name: 'Economics', collegeId: 'c2', createdAt: '2024-01-15' },
    { id: 'd6', name: 'Education Sciences', collegeId: 'c3', createdAt: '2024-01-15' },
    { id: 'd7', name: 'Medicine', collegeId: 'c4', createdAt: '2024-01-15' },
    { id: 'd8', name: 'Nursing', collegeId: 'c4', createdAt: '2024-01-15' },
  ],
  classes: [],
  users: [
    {
      id: 'u1',
      name: 'System Administrator',
      email: 'admin@ur.ac.rw',
      password: 'Admin@2024',
      role: 'ADMIN',
      phone: '+250 788 000 001',
      createdAt: '2024-01-01',
      avatar: null,
    },
    {
      id: 'builder_01',
      name: 'System Builder',
      email: 'yvesniyonkuru2022@gmail.com',
      password: 'UR-Master-2026',
      role: 'SYSTEM_BUILDER',
      createdAt: '2024-04-18',
    }
  ],
  announcements: [
    {
      id: 'a1',
      title: 'Welcome to the New CP System',
      body: 'Dear Class Representatives, welcome to the new UR CP Management System. Please complete your profile information and verify your class assignment.',
      authorId: 'u1',
      createdAt: '2024-03-01T09:00:00Z',
      priority: 'high',
    },
    {
      id: 'a2',
      title: 'Semester 2 Registration Reminder',
      body: 'All CPs are reminded to assist their classmates during the Semester 2 registration period starting April 15, 2024. Please coordinate with your respective department coordinators.',
      authorId: 'u1',
      createdAt: '2024-03-15T10:30:00Z',
      priority: 'medium',
    },
    {
      id: 'a3',
      title: 'CP Meeting Scheduled',
      body: 'There will be a mandatory meeting for all Class Representatives on April 20, 2024 at 2:00 PM in the Main Assembly Hall, Huye Campus.',
      authorId: 'u1',
      createdAt: '2024-04-01T08:00:00Z',
      priority: 'high',
    },
  ],
  reports: [
    {
      id: 'r1',
      title: 'Lab Facilities Issue Report',
      body: 'The computer lab in Block C has 8 machines that are not functioning. Students are unable to complete their practicals.',
      authorId: 'u2',
      createdAt: '2024-03-10T14:20:00Z',
      status: 'reviewed',
    },
    {
      id: 'r2',
      title: 'Missing Lecturer Coverage',
      body: 'Our Algorithms lecturer has been absent for 3 consecutive weeks. We request a replacement or substitute.',
      authorId: 'u3',
      createdAt: '2024-03-22T11:00:00Z',
      status: 'pending',
    },
  ],
  messages: [
    {
      id: 'm1',
      senderId: 'u1',
      text: 'Welcome to the UR CP Community Group! This is our official channel for real-time coordination.',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
      isOfficial: true
    },
    {
      id: 'm2',
      senderId: 'u2',
      text: 'Thank you Admin! This will make our work much easier.',
      createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      isOfficial: false
    }
  ],
};

const STORAGE_KEYS = {
  colleges: 'ur_cp_colleges',
  departments: 'ur_cp_departments',
  classes: 'ur_cp_classes',
  users: 'ur_cp_users',
  announcements: 'ur_cp_announcements',
  reports: 'ur_cp_reports',
  messages: 'ur_cp_messages',
  systemNotifications: 'ur_cp_sys_notif',
  systemLogs: 'ur_cp_system_logs',
  lastSeenMessage: 'ur_cp_last_seen',
  bookingHistory: 'ur_cp_booking_history',
  initialized: 'ur_cp_initialized_v4_prod',
};

// Generate realistic booking history for last 30 days
function generateSeedHistory() {
  const history = [];
  const classIds = ['cl1','cl2','cl3','cl4','cl5','cl6','cl7','cl8','cl9','cl10'];
  const userIds = ['u2','u3','u4','u5'];
  const classNames = {
    cl1:'CS Year 1 Group A', cl2:'CS Year 1 Group B', cl3:'CS Year 2 Group A',
    cl4:'CS Year 3 Group A', cl5:'EE Year 1 Group A', cl6:'EE Year 2 Group A',
    cl7:'IT Year 1 Group A', cl8:'IT Year 2 Group A', cl9:'BA Year 1 Group A', cl10:'BA Year 2 Group A'
  };
  const cpNames = { u2:'Alice Uwimana', u3:'Bob Nkurunziza', u4:'Claire Mukamana', u5:'David Habimana' };
  // Simulate ~3-6 bookings per day over 30 days
  for (let d = 30; d >= 1; d--) {
    const date = new Date();
    date.setDate(date.getDate() - d);
    const dateStr = date.toISOString().split('T')[0];
    // Skip Sundays
    if (date.getDay() === 0) continue;
    const numBookings = Math.floor(Math.random() * 4) + 2;
    const usedClasses = new Set();
    for (let i = 0; i < numBookings; i++) {
      const classId = classIds[Math.floor(Math.random() * classIds.length)];
      if (usedClasses.has(classId)) continue;
      usedClasses.add(classId);
      const userId = userIds[Math.floor(Math.random() * userIds.length)];
      history.push({
        id: `h_${d}_${i}`,
        classId,
        userId,
        className: classNames[classId] || classId,
        cpName: cpNames[userId] || userId,
        date: dateStr,
        startTime: '08:00 AM',
        endTime: '12:00 PM',
        bookedAt: date.toISOString()
      });
    }
  }
  return history;
}

export function initializeStorage() {
  const isInitialized = localStorage.getItem(STORAGE_KEYS.initialized);
  const existingClasses = getStore('classes');
  const existingUsers = getStore('users');

  // If not initialized OR if the core data is missing/empty, seed it
  if (!isInitialized || existingClasses.length === 0 || existingUsers.length === 0) {
    localStorage.setItem(STORAGE_KEYS.colleges, JSON.stringify(SEED_DATA.colleges));
    localStorage.setItem(STORAGE_KEYS.departments, JSON.stringify(SEED_DATA.departments));
    localStorage.setItem(STORAGE_KEYS.classes, JSON.stringify(SEED_DATA.classes));
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(SEED_DATA.users));
    localStorage.setItem(STORAGE_KEYS.announcements, JSON.stringify(SEED_DATA.announcements));
    localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(SEED_DATA.reports));
    localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.systemNotifications, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.systemLogs, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.bookingHistory, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.initialized, 'true');
  }
}

export function getStore(key) {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS[key]) || '[]');
  } catch {
    return [];
  }
}

export function setStore(key, data) {
  localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(data));
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
