/**
 * All site copy lives here.
 *
 * Details still to add are marked with TODO comments. They never show on the site.
 */

export const profile = {
  name: "Parth Pancholi",
  email: "dev.parthpancholi@outlook.com",
  github: "https://github.com/pizzaparth",
  linkedin: "https://linkedin.com/in/parthpancholi",
  url: "https://parthpancholi.vercel.app",
  intro:
    "Computer science student at Vellore Institute of Technology and quantitative developer at Ksan Relay. I make complicated systems easy to see.",
  about:
    "I work where mathematics meets software. I train models, build the tools around them, and like turning abstract maths into something you can watch.",
};

export const skills = [
  { group: "Languages", items: "Python, TypeScript, JavaScript, Rust, Java, C, C++, SQL" },
  { group: "Machine learning", items: "PyTorch, YOLOv8, XGBoost, LightGBM, Whisper, Ollama" },
  { group: "Web and mobile", items: "React, Next.js, React Native, Node.js, Express, FastAPI" },
  { group: "Data and delivery", items: "PostgreSQL, SQLite, MongoDB, Docker, CI/CD, Google Cloud" },
  { group: "Maths and simulation", items: "NumPy, SciPy, OpenCV, Manim" },
];

export interface Job {
  role: string;
  place: string;
  dates?: string;
  points: string[];
}

export const experience: Job[] = [
  {
    role: "Quantitative Developer",
    place: "Ksan Relay",
    // TODO: add the start date, for example "Jan 2026 to present".
    dates: "Present",
    // TODO: say what you build at Ksan Relay, in one sentence.
    points: [],
  },
  {
    role: "AI/ML Intern",
    place: "AssistFlow Pvt. Ltd.",
    // TODO: add dates: "start to end", for example "Jun 2026 to Aug 2026".
    points: [
      "Completed an AI and machine learning internship at the company behind a no-code CRM builder for Indian businesses.",
      // TODO: add the model or feature you worked on, and what it improved.
    ],
  },
  {
    role: "Full-Stack and Automation Developer",
    place: "Celestial, a Discord community",
    dates: "Sep 2025 to May 2026",
    points: [
      "Built the bot that handles moderation, tickets and roles for more than 3,000 members, cutting manual staff work by 88%.",
      "Added an AI agent that sorts tickets and summarises logs. Average staff response time fell by 20%.",
      "Rebuilt the website and its API layer, which cut average page load time by 45%.",
    ],
  },
];

export const education = [
  {
    place: "Vellore Institute of Technology",
    what: "B.Tech in Computer Science and Engineering",
    dates: "Aug 2025 to present",
    where: "Bhopal, India",
    result: "CGPA 9.05",
  },
  {
    place: "Delhi Public School",
    what: "Class XII, Physics, Chemistry and Mathematics",
    dates: "Graduated May 2025",
    where: "Jaipur, India",
  },
];

export const awards = ["Winner, GenAI Hackathon", "Winner, SOCF, GSOC Innovator Club"];

export const questions = [
  { q: "When big funds own the same stocks, do they sell together?", data: "SEC Form 13F filings" },
  { q: "How close do European carbon auctions come to being cancelled?", data: "EEX auction reports" },
  { q: "Does a price shock in one stock warn of losses in another?", data: "One-minute US equity bars" },
  { q: "Which investment factors survive a change in how you test them?", data: "Tidy Finance Factor Library" },
  { q: "Can a model notice money laundering it has never seen before?", data: "Elliptic++ Bitcoin graph" },
];

export const kinds = ["AI and data", "Tools", "Apps", "Simulations"] as const;
export type Kind = (typeof kinds)[number];

export interface Project {
  slug: string;
  name: string;
  year: string;
  kind: Kind;
  line: string;
  stack: string[];
  repo?: string;
  live?: string;
  /** Real screenshot. Without one the site draws a curve instead. */
  image?: { src: string; width: number; height: number; alt: string };
  body: { heading: string; text: string }[];
}

const gh = (repo: string) => `https://github.com/pizzaparth/${repo}`;

