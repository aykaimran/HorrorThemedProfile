// All of the site's words live here, so they're easy to edit in one place.

export const asset = (path) => `${import.meta.env.BASE_URL}${path}`;
export const resumeUrl = asset('Ayka Imran Resume.pdf');

export const links = {
  email: 'aykaimran28@gmail.com',
  phone: '+92 312 1411733',
  phoneHref: 'tel:+923121411733',
  github: 'https://github.com/aykaimran',
  linkedin: 'https://linkedin.com/in/ayka-imran',
};

// What appears in the subtitles when you click the doll
export const pokeLines = [
  "She doesn't like being poked.",
  'Annabelle has been waiting for your pull request.',
  'Her eyes followed you across the room. Of course they did.',
  'Something under the bed keeps throwing exceptions.',
  'She only blinks when you look away.',
  'Fine. She will remember that.',
];

// What appears when you come back to the nursery after scrolling away
export const returnLines = ['Did she… move?', "She's closer. You're sure of it now.", 'Stop leaving her alone.'];

export const survivor = {
  fields: [
    ['Name', 'Ayka Imran'],
    ['Occupation', 'Software engineering student, class of 2027'],
    ['Last seen', 'FAST-NUCES, Lahore'],
    ['Condition', "Alive. Dean's List, 7 semesters running"],
    ['Known weakness', 'Unclosed brackets'],
    ['Carries', 'React, Node.js, Docker, a flashlight'],
  ],
  note: [
    "If you're reading this, you made it past the nursery. Good.",
    "I'm a final-year Software Engineering student at FAST-NUCES, and in 2024 I finished the year as the department topper. I build things end to end: React front ends, Node and Spring Boot back ends, and AI features like semantic search. I've done QA testing too, so I go looking for the bugs before they find me. Most recently I interned at EyraTech, where I built an online clothing store called VESTRA.",
    "I also teach. I've run Assembly labs for 80 students, TA'd databases for 140 more, and taught kids at Polymath Kids that C++ is less scary than it looks. Teaching is how I check that I really understand something.",
    'Keep the light on. Keep reading.',
  ],
};

export const logs = [
  {
    date: 'Jul 2026 - Dec 2026',
    title: 'Software Engineering Intern',
    place: 'EyraTech Corporation, NASTP',
    entry:
      'Built VESTRA, a full-stack clothing store, with Swagger-documented REST APIs and AI product search using vector embeddings. Learned Docker and Gotenberg (HTML to PDF), and worked on the company\'s ongoing client projects.',
    tags: ['React', 'Node.js', 'MySQL', 'Milvus', 'Docker', 'Swagger'],
  },
  {
    date: 'Dec 2024 - still going',
    title: 'Coding Instructor',
    place: 'Polymath Kids, Lahore',
    entry:
      "Teaching C++ and web development to young learners. They ask the questions adults are too scared to ask, which keeps me honest about how well I explain things.",
    tags: ['C++', 'HTML', 'CSS', 'JavaScript', 'Teaching'],
  },
  {
    date: 'Aug 2025 - Jun 2026',
    title: 'Teaching Assistant',
    place: 'FAST-NUCES',
    entry:
      'Mentored and evaluated 140+ students in database design, SQL, data modelling and digital logic design. The course finished with a 98% pass rate. I also wrote step-by-step documentation for the harder topics.',
    tags: ['SQL', 'Data Modelling', 'Digital Logic'],
  },
  {
    date: 'Aug 2025 - Jun 2026',
    title: 'Lab Demonstrator',
    place: 'FAST-NUCES',
    entry:
      'Ran 50+ hands-on labs for 80 students on 8086 Assembly and computer organisation, tracking down syntax and logic errors in their code and writing detailed lab manuals. Average lab score: 76%. Nobody was lost in the registers.',
    tags: ['8086 Assembly', 'Computer Architecture', 'Debugging'],
  },
  {
    date: 'Jun 2025 - Jul 2025',
    title: 'MERN Stack Intern',
    place: 'Code5 Technologies, Lahore',
    entry:
      'Built an admin dashboard and REST APIs with Node.js, Express and MongoDB Atlas, then an AI résumé builder with React, Flask and a local Ollama model.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB', 'Flask', 'Ollama'],
  },
];

