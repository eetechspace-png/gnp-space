export const mockStudent = {
  id: "STD-2023-8942",
  firstName: "Eleanor",
  lastName: "Vance",
  email: "e.vance@university.edu",
  major: "Computer Science",
  minor: "Mathematics",
  year: "Junior",
  gpa: 3.84,
  creditsCompleted: 86,
  advisor: "Dr. Robert Montague",
  enrollmentStatus: "Active",
};

export const mockCourses = [
  {
    id: "CS-301",
    name: "Data Structures and Algorithms",
    instructor: "Dr. Alan Turing",
    credits: 4,
    schedule: "Mon, Wed 10:00 AM - 11:30 AM",
    location: "Science Building, Rm 402",
    grade: "A",
    status: "In Progress",
    progress: 75
  },
  {
    id: "CS-350",
    name: "Operating Systems",
    instructor: "Prof. Grace Hopper",
    credits: 4,
    schedule: "Tue, Thu 1:00 PM - 2:30 PM",
    location: "Engineering Center, Rm 105",
    grade: "B+",
    status: "In Progress",
    progress: 68
  },
  {
    id: "MATH-240",
    name: "Linear Algebra",
    instructor: "Dr. John von Neumann",
    credits: 3,
    schedule: "Mon, Wed, Fri 9:00 AM - 9:50 AM",
    location: "Math Pavilion, Rm 201",
    grade: "A-",
    status: "In Progress",
    progress: 82
  },
  {
    id: "ENG-201",
    name: "Technical Writing",
    instructor: "Dr. Virginia Woolf",
    credits: 3,
    schedule: "Tue, Thu 3:00 PM - 4:15 PM",
    location: "Humanities Wing, Rm 310",
    grade: "A",
    status: "In Progress",
    progress: 90
  }
];

export const mockRecentActivity = [
  { id: 1, type: "assignment", title: "OS Midterm Project submitted", date: "2 days ago", course: "CS-350" },
  { id: 2, type: "grade", title: "Grade posted: Linear Algebra Quiz 3", date: "4 days ago", course: "MATH-240" },
  { id: 3, type: "system", title: "Spring 2024 Registration is open", date: "1 week ago", course: "System" },
];

export const mockDeadlines = [
  { id: 1, title: "Data Structures Problem Set 5", date: "Tomorrow, 11:59 PM", course: "CS-301" },
  { id: 2, title: "Technical Writing Draft", date: "Friday, 5:00 PM", course: "ENG-201" },
  { id: 3, title: "OS Memory Management Lab", date: "Next Tuesday, 11:59 PM", course: "CS-350" }
];

export const mockGpaHistory = [
  { semester: "Fall 2021", gpa: 3.6 },
  { semester: "Spring 2022", gpa: 3.75 },
  { semester: "Fall 2022", gpa: 3.82 },
  { semester: "Spring 2023", gpa: 3.9 },
  { semester: "Fall 2023", gpa: 3.84 },
];

export const mockPastGrades = [
  { semester: "Spring 2023", courses: [
    { code: "CS-201", name: "Introduction to Programming", grade: "A", credits: 4 },
    { code: "MATH-150", name: "Calculus I", grade: "A-", credits: 4 },
    { code: "PHYS-101", name: "Physics for Engineers", grade: "B+", credits: 4 },
    { code: "HIST-110", name: "World History", grade: "A", credits: 3 },
  ]},
  { semester: "Fall 2022", courses: [
    { code: "ENG-101", name: "English Composition", grade: "A", credits: 3 },
    { code: "CS-100", name: "Computer Science Principles", grade: "A", credits: 3 },
    { code: "ECON-101", name: "Microeconomics", grade: "B", credits: 3 },
    { code: "ART-105", name: "Art History", grade: "A-", credits: 3 },
  ]}
];