// TODO: add screenshots for Tessera, ZeroStake, StateGraph, Teleconsultation and
// NeuroTech. Projects without an image show a drawn flower curve.
/** Strongest first. The home page shows the first six. */
export const projects: Project[] = [
  {
    slug: "lexis",
    name: "Lexis",
    year: "2026",
    kind: "AI and data",
    line: "Searches experimental data for the short equation behind it, then tries to prove that equation wrong.",
    stack: ["Python", "NumPy", "SciPy", "SymPy", "FastAPI", "React"],
    repo: gh("lexis"),
    live: "https://pizzalexis.vercel.app",
    image: {
      src: "/images/work/lexis.webp",
      width: 1800,
      height: 1125,
      alt: "Lexis landing page, with a surface fitted through scattered data points and a candidate equation beside it",
    },
    body: [
      {
        heading: "What it does",
        text: "Give Lexis the six planets Kepler knew in 1618 and it returns his third law. That equation predicts the length of Neptune’s year to within 0.06%, though Neptune was found 228 years later. Lexis also finds differential equations in time series.",
      },
      {
        heading: "How it works",
        text: "A genetic search, written from scratch on NumPy, evolves thousands of formulas. Units guide it: an equation that adds metres to seconds is repaired or rejected. One fifth of the data stays hidden until the end, when Lexis labels the result supported, tentative or unsupported.",
      },
      {
        heading: "Results",
        text: "Across 25 laws of physics with three runs each, it recovered the exact law in 91% of runs on clean data and 77% with 10% noise. Given 40 tables of pure noise, it labelled every result unsupported.",
      },
    ],
  },
  {
    slug: "tensora",
    name: "Tensora",
    year: "2026",
    kind: "Tools",
    line: "A small deep-learning framework written from scratch, with a Rust engine and a Python API.",
    stack: ["Rust", "Python", "PyO3", "React", "Three.js"],
    repo: gh("tensora"),
    live: "https://pizzatensora.vercel.app",
    image: {
      src: "/images/work/tensora.webp",
      width: 1800,
      height: 1125,
      alt: "Tensora landing page, with a golden ball rolling down the measured loss landscape of a small network",
    },
    body: [
      {
        heading: "What it does",
        text: "Tensora can define, train, evaluate, save and resume a neural network. A small convolutional network reaches 98.6% on MNIST in three epochs, in under a minute on a laptop CPU.",
      },
      {
        heading: "Written from scratch",
        text: "Tensors, automatic differentiation, matrix multiplication and convolution are all part of the project. The engine is Rust with no unsafe code. Layers, optimizers and training loops are Python.",
      },
      {
        heading: "How it is checked",
        text: "Every gradient is compared with finite differences, operations with NumPy, and layers and optimizers with PyTorch. PyTorch still trains these networks four to five times faster. Tensora aims to be readable first.",
      },
    ],
  },
  {
    slug: "urbanfix",
    name: "UrbanFix",
    year: "2026",
    kind: "AI and data",
    line: "Lets citizens report a broken street with a photo and follow it to a public repair record.",
    stack: ["React Native", "Node.js", "MongoDB", "PyTorch", "YOLOv8", "FastAPI"],
    repo: gh("urbanfix"),
    body: [
      {
        heading: "What it does",
        text: "Citizens report potholes, litter and graffiti from a phone without making an account. Supervisors sort and assign each complaint, field workers upload proof of the repair, and the finished record goes into a public registry without the name of the person who filed it.",
      },
      {
        heading: "How it works",
        text: "A YOLOv8 model checks each photo. When it is unsure, it flags the complaint for a supervisor and never rejects it. A short questionnaire, scored on the server, sets the urgency, so anyone can trace why a complaint ranked where it did.",
      },
      {
        heading: "Status",
        text: "The app, server and models work end to end on test data. It has not been deployed in a city yet.",
      },
    ],
  },
  {
    slug: "rivet",
    name: "Rivet",
    year: "2026",
    kind: "Tools",
    line: "Reads a repository and maps how every file, class and function depends on the rest.",
    stack: ["Rust", "tree-sitter", "React", "Three.js"],
    repo: gh("rivet"),
    live: "https://pizzarivet.vercel.app",
    image: {
      src: "/images/work/rivet.webp",
      width: 1800,
      height: 1024,
      alt: "Rivet dashboard showing the Flask repository as a graph of connected modules, with the busiest modules listed beside it",
    },
    body: [
      {
        heading: "What it does",
        text: "Point Rivet at a codebase and ask what calls a function, which files import each other in a loop, or which complicated files change most often. Use it from the terminal or explore the map in a browser. Everything runs on your own computer.",
      },
      {
        heading: "How it works",
        text: "tree-sitter turns each Python, JavaScript or TypeScript file into a syntax tree. Rivet collects the symbols, imports and calls, and links them into one graph. Git history adds how often each file changes and who changes it.",
      },
      {
        heading: "Written from scratch",
        text: "The graph, its algorithms, the search and a small query language called CodeDNA are all part of the project. A question reads like a sentence: functions where complexity > 10 sort by churn.",
      },
    ],
  },
  {
    slug: "suryastra",
    name: "Suryastra",
    year: "2026",
    kind: "AI and data",
    line: "Warns rescue teams an hour before a solar storm makes satellite positions unreliable.",
    stack: ["Python", "XGBoost", "LightGBM", "FastAPI", "Three.js"],
    repo: gh("suryastra"),
    live: "https://suryastra.vercel.app",
    image: {
      src: "/images/work/suryastra.webp",
      width: 1600,
      height: 1000,
      alt: "Suryastra replaying the May 2024 superstorm, with solar wind hitting Earth's magnetic field and a storm forecast beside it",
    },
    body: [
      {
        heading: "The problem",
        text: "In July 2021 a moderate geomagnetic storm pushed NavIC positioning errors in Ahmedabad to 64 metres. That is enough to land a rescue helicopter on the wrong side of a river.",
      },
      {
        heading: "How it works",
        text: "The model reads solar wind measured upstream of Earth, forecasts the strength of the storm one hour ahead, estimates the positioning error it will cause, and gives each rescue zone a green, yellow, orange or red instruction.",
      },
      {
        heading: "Results",
        text: "On 2021 to 2024, years the model never saw in training, the storm forecast reached an R² of 0.965. During storm hours its average error was 6.42 nT, against 7.86 nT for assuming nothing changes.",
      },
    ],
  },
  {
    slug: "state",
    name: "State",
    year: "2026",
    kind: "Apps",
    line: "A to-do list and kanban board that measures finished work with six plain formulas.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle", "PGlite"],
    repo: gh("state"),
    live: "https://vectorstate.vercel.app",
    image: {
      src: "/images/work/state.webp",
      width: 1440,
      height: 900,
      alt: "State landing page with the headline Where tasks become commits and work becomes history",
    },
    body: [
      {
        heading: "What it does",
        text: "Tasks are the plan. When one reaches Done it becomes a commit, and commits add up to measures such as velocity, cycle time and consistency. There are no scores and no guesses.",
      },
      {
        heading: "A demo that never touches the server",
        text: "Visitors get a full workspace with 60 days of sample data. It runs the real schema and queries on Postgres compiled to WebAssembly, inside the browser, and is deleted when the tab closes.",
      },
    ],
  },
  {
    slug: "mxaicombat",
    name: "MxAiCombat",
    year: "2026",
    kind: "AI and data",
    line: "Labels every pixel of an off-road scene, so an unmanned ground vehicle can tell clear ground from obstacles.",
    stack: ["Python", "PyTorch", "DINOv2", "OpenCV", "ESP32", "Arduino"],
    repo: gh("MxAiCombat"),
    image: {
      src: "/images/work/mxaicombat.webp",
      width: 1600,
      height: 1000,
      alt: "Small two-wheeled rover with a camera and distance sensor at the front, a battery pack and an Arduino motor board",
    },
    body: [
      {
        heading: "What it does",
        text: "The model sorts each pixel of a camera image into ten kinds of terrain, such as trees, dry grass, rocks, logs and sky. A team of four built it at a hackathon, along with a small rover that has an ESP32 camera and an Arduino motor board.",
      },
      {
        heading: "How it works",
        text: "The last four blocks of DINOv2, a vision transformer, are retrained on synthetic off-road scenes. A custom decoder combines features from four depths of the network. Training favours images with rare obstacles and fits on a graphics card with 4 GB of memory.",
      },
      {
        heading: "Results",
        text: "On the test images it labels 81% of pixels correctly, with a mean IoU of 0.50. Sky and open land are easy. Rocks and logs are still hard, at 0.25 and 0.13, and they matter most to a vehicle.",
      },
    ],
  },
  {
    slug: "zerostake",
    name: "ZeroStake",
    year: "2026",
    kind: "Apps",
    line: "Thirteen casino games for play money, where you can verify every result yourself.",
    stack: ["React Native", "Expo", "Skia", "Reanimated", "SQLite"],
    repo: gh("ZeroStake"),
    body: [
      {
        heading: "What it does",
        text: "An offline casino simulator with games such as Mines, Plinko, Crash and Blackjack. Coins are fictional and cannot be bought or withdrawn. The app shows the theoretical return of every game.",
      },
      {
        heading: "How it works",
        text: "Every result comes from an HMAC-SHA256 of two seeds and a counter. The server seed is committed by its hash before you play, so you can recompute any bet afterwards. A Monte Carlo script checks the return of all thirteen games.",
      },
    ],
  },
  {
    slug: "stategraph",
    name: "StateGraph",
    year: "2026",
    kind: "Apps",
    line: "A canvas for thinking through decisions as a tree, with AI agents that research each branch.",
    stack: ["React", "TypeScript", "Express", "SQLite", "Docker"],
    repo: gh("StateGraph"),
    body: [
      {
        heading: "What it does",
        text: "You lay out a decision as an interactive graph. Research agents fill in the branches, using live web search to ground their reasoning in current information.",
      },
      {
        heading: "How it works",
        text: "An Express and SQLite backend with JWT sign-in connects the canvas to a language model and to search. It ships as a Docker container through a CI/CD pipeline. Tuning state management cut canvas re-rendering overhead by 10%.",
      },
    ],
  },
  {
    slug: "tessera",
    name: "Tessera",
    year: "2026",
    kind: "Apps",
    line: "Saves what you learn in AI chats as linked notes you can browse and edit.",
    stack: ["React", "TypeScript", "Vite", "Express"],
    repo: gh("tessera"),
    body: [
      {
        heading: "Why",
        text: "AI chats are useful while they last, then they scroll away. Tessera keeps what came out of them in one place, in a form you can build on.",
      },
      {
        heading: "How it works",
        text: "You keep markdown notes, link them with [[double brackets]], and see them as a graph. You can talk to Claude, GPT, Gemini or DeepSeek in the same window. Ideas from the conversation join the graph as new notes and links.",
      },
    ],
  },
  {
    slug: "fourier",
    name: "Fourier image simulator",
    year: "2026",
    kind: "Simulations",
    line: "Redraws any image as a chain of rotating circles. Try it here with your own drawing.",
    stack: ["Python", "NumPy", "OpenCV", "SciPy", "Matplotlib"],
    repo: gh("fourier-image-decomposition-simulator"),
    body: [
      {
        heading: "How it works",
        text: "The program finds the outline of an image, treats it as a list of complex numbers, and takes its discrete Fourier transform. Each term becomes a circle turning at its own speed. Joined end to end, the circles redraw the outline.",
      },
      {
        heading: "Result",
        text: "Vectorising the reconstruction with NumPy cut render time by 25% against a point-by-point loop. Animations export as MP4 or GIF.",
      },
    ],
  },
  {
    slug: "teleconsultation",
    name: "Teleconsultation triage",
    year: "2026",
    kind: "AI and data",
    line: "Turns a rural patient’s spoken symptoms into a structured summary for a doctor.",
    stack: ["Python", "FastAPI", "Whisper", "Ollama"],
    repo: gh("AI-powered-Teleconsultation-Triage-System"),
    body: [
      {
        heading: "What it does",
        text: "A patient speaks. The system transcribes and translates the recording, combines it with vital signs, and gives the doctor a triage report with suggested medicines to review.",
      },
      {
        heading: "How it works",
        text: "Whisper handles speech, and Phi-3 and Qwen2.5 write the report through Ollama. The models run locally, so there are no API costs and clinics with poor connections can still use it.",
      },
    ],
  },
  {
    slug: "neurotech",
    name: "NeuroTech simulation engine",
    year: "2026",
    kind: "Simulations",
    line: "Animations that show brain waves, neurons and EEG signals for people learning neuroscience.",
    stack: ["Python", "Manim", "OpenCV", "NumPy"],
    repo: gh("NeuroTech-Simulation-Engine"),
    body: [
      {
        heading: "What it does",
        text: "Shows the brain moving from deep-sleep delta waves up to gamma, a signal travelling down a neuron, and an EEG trace splitting into the simple waves that make it up.",
      },
      {
        heading: "How it works",
        text: "Each scene is a Manim program. The engine also draws images with Fourier circles, and lets you trade accuracy for render time.",
      },
    ],
  },
];

/** Smaller work that only links to GitHub. */
export const alsoBuilt: { name: string; line: string; repo: string }[] = [
  { name: "Gesture canvas", line: "Draw in the air by pinching your fingers in front of a webcam", repo: gh("GestureCanvas") },
  { name: "Linear equation tools", line: "Exact solvers and an animation of Gaussian elimination", repo: gh("SLEM-simulations") },
  { name: "RTL gate animations", line: "Current moving through NOR and NAND gates", repo: gh("RTL-SImulations") },
  { name: "Transformer animation", line: "How a transformer model works, drawn with Manim", repo: gh("Transformer-Animation-Using-Manim-Python-") },
  { name: "Pumpkin", line: "A small open-source Discord bot", repo: gh("Pumpkin-Discord-Bot") },
];

export const content = {
  profile,
  skills,
  experience,
  education,
  awards,
  questions,
  projects,
  alsoBuilt,
};

export type SiteContent = typeof content;