// icon names refer to lucide-react icons
export const evidence = [
  {
    id: 1,
    title: 'VESTRA',
    year: '2026',
    icon: 'Shirt',
    kind: 'Full-stack e-commerce',
    status: 'Closed',
    finding: 'A clothing store you can search by meaning',
    summary:
      'A clothing store with size and colour variants, cart, checkout, order history, JWT authentication and an admin dashboard with bulk product import. AI search uses MiniLM embeddings stored in a Milvus vector database, and the APIs are documented with Swagger.',
    tags: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express', 'MySQL', 'Milvus', 'Docker', 'Swagger'],
  },
  {
    id: 2,
    title: 'SickLeaf',
    year: '2026',
    icon: 'Leaf',
    kind: 'Machine learning',
    status: 'Closed',
    finding: '88.6% accuracy on 20,000+ leaf images',
    summary:
      'Detects plant diseases from a single photo of a leaf. Extracts 55 hand-crafted features (shape, texture, colour, edges), reduces them with PCA, and compares SVM, Random Forest and XGBoost. Served through a web interface for real-time diagnosis.',
    tags: ['Python', 'Scikit-learn', 'OpenCV', 'XGBoost'],
  },
  {
    id: 3,
    title: 'EventEase',
    year: '2026',
    icon: 'CalendarHeart',
    kind: 'Full-stack web app',
    status: 'Live',
    finding: 'Deployed and still breathing',
    summary:
      'Plan an event in one place: guest lists, budgets and expenses, vendor browsing, invitation cards and automatic emails to guests, all from a single dashboard.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB', 'Nodemailer'],
    url: 'https://eventease-xi.vercel.app/',
  },
  {
    id: 4,
    title: 'CookieWise AI',
    year: '2026',
    icon: 'Cookie',
    kind: 'Browser extension',
    status: 'Closed',
    finding: 'Explains what a cookie banner is really asking',
    summary:
      'Detects cookie-consent banners, pulls the privacy policy in real time and summarises it in plain English, flagging tracking, data sharing and privacy risks before you click "Accept".',
    tags: ['JavaScript', 'Chrome Extension API', 'Selenium'],
  },
  {
    id: 5,
    title: 'Rentinel',
    year: '2025',
    icon: 'House',
    kind: 'Full-stack web app',
    status: 'Closed',
    finding: '~50% fewer manual errors',
    summary:
      'Rent tracking, tenant records and lease management for landlords, with automated reminders and payment logs.',
    tags: ['Spring Boot', 'React', 'MySQL'],
  },
  {
    id: 6,
    title: 'AI Résumé Maker',
    year: '2025',
    icon: 'FileText',
    kind: 'Full-stack + AI',
    status: 'Closed',
    finding: 'Résumés written with a local LLM',
    summary:
      'Generate, edit and download résumés with AI content suggestions via Ollama, a live preview, PDF export and authentication.',
    tags: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'Flask', 'Ollama'],
  },
  {
    id: 7,
    title: 'MediPredict',
    year: '2024',
    icon: 'Stethoscope',
    kind: 'NLP',
    status: 'Closed',
    finding: 'Reads patient reports, suggests a diagnosis',
    summary: 'An NLP system that analyses patient reports and predicts diseases, with descriptions and recommended medicines.',
    tags: ['Python', 'BERT', 'NLP'],
  },
  {
    id: 8,
    title: 'LogiSim',
    year: '2024',
    icon: 'Cpu',
    kind: 'Desktop app',
    status: 'Closed',
    finding: 'Truth tables, generated on demand',
    summary: 'A logic-circuit simulator: design, simulate and export circuits with truth tables and Boolean expressions.',
    tags: ['Java', 'Swing', 'PostgreSQL'],
  },
  {
    id: 9,
    title: 'PeakSaver',
    year: '2024',
    icon: 'Zap',
    kind: 'Desktop app',
    status: 'Closed',
    finding: 'Moves the power bill out of peak hours',
    summary: 'A C++ application that tracks household electricity use and helps shift consumption to off-peak hours.',
    tags: ['C++', 'SQL', '.NET'],
  },
  {
    id: 10,
    title: 'Final Year Project',
    year: '2026',
    icon: 'Lock',
    kind: 'Research & development',
    status: 'Open',
    finding: 'Classified until it ships',
    summary: 'AI research meets full-stack engineering. The file is sealed until the project is complete.',
    tags: ['AI', 'Full-stack', 'Research'],
    redacted: true,
  },
];

