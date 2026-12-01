// JSONPlaceholder is a free test API. We fetch 12 records and match each one with a
// college-style announcement. Swap the URL and mapping when ECC has a real feed.
const URL = 'https://jsonplaceholder.typicode.com/posts?_limit=12';

const CONTENT = [
  { category: 'Academic', author: 'Office of the Registrar', title: 'Final Exam Schedule Released',
    summary: 'The final examination timetable is now available online.',
    body: "The final examination timetable for this semester is now available. Check your exam dates, times and venues, and report any clashes to the Registrar's Office within five working days." },
  { category: 'Finance', author: 'Bursary Office', title: 'Tuition Payment Deadline Extended',
    summary: 'Students now have until Friday to settle outstanding fees.',
    body: 'The deadline for tuition payments has been extended to this Friday at 4:00 p.m. Payments can be made at the Bursary or through the online portal. Late payments may affect course registration.' },
  { category: 'Events', author: 'Career Services', title: 'Annual Career Fair Welcomes 40 Employers',
    summary: 'Meet recruiters from local and regional companies on campus.',
    body: 'The annual Career Fair takes place in the main auditorium next week. More than 40 employers will be attending. Bring printed copies of your résumé and dress professionally.' },
  { category: 'Library', author: 'College Library', title: 'Extended Library Hours During Exams',
    summary: 'The library will stay open until midnight on weekdays.',
    body: 'To support students during the examination period, the library will remain open until midnight from Monday to Friday. Study rooms can be reserved at the front desk up to two days in advance.' },
  { category: 'Campus', author: 'IT Services', title: 'Campus Wi-Fi Maintenance on Saturday',
    summary: 'Wireless access will be unavailable for several hours.',
    body: 'IT Services will carry out scheduled maintenance on the campus wireless network this Saturday from 6:00 a.m. to 12:00 p.m. Wired computer labs will not be affected.' },
  { category: 'Academic', author: 'Office of the Registrar', title: 'Course Registration Opens Monday',
    summary: 'Register early to secure your preferred classes and times.',
    body: 'Registration for next semester opens Monday at 8:00 a.m. Meet with your academic advisor before registering to confirm prerequisites. Registration closes in two weeks.' },
  { category: 'Careers', author: 'Career Services', title: 'Internship Applications Now Open',
    summary: 'Summer placements are available in several industries.',
    body: 'Applications for summer internships are now open to second-year students. Submit your résumé and a short cover letter through Career Services before the closing date.' },
  { category: 'Events', author: 'Student Council', title: 'Student Council Nominations Welcome',
    summary: 'Nominate yourself or a classmate for a leadership role.',
    body: 'The Student Council is accepting nominations for the new academic year. Forms are available at the Student Affairs Office. All full-time students in good standing are eligible.' },
  { category: 'Finance', author: 'Financial Aid Office', title: 'Scholarship Applications Due Soon',
    summary: 'Do not miss the deadline for bursaries and scholarships.',
    body: 'Applications for merit scholarships and need-based bursaries close at the end of this month. Late submissions cannot be considered. Visit the Financial Aid Office for assistance.' },
  { category: 'Campus', author: 'Student Affairs', title: 'New Student Wellness Centre Now Open',
    summary: 'Free counselling and wellness resources for all students.',
    body: 'The new Student Wellness Centre is open on the ground floor of the Student Union building. Confidential counselling, stress-management workshops and health information are available at no cost.' },
  { category: 'Academic', author: 'Learning Support Unit', title: 'Tutoring Sessions Start Next Week',
    summary: 'Free peer tutoring for maths, writing and computing.',
    body: 'Free tutoring sessions begin next week in the Learning Commons. Tutors are available for mathematics, academic writing and introductory computing. No appointment is needed.' },
  { category: 'Events', author: 'Office of the Registrar', title: 'Graduation Rehearsal and Gown Collection',
    summary: 'Graduating students must attend the rehearsal.',
    body: 'Graduating students should collect their gowns and attend the rehearsal on the main field on Thursday at 2:00 p.m. Guest tickets will be distributed at the rehearsal.' },
];

const pad = (n) => String(n).padStart(2, '0');

// Returns an array of announcements, newest first. Throws an Error with a friendly message if it fails.
export async function fetchAnnouncements() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  let response;
  try {
    response = await fetch(URL, { signal: controller.signal });
  } catch (error) {
    if (error && error.name === 'AbortError') {
      throw new Error('The request timed out. Check your connection and try again.');
    }
    throw new Error('Could not reach the announcement server. Check your internet connection and try again.');
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    throw new Error('The server returned an error (status ' + response.status + '). Please try again later.');
  }

  const posts = await response.json();
  if (!Array.isArray(posts)) {
    throw new Error('The server sent data in an unexpected format.');
  }

  return posts.slice(0, CONTENT.length).map((post, index) => {
    const d = new Date();
    d.setDate(d.getDate() - index * 2); // each one is 2 days older than the last
    return {
      id: String(post.id),
      ...CONTENT[index],
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    };
  });
}