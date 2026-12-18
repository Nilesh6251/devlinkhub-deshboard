import { id, day } from './database.mjs';

// Isolated sample data. Every total and graph is computed from the same rows as a real event.
export function populateDemo(db, owner) {
  const now = Date.now();
  const date = (offset) => new Date(now + offset * day).toISOString();
  const event = id();
  const base = {
    type: 'Hackathon',
    mode: 'Online',
    location: '',
    capacity: 1800,
    teamSize: 5,
    cover: 0,
    description:
      'Build an original project with your team. Choose a problem that matters to you, create a working prototype and share a link to your project before the closing deadline.',
    published: true,
    closed: false,
    archived: false,
  };
  function add(name, offset, data, key = id()) {
    db.run(
      'INSERT INTO events VALUES(?,?,?,?)',
      key,
      owner,
      JSON.stringify({ ...base, name, ...data }),
      now - offset
    );
  }
  add('HackSphere ' + new Date().getFullYear(), 0, { start: date(-3), end: date(6) }, event);
  add('Design Systems Workshop', 1, {
    type: 'Workshop',
    capacity: 120,
    cover: 1,
    start: date(9),
    end: date(9.1),
    description: 'A hands-on workshop on building a reusable component library.',
  });
  add('DevLink Summit', 2, {
    type: 'Conference',
    capacity: 500,
    cover: 2,
    start: date(35),
    end: date(36),
    mode: 'In person',
    location: 'Bengaluru',
    published: false,
    description: 'Join the developer community for talks and workshops in Bengaluru.',
  });
  const first =
    'Akash Ishita Aditya Kabir Priya Vikram Nisha Aarav Sana Karan Meera Ananya Rohan Neha Aryan Sameer Isha Arjun Dev Sneha Maya Riya Ved Nikhil Diya Aman Ria Harsh Vani'.split(
      ' '
    );
  const last =
    'Kapoor Jain Gupta Sharma Singh Nair Joshi Malik Mehta Das Kumar Agarwal Yadav Patel Rao Bose Sinha Shukla Banerjee Shah Mishra Chawla Bhat Verma Chandra Desai Menon'.split(
      ' '
    );
  const prefix =
    'Pixel Cloud Byte Code Data Neon Astro Meta Hyper Stack Core Logic Flux Alpha Neural Circuit Dev Quantum Infinity Binary'.split(
      ' '
    );
  const suffix =
    'Labs Force Crew Flow Squad Wizards Nexus Minds Ninjas Builders League Coders Sparks Pulse Forge Wave Orbit Guild Storm'.split(
      ' '
    );
  const counts = [
    7, 16, 10, 14, 12, 22, 21, 13, 17, 26, 20, 28, 22, 29, 22, 27, 35, 31, 26, 39, 48, 36, 45, 53,
    47, 58, 69, 55, 62, 72, 84, 71, 58, 79, 95, 89, 103, 117, 98, 112, 137, 126,
  ];
  const teams = [];
  function offsets(amount, counts) {
    const recent = counts.flatMap((n, i) => Array(n).fill(i));
    return [
      ...recent,
      ...Array.from({ length: amount - recent.length }, (_, i) => 14 + Math.floor(i / 12)),
    ].reverse();
  }
  const teamDays = offsets(326, [19, 15, 16, 11, 14, 12, 9, 13, 11, 8, 12, 10, 6, 8]);
  const submissionDays = offsets(218, [16, 14, 8, 12, 10, 9, 5, 8, 6, 8, 5, 4, 6, 3]);
  const midnight = new Date().setUTCHours(0, 0, 0, 0);
  const time = (daysAgo, percent = 0) =>
    Math.floor(midnight - daysAgo * day + percent * (daysAgo ? day : now - midnight));
  for (let i = 0; i < 326; i++) {
    const name = i === 325 ? 'Byte Bandits' : prefix[i % 20] + ' ' + suffix[Math.floor(i / 20)];
    const team = id();
    const submitted = i < 218;
    const created = time(teamDays[i], (i % 10) / 10);
    db.run(
      'INSERT INTO teams VALUES(?,?,?,?,?,?,?,?,?,?)',
      team,
      event,
      name,
      id(),
      created,
      submitted
        ? ['EcoTrack', 'TaskPilot', 'MindMap', 'OpenLearn', 'CodeLens', 'FinFlow'][i % 6] +
            ' ' +
            (i + 1)
        : null,
      submitted ? 'https://example.org/projects/' + i : null,
      submitted ? time(submissionDays[i], (i % 12) / 12) : null,
      i < 146 ? 50 + ((i * 7) % 51) : null,
      null
    );
    teams.push(team);
  }
  let i = 0;
  for (const [index, count] of counts.entries()) {
    const offset = counts.length - 1 - index;
    db.view(event, time(offset), count * (7 + (index % 6)) + index * 4);
    for (let j = 0; j < count; j++, i++) {
      const name =
        offset === 0 && j === count - 1
          ? 'Priya Sharma'
          : first[i % first.length] + ' ' + last[Math.floor(i / first.length) % last.length];
      db.run(
        "INSERT INTO people(id,event,name,email,team,created,checked,details,receipt) VALUES(?,?,?,?,?,?,?,'{}',?)",
        id(),
        event,
        name,
        'builder' + (i + 1) + '@example.org',
        i < 1304 ? teams[i % 326] : null,
        time(offset, j / count),
        i % 4 ? 0 : 1,
        null
      );
    }
  }
  db.entry(
    event,
    'schedule',
    'Project submission deadline',
    'Share your project link before the deadline.',
    Date.parse(date(5))
  );
  db.entry(
    event,
    'schedule',
    'Live demos',
    'Finalists present to the judges.',
    Date.parse(date(5.7))
  );
  db.entry(
    event,
    'announcement',
    'Welcome to HackSphere',
    'Registration is open. Save your personal link to submit your project.',
    now - day
  );
  for (const [minutes, kind, title, body] of [
    [2, 'registration', 'Priya Sharma', 'registered for the event'],
    [12, 'team', 'Byte Bandits', 'formed a new team'],
    [28, 'submission', 'Quantum Forge', 'submitted a project'],
    [45, 'post', 'You', 'published an announcement'],
    [64, 'registration', 'Rahul Verma', 'registered for the event'],
    [95, 'submission', 'Neon Pulse', 'submitted a project'],
  ])
    db.entry(event, kind, title, body, now - minutes * 60000);
}