// The inventory: condition is honest (Fluent / Working / Familiar)
export const inventory = [
  { name: 'Java', icon: 'Coffee', type: 'Language', condition: 'Fluent', note: 'Heavy and dependable. Has never once let me down at 3 a.m.' },
  { name: 'C / C++', icon: 'Sword', type: 'Language', condition: 'Fluent', note: 'Sharp. Forget to free your memory and it will cut you.' },
  { name: 'Python', icon: 'Terminal', type: 'Language', condition: 'Fluent', note: 'Goes everywhere: scripts, ML models, Flask back ends.' },
  { name: 'JavaScript', icon: 'Braces', type: 'Language', condition: 'Fluent', note: 'Unpredictable in the dark. I know its tricks.' },
  { name: 'React', icon: 'Atom', type: 'Framework', condition: 'Fluent', note: 'My main tool for building interfaces, including this one.' },
  { name: 'Spring Boot', icon: 'Leaf', type: 'Framework', condition: 'Fluent', note: 'Used for Rentinel and plenty of coursework back ends.' },
  { name: 'Node & Express', icon: 'Server', type: 'Framework', condition: 'Working', note: 'Shipped REST APIs with it during my internship.' },
  { name: 'SQL', icon: 'Database', type: 'Data', condition: 'Working', note: 'PostgreSQL, MySQL, MSSQL. I taught it to 140 students.' },
  { name: 'MongoDB', icon: 'Database', type: 'Data', condition: 'Working', note: 'Atlas-hosted, behind most of my MERN projects.' },
  { name: 'Flask', icon: 'FlaskConical', type: 'Framework', condition: 'Working', note: 'The small server that sits between my apps and my models.' },
  { name: 'Scikit-learn & OpenCV', icon: 'Eye', type: 'ML', condition: 'Familiar', note: 'Feature extraction, PCA and classic classifiers (see SickLeaf).' },
  { name: 'Git & GitHub', icon: 'GitBranch', type: 'Tool', condition: 'Fluent', note: 'Every project, every day. No force-pushes to main.' },
  { name: 'Linux', icon: 'Laptop', type: 'Tool', condition: 'Working', note: 'Ubuntu, the terminal and I get along.' },
  { name: '8086 Assembly', icon: 'Cpu', type: 'Language', condition: 'Familiar', note: 'I taught 50+ labs in it. I still hear the registers at night.' },
  { name: 'Teaching', icon: 'GraduationCap', type: 'Rare item', condition: 'Fluent', note: '220+ students so far. The rarest item in this bag.' },
  { name: 'UI/UX Design', icon: 'Palette', type: 'Skill', condition: 'Working', note: 'Certified in graphic design and UI/UX (2024).' },
  { name: 'Next.js', icon: 'Triangle', type: 'Framework', condition: 'Working', note: 'React with routing and server rendering built in.' },
  { name: 'HTML & CSS', icon: 'CodeXml', type: 'Language', condition: 'Fluent', note: 'The skeleton and the skin. I teach both.' },
  { name: 'Docker', icon: 'Container', type: 'Tool', condition: 'Familiar', note: 'Picked up at EyraTech, along with Gotenberg for turning HTML into PDFs.' },
  { name: 'Milvus', icon: 'Boxes', type: 'Data', condition: 'Familiar', note: 'A vector database. It powers the AI search in VESTRA.' },
  { name: 'Swagger & Postman', icon: 'Send', type: 'Tool', condition: 'Working', note: 'For documenting APIs and poking them until they confess. ThunderClient too.' },
  { name: 'JUnit & Selenium', icon: 'TestTube', type: 'Testing', condition: 'Working', note: 'QA kit. I would rather find the bug than have it find me.' },
  { name: 'NumPy & Pandas', icon: 'Table', type: 'ML', condition: 'Working', note: 'For cleaning data before a model ever sees it.' },
  { name: 'AI tools', icon: 'Sparkles', type: 'Tool', condition: 'Working', note: 'Claude, Cursor, ChatGPT and Ollama for local models.' },
];

// Smaller things at the bottom of the bag
export const alsoCarried = ['.NET', 'MATLAB', 'Jupyter Notebooks', 'JIRA', 'Canva', 'Microsoft Office', 'Zoom'];

export const records = {
  education: [
    {
      period: 'Aug 2023 - Jun 2027',
      title: 'BS Software Engineering',
      place: 'FAST-NUCES, Lahore',
      detail: "CGPA 3.7 / 4.0 · Dean's Honor List for 7 consecutive semesters",
    },
    {
      period: 'Oct 2021 - Aug 2023',
      title: 'A-Levels & O-Levels',
      place: 'Keynesian Institute of Management & Sciences',
      detail: 'A-Level Computer Science 92% · O-Level Sciences 92.4%',
    },
  ],
  achievements: [
    { title: 'Department Topper', detail: 'Gold medal and cash prize for the highest GPA in Software Engineering (2024), then silver and bronze medals (2025)', rarity: 'Legendary', icon: 'Trophy' },
    { title: "Dean's Honor List ×7", detail: "Every semester from Jun '23 to Jun '26", rarity: 'Epic', icon: 'ScrollText' },
    { title: 'Merit Scholar', detail: 'Merit-based scholarship holder (2019–2023)', rarity: 'Epic', icon: 'Medal' },
    { title: 'High Achiever ×5', detail: 'Grade 8, O-Levels and A-Levels (2018–2023)', rarity: 'Rare', icon: 'Award' },
    { title: 'UI/UX Certified', detail: 'Advanced Graphic Designing & UI/UX certificate, NS Training (2024)', rarity: 'Rare', icon: 'Palette' },
    { title: 'Parle français', detail: 'O-Level certificate in French', rarity: 'Uncommon', icon: 'Globe' },
  ],
};
