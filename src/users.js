// Hardcoded users for prototype
// Production would use Supabase Auth

export const DEMO_PASSWORD = 'crystal';

export const MANAGER = {
  id: 'm1',
  name: 'Neha Kapoor',
  username: 'neha',
  role: 'manager'
};

export const EMPLOYEES = [
  { id: 'e1', name: 'Aarav Sharma', username: 'aarav' },
  { id: 'e2', name: 'Diya Patel', username: 'diya' },
  { id: 'e3', name: 'Arjun Reddy', username: 'arjun' },
  { id: 'e4', name: 'Ananya Kumar', username: 'ananya' },
  { id: 'e5', name: 'Vivaan Gupta', username: 'vivaan' },
  { id: 'e6', name: 'Isha Desai', username: 'isha' },
  { id: 'e7', name: 'Aditya Singh', username: 'aditya' },
  { id: 'e8', name: 'Saanvi Mehta', username: 'saanvi' },
  { id: 'e9', name: 'Reyansh Joshi', username: 'reyansh' },
  { id: 'e10', name: 'Myra Kapoor', username: 'myra' },
  { id: 'e11', name: 'Kabir Verma', username: 'kabir' },
  { id: 'e12', name: 'Kiara Nair', username: 'kiara' },
  { id: 'e13', name: 'Ayaan Khan', username: 'ayaan' },
  { id: 'e14', name: 'Riya Agarwal', username: 'riya' },
  { id: 'e15', name: 'Vihaan Pillai', username: 'vihaan' },
  { id: 'e16', name: 'Navya Iyer', username: 'navya' },
  { id: 'e17', name: 'Dhruv Malhotra', username: 'dhruv' },
  { id: 'e18', name: 'Anvi Bose', username: 'anvi' },
  { id: 'e19', name: 'Atharv Pandey', username: 'atharv' },
  { id: 'e20', name: 'Zara Chatterjee', username: 'zara' }
];

export const ALL_USERS = [MANAGER, ...EMPLOYEES];

export function findUser(username) {
  return ALL_USERS.find(u => u.username === username);
}

export function getEmployeeName(employeeId) {
  const emp = EMPLOYEES.find(e => e.id === employeeId);
  return emp ? emp.name : employeeId;
}

export function getFirstName(fullName) {
  return fullName.split(' ')[0];
}
