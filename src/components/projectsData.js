import { BrainCircuit, GraduationCap, Ship, ShoppingBag, Atom, BookOpen, Cpu, Terminal, Shield, Volume2, Code, ListChecks, Rocket, Spline, Puzzle } from 'lucide-react';

// `tech` = hub nodes in the Tech Graph, `tools` = what hovering/selecting shows.
// `link: null` = private repo with no public page (card shows "Private repo").
// `accessType` is explicit metadata independent of branch names or URL host heuristics.
export const ACCESS_META = {
  'play-store': { label: 'Play Store', badge: 'Play Store', isPublicHighlight: true },
  demo: { label: 'Demo', badge: 'Hosted Demo', isPublicHighlight: true },
  source: { label: 'Source', badge: 'Source', isPublicHighlight: false },
  'case-only': { label: 'Case study only', badge: 'Private repo', isPublicHighlight: false },
};

export const ACCESS_FILTER_OPTIONS = [
  { id: 'all', label: 'Any access' },
  { id: 'play-store', label: 'Play Store' },
  { id: 'demo', label: 'Demo' },
  { id: 'source', label: 'Source' },
  { id: 'case-only', label: 'Case study only' },
];

export const PROJECT_DOMAIN_FILTERS = [
  { id: 'all', label: 'All Work' },
  { id: 'android', label: 'Android' },
  { id: 'web', label: 'Web' },
  { id: 'backend', label: 'Backend' },
  { id: 'ai', label: 'AI / ML' },
  { id: 'games', label: 'Games' },
  { id: '3d', label: '3D / WebGL' },
  { id: 'systems', label: 'Systems' },
];

export const projects = [
  {
    id: 'habitquest',
    shortTitle: 'HabitQuest',
    title: "HabitQuest (AI Habit Coach)",
    tech: ["Android", "LLM"],
    tools: ["Kotlin", "Jetpack Compose", "Hilt", "Room", "WorkManager", "Anthropic SDK", "OpenAI API", "Gemini API", "OkHttp"],
    featuredTools: ["Kotlin", "Jetpack Compose"],
    category: ['android', 'ai'],
    accessType: 'source',
    suggestedServiceId: 'ai',
    shortCapability: "Kotlin & Compose habit tracker with multi-LLM + offline coach.",
    summary: "Gamified habit tracker with an AI coach you can run on Claude, ChatGPT or Gemini.",
    story: {
      problem: "Coaching across multiple LLM providers with user-supplied API keys breaks down whenever a user has no key configured or goes offline.",
      decision: "Pair bring-your-own-key access (Anthropic SDK, OpenAI-compatible, and Gemini endpoints) with an offline coach simulator fallback and local Room persistence.",
      evidence: "Stats and coach logic are covered by unit tests. Design intent: keep habit tracking and guidance usable without an active cloud API key (no live usage metrics recorded here).",
    },
    desc: [
      "Built a gamified habit and task tracker in Kotlin and Jetpack Compose with XP, levels, streaks and an analytics dashboard.",
      "Integrated an AI coach that works with several LLM providers: the official Anthropic SDK for Claude, plus OpenAI-compatible chat completions for ChatGPT, Gemini and others.",
      "Let users pick their provider and model and bring their own API key, with an offline coach simulator as a fallback.",
      "Stored tasks, completion history and user stats in Room, with Hilt dependency injection and an MVVM architecture.",
      "Scheduled reminders and actionable notifications with WorkManager and broadcast receivers.",
      "Covered the stats and coach logic with unit tests."
    ],
    tag: "Kotlin / Compose / LLM APIs",
    branch: "main",
    link: "https://github.com/Gaurav31U/HabbitQuest",
    icon: ListChecks
  },
  {
    id: 'shapeship',
    shortTitle: 'ShapeShip',
    title: "ShapeShip: Endless Void",
    tech: ["Game Dev", "Android"],
    tools: ["Godot 4", "GDScript", "Kotlin", "Play Games Services", "AdMob", "Play Billing", "UMP Consent"],
    featuredTools: ["Godot 4", "Kotlin"],
    category: ['android', 'games'],
    accessType: 'case-only',
    suggestedServiceId: 'android',
    shortCapability: "Godot 4 ship builder & seeded daily space shooter.",
    summary: "Build a ship from geometric parts, then fly through endless generated space.",
    desc: [
      "Built a mobile space shooter in Godot 4 (GDScript) where players design a ship from geometric parts in a hangar, then fly through procedurally generated space.",
      "Designed a seeded Daily Challenge: everyone flies the same space with the same ship each day, on its own random stream so play can't make runs drift apart.",
      "Wrote a Kotlin Android plugin bridging the game to Google Play Games leaderboards and the system share sheet.",
      "Generated every sound effect and the music loops in code from waveforms, with no audio files.",
      "Added pilot ranks, medals, streaks and save data, plus an automated smoke test that plays the hangar and a long flight.",
      "Integrated AdMob, Play Billing and Google's UMP consent flow for monetisation."
    ],
    tag: "Godot / GDScript / Kotlin",
    branch: "main",
    link: null,
    icon: Rocket
  },
  {
    id: 'curvecrafter',
    shortTitle: 'CurveCrafter',
    title: "CurveCrafter",
    tech: ["Game Dev", "Android"],
    tools: ["Godot 4", "GDScript", "Kotlin", "Jetpack Compose", "AdMob", "Play Billing", "UMP Consent"],
    featuredTools: ["Godot 4", "GDScript"],
    category: ['android', 'games'],
    accessType: 'case-only',
    suggestedServiceId: 'android',
    interactiveConcept: 'curvecrafter-road',
    shortCapability: "Godot 4 vehicle puzzle on equation-drawn terrain.",
    summary: "Build a vehicle from shapes, then ride a road drawn by a math equation.",
    desc: [
      "Built a physics puzzle game in Godot 4 where the terrain is the graph of a math equation the player edits.",
      "Implemented a vehicle builder, a ghost car for replays, force visualisation, graph-paper rendering and live equation previews.",
      "Designed level and puzzle modes with star ratings, plus extras like soccer levels and dynamic weather.",
      "Wrote Kotlin Android plugins for ads and sharing, with AdMob, Play Billing and UMP consent.",
      "Automated store screenshots, the feature graphic and logo rendering with Godot tool scripts."
    ],
    tag: "Godot / GDScript / Kotlin",
    branch: "main",
    link: null,
    icon: Spline
  },
  {
    id: 'cerebrix',
    shortTitle: 'Cerebrix',
    title: "Cerebrix (Brain Training)",
    tech: ["Android"],
    tools: ["Kotlin", "Jetpack Compose", "Hilt", "Room", "DataStore", "Coroutines", "kotlinx.serialization", "JUnit 5", "Turbine"],
    featuredTools: ["Kotlin", "Jetpack Compose"],
    category: ['android', 'games'],
    accessType: 'case-only',
    suggestedServiceId: 'android',
    shortCapability: "81 offline logic, word, memory, and maths games with zero ads.",
    summary: "81 offline brain-training games for ages 6 to seniors. No ads, no accounts, no internet.",
    desc: [
      "Built a privacy-first Android collection of 81 brain-training games across words, memory, logic, puzzles and maths, with no ads, accounts, analytics or internet permission.",
      "Wrote a custom 2D physics engine (circles, ropes, rods, pins, sequential-impulse solver) and verified every physics level with a unit test that replays its answer.",
      "Implemented full chess rules with 5 computer levels; the move generator matches the published perft counts.",
      "Generated Kakuro and Star Battle puzzles with a proven single solution, and ran computer opponents off the main thread.",
      "Added a Progress tab with streaks, a brain-profile radar chart, score trends and 16 badges, all computed from saved results.",
      "Automated an accessibility audit checking TalkBack labels, 48dp touch targets and 200% text size on every game."
    ],
    tag: "Kotlin / Compose / Hilt / Room",
    branch: "main",
    link: null,
    icon: Puzzle
  },
  {
    id: 'abyss',
    shortTitle: 'ABYSS',
    title: "ABYSS (Logic Lab)",
    tech: ["React","3D / WebGL"],
    tools: ["Three.js","React Three Fiber","Web Workers","HTML5 Canvas","Monte Carlo / MCMC"],
    featuredTools: ["Three.js", "Web Workers"],
    category: ['web', '3d'],
    accessType: 'demo',
    suggestedServiceId: '3d',
    shortCapability: "Browser 3D wave, calculus & Web Worker Monte Carlo lab.",
    summary: "Interactive 3D science & maths lab running at 60 FPS in the browser.",
    desc: [
      "Engineered a WebGL-powered 3D simulation engine utilizing React Three Fiber and Three.js to render complex quantum mechanics, chemical bonding, and multivariable calculus manifolds at 60 FPS.",
      "Programmed dynamic mesh deformation loops that compile and mutate WebGL plane geometries in real time using Three.js buffer attributes.",
      "Integrated a symbolic math parsing and calculation system inside the React state lifecycle to parse and evaluate user-defined equations dynamically.",
      "Offloaded CPU-intensive Monte Carlo and Markov Chain Monte Carlo (MCMC) simulations to background Web Workers to maintain frame rates.",
      "Orchestrated a premium, dark-themed glassmorphism HUD interface using styled CSS and custom keyframe animations.",
      "Built real-time statistical distribution graphs and convergence charts using custom HTML5 Canvas components for zero-dependency charting."
    ],
    tag: "React / WebGL / Web Workers",
    branch: "main",
    link: "https://abyss-web.s3.ap-south-1.amazonaws.com/index.html",
    icon: Atom
  },
  {
    id: 'netwire',
    shortTitle: 'NetWire',
    title: "NetWire (VPN & Security Shield)",
    tech: ["Android","C++ Systems"],
    tools: ["Kotlin","Jetpack Compose","C++","JNI","VpnService","PCAPNG","CMake"],
    featuredTools: ["Kotlin", "C++ JNI"],
    category: ['android', 'systems'],
    accessType: 'play-store',
    suggestedServiceId: 'android',
    shortCapability: "Android VPN with native C++ packet capture & PCAPNG export.",
    summary: "Android VPN that captures and analyses network packets in native C++.",
    desc: [
      "Engineered a high-performance C++ packet capture service integrated with Android’s VpnService API using the Java Native Interface (JNI).",
      "Designed an asynchronous packet capture loop on a dedicated POSIX thread reading directly from the virtual TUN interface file descriptor.",
      "Implemented raw IPv4, TCP, and UDP packet header parsers in native C++ to extract packet sizes, ports, and target IP addresses.",
      "Optimized JNI boundary crossings by implementing a packet batching buffer to reduce CPU overhead and eliminate native memory leaks.",
      "Developed a custom binary exporter implementing the PCAPNG file format specifications, allowing seamless analysis in Wireshark.",
      "Sandboxed the CyberChef utility inside Jetpack Compose using WebViewAssetLoader to provide a secure offline cryptographic suite."
    ],
    tag: "Kotlin / C++ / JNI / Android",
    branch: "main",
    link: "https://play.google.com/store/apps/details?id=com.abyss.netwire",
    icon: Shield
  },
  {
    id: 'textspeechai',
    shortTitle: 'TextSpeechAI',
    title: "TextSpeechAI (Offline AI Reader)",
    tech: ["Android","LLM"],
    tools: ["Kotlin","llama.cpp","Sherpa-ONNX","JNI","PDFBox","WorkManager","OkHttp"],
    featuredTools: ["llama.cpp", "Sherpa-ONNX"],
    category: ['android', 'ai'],
    accessType: 'source',
    suggestedServiceId: 'ai',
    shortCapability: "On-device document reader with llama.cpp and Sherpa-ONNX TTS.",
    summary: "Private document reader with on-device LLM and text-to-speech.",
    desc: [
      "Architected a private, offline AI document reader integrating llama.cpp and Sherpa-ONNX via JNI for local LLM and speech synthesis.",
      "Developed a reactive document processing pipeline using PDFBox Android and Kotlin Flows on background IO thread dispatchers.",
      "Built a TTS audio manager feeding PCM float buffers to Android AudioTrack with sentence highlight tracking and playback controls.",
      "Created a background asset-management system using Android WorkManager and OkHttp to download and verify multi-gigabyte models.",
      "Authored a thread-safe extraction layer using Apache Commons Compress to decompress bz2 and zip voice archives on-device."
    ],
    tag: "Kotlin / ONNX / Llama.cpp",
    branch: "main",
    link: "https://github.com/Gaurav31U",
    icon: Volume2
  },
  {
    id: 'gpt2-engine',
    shortTitle: 'GPT-2 Inference Engine',
    title: "GPT-2 Inference Engine",
    tech: ["LLM","ML","C++ Systems"],
    tools: ["C++","OpenMP","Multi-Head Attention","BPE Tokenizer"],
    featuredTools: ["C++", "OpenMP"],
    category: ['ai', 'systems'],
    accessType: 'source',
    suggestedServiceId: 'ai',
    shortCapability: "Zero-dependency C++ GPT-2 decoder with OpenMP & BPE.",
    summary: "GPT-2 transformer inference written from scratch in C++ with OpenMP.",
    desc: [
      "Built a zero-dependency GPT-2 transformer decoder inference engine in C++ from scratch, implementing custom neural network layers.",
      "Designed and coded a Multi-Head Attention (MHA) module implementing scaled dot-product attention, causal masking, and Softmax.",
      "Optimized inference speed by parallelizing matrix computations and tensor operations using OpenMP multi-threaded compiler directives.",
      "Developed an autoregressive text generation loop incorporating temperature scaling, Top-K filtering, and discrete multinomial sampling.",
      "Engineered a Byte-Pair Encoding (BPE) SimpleTokenizer in C++ with a greedy longest-match lookup algorithm to encode/decode prompts."
    ],
    tag: "Modern C++ / OpenMP / AI",
    branch: "main",
    link: "https://github.com/Gaurav31U/LLM-using-Cplusplus",
    icon: Code
  },
  {
    id: 'gyandrishti',
    shortTitle: 'GyanDrishti',
    title: "GyanDrishti",
    tech: ["Android","3D / WebGL"],
    tools: ["Kotlin","Jetpack Compose","Three.js","Firebase Auth","Firestore","AdMob","Play Billing"],
    featuredTools: ["Kotlin", "Three.js"],
    category: ['android', '3d'],
    accessType: 'play-store',
    suggestedServiceId: 'android',
    shortCapability: "Android 3D learning app with WebView asset caching & billing.",
    summary: "Educational Android app with immersive 3D lessons, billing and analytics.",
    story: {
      problem: "Delivering interactive Three.js 3D lessons inside a native Android app incurs repeat asset downloads and network delay when loading lessons inside a WebView.",
      decision: "Render lessons in a hardware-accelerated Android WebView running Three.js and intercept requests through a custom network proxy with local file caching.",
      evidence: "Design intent: local file caching intercepts and stores 3D lesson assets to reduce repeat network latency (no quantitative latency benchmark recorded here).",
      diagramSteps: [
        { title: 'Three.js 3D Lesson', detail: 'Interactive lesson assets requested by the scene' },
        { title: 'Network Proxy & Local File Cache', detail: 'Local cache step: intercepts requests and serves cached 3D files when available', highlight: 'cache' },
        { title: 'Hardware-Accelerated WebView', detail: 'Renders the 3D lesson inside Jetpack Compose UI' },
      ],
    },
    desc: [
      "Architected and deployed a modern Android educational platform delivering immersive 3D lesson content using a hardware-accelerated WebView implementation with Three.js.",
      "Engineered a custom network proxy and local file caching system to intercept and cache 3D assets, significantly reducing network latency.",
      "Developed a dynamic, premium UI/UX using Jetpack Compose, featuring an animated search system and custom dark-themed design system.",
      "Built a custom analytics engine to track user engagement, visualizing learning distribution through animated Compose Canvas charts.",
      "Integrated Google AdMob, Google Play Billing, and Firebase (Auth, Firestore) for secure real-time data sync and monetization."
    ],
    tag: "Kotlin / Jetpack Compose",
    branch: "prod",
    link: "https://play.google.com/store/apps/details?id=com.abyss.gyandrishti",
    icon: BrainCircuit
  },
  {
    id: 'quizocean',
    shortTitle: 'QuizOcean',
    title: "QuizOcean",
    tech: ["Android"],
    tools: ["Kotlin","Jetpack Compose","MVVM","Firebase Auth","Firestore","JLaTeXMath","AdMob","Play Billing"],
    featuredTools: ["Kotlin", "Firestore"],
    category: ['android'],
    accessType: 'play-store',
    suggestedServiceId: 'android',
    shortCapability: "Android quiz & IQ app with OTP auth, LaTeX & leaderboards.",
    summary: "Quiz & IQ-test app with live leaderboards, OTP auth and subscriptions.",
    desc: [
      "Architected a comprehensive educational Android application using Kotlin and Jetpack Compose with a clean MVVM architecture.",
      "Engineered a robust backend infrastructure using Firebase Firestore and Auth, implementing secure OTP verification with custom rate-limiting.",
      "Developed an offline-first experience utilizing a custom network monitoring service to gracefully handle connectivity states.",
      "Integrated complex mathematical formula rendering using JLaTeXMath and implemented logic for standardized IQ tests.",
      "Implemented a highly scalable, paginated real-time leaderboard using Firestore to optimize read operations.",
      "Monetized the application by integrating Google Play Billing for premium subscriptions and Google AdMob."
    ],
    tag: "Kotlin / Firebase",
    branch: "stable",
    link: "https://play.google.com/store/apps/details?id=com.abyss.quizocean",
    icon: GraduationCap
  },
  {
    id: 'jee-mock',
    shortTitle: 'JEE Mock Test Series',
    title: "JEE Mock Test Series",
    tech: ["Android"],
    tools: ["Kotlin","Firestore","Coroutines","Material 3","MathRenderer"],
    featuredTools: ["Kotlin", "Material 3"],
    category: ['android'],
    accessType: 'source',
    suggestedServiceId: 'android',
    shortCapability: "Timed JEE exam simulator in Kotlin with LaTeX equation support.",
    summary: "Timed JEE exam simulator with LaTeX rendering and performance analytics.",
    desc: [
      "Developed a feature-rich, native Android application in Kotlin designed to simulate the Joint Entrance Examination (JEE) with a real-time 3-hour countdown.",
      "Integrated Firebase Firestore via the DAO pattern and Kotlin Coroutines for real-time synchronization of dynamic mock tests.",
      "Incorporated a LaTeX formatter library (MathRenderer) to accurately render complex mathematical and chemical equations.",
      "Engineered a performance analysis module calculating subject-wise marks, accuracy tracking, and comprehensive solution reviews.",
      "Built a modern, edge-to-edge UI using Material 3, DataBinding, Navigation Component, and optimized RecyclerViews."
    ],
    tag: "Kotlin / Android",
    branch: "v1.2",
    link: "https://github.com/Gaurav31U/Android-Application-Mocktest",
    icon: BookOpen
  },
  {
    id: 'artstock',
    shortTitle: 'ArtStock',
    title: "ArtStock",
    tech: ["Django"],
    tools: ["Python","Django ORM","SQLite","Pillow","Docker","Prometheus","Grafana","Loki"],
    featuredTools: ["Django", "Docker"],
    category: ['web', 'backend'],
    accessType: 'source',
    suggestedServiceId: 'web',
    shortCapability: "Django art marketplace with Docker, Prometheus & Grafana.",
    summary: "Art marketplace connecting artists and buyers, with full observability stack.",
    desc: [
      "Developed a comprehensive e-commerce platform using Django and Python to connect artists with buyers, featuring role-based access controls.",
      "Engineered the underlying database schema using Django ORM and SQLite to handle complex relationships between Artists, Customers, Artworks, and Orders.",
      "Integrated image processing capabilities using Pillow to manage and optimize user-uploaded artwork efficiently.",
      "Containerized the application infrastructure using Docker and Docker Compose, streamlining the deployment environment.",
      "Established a robust observability pipeline by deploying Prometheus, Grafana, and Loki for real-time performance monitoring."
    ],
    tag: "Python / Django / Docker",
    branch: "main",
    link: "https://github.com/Gaurav31U/Django-ArtStock-Website",
    icon: ShoppingBag
  },
  {
    id: 'waterways',
    shortTitle: 'WaterWays',
    title: "WaterWays",
    tech: ["Spring Boot"],
    tools: ["Java","Spring Boot","MySQL","Redis","Thymeleaf","Docker Compose","Prometheus","Grafana"],
    featuredTools: ["Spring Boot", "Redis"],
    category: ['web', 'backend'],
    accessType: 'source',
    suggestedServiceId: 'backend',
    shortCapability: "Spring Boot cruise booking platform on MySQL & Redis.",
    summary: "Cruise booking & management platform on Spring Boot, MySQL and Redis.",
    story: {
      problem: "Cruise reservations and dynamic search queries need atomic relational writes so multi-step bookings never leave partial state in MySQL.",
      decision: "Enforce ACID transaction boundaries across MySQL booking operations with Spring @Transactional, paired with Redis caching and Prometheus/Grafana monitoring.",
      evidence: "Design intent: @Transactional guards reservation writes in MySQL while Docker Compose bundles Redis caching and observability (no throughput numbers recorded here).",
    },
    desc: [
      "Developed a comprehensive cruise management web application using Java and Spring Boot, implementing an MVC/MVVM architecture.",
      "Designed a robust MySQL database schema; enforced strict ACID properties utilizing Spring's @Transactional annotations.",
      "Containerized the entire application ecosystem using Docker Compose with the Java backend, Redis for caching, and Prometheus/Grafana.",
      "Engineered role-based administrative and user portals using Thymeleaf, implementing complex SQL queries for dynamic search functionalities."
    ],
    tag: "Java / Spring Boot",
    branch: "main",
    link: "https://github.com/Gaurav31U/WaterWays-Java-Spring-Boot-Project-DBMS",
    icon: Ship
  },
  {
    id: 'mlp-classifier',
    shortTitle: 'MLP Classifier',
    title: "MLP Classifier from Scratch",
    tech: ["ML"],
    tools: ["Python","NumPy","Backpropagation"],
    featuredTools: ["Python", "NumPy"],
    category: ['ai'],
    accessType: 'source',
    suggestedServiceId: 'ai',
    shortCapability: "Multi-layer perceptron neural network built in NumPy.",
    summary: "Neural-network classifier built without ML frameworks.",
    desc: [
      "A highly optimized Multi-Layer Perceptron (MLP) machine learning classifier implemented entirely from scratch without high-level ML wrappers.",
      "Designed for deep understanding of backpropagation, gradient descent, and neural network architectures."
    ],
    tag: "Python / NumPy",
    branch: "legacy",
    link: "https://github.com/Gaurav31U/Multilayer-Perceptron-Classifier-using-Python",
    icon: Cpu
  },
  {
    id: 'core-reconstructions',
    shortTitle: 'Core Software Reconstructions',
    title: "Core Software Reconstructions",
    tech: ["C++ Systems"],
    tools: ["C++","CMake","Sockets","Multithreading"],
    featuredTools: ["C++", "Sockets"],
    category: ['systems', 'backend'],
    accessType: 'source',
    suggestedServiceId: 'perf',
    shortCapability: "HTTP, Git, Redis, DNS, SQLite & BitTorrent rebuilt in C++.",
    summary: "HTTP server, Git, Redis, DNS, SQLite & BitTorrent rebuilt in C++.",
    desc: [
      "Deep-dive systems engineering reconstructing industry-standard software from scratch in C++.",
      "Implementations include: HTTP Server, Git, Redis, DNS Server, SQLite, and BitTorrent.",
      "Focuses on low-level networking, custom parsers, state management, and multi-threading."
    ],
    tag: "Modern C++ / Architecture",
    branch: "dev",
    link: "https://github.com/Gaurav31U/Http-Server-using-Cpp",
    icon: Terminal
  }
];

export const getProjectById = (id, list = projects) =>
  (id ? list.find((p) => p.id === id) ?? null : null);

export const getProjectAccessType = (project) => {
  if (!project) return 'case-only';
  if (project.accessType && ACCESS_META[project.accessType]) {
    if (project.accessType !== 'case-only' && !project.link) return 'case-only';
    return project.accessType;
  }
  return project.link ? 'source' : 'case-only';
};

export const getProjectAccessMeta = (project) => {
  const accessType = getProjectAccessType(project);
  return {
    type: accessType,
    ...ACCESS_META[accessType],
    url: accessType === 'case-only' ? null : project?.link ?? null,
  };
};

export const getProjectCounts = (list = projects) => {
  const total = list.length;
  const playStore = list.filter((p) => getProjectAccessType(p) === 'play-store').length;
  const demo = list.filter((p) => getProjectAccessType(p) === 'demo').length;
  const source = list.filter((p) => getProjectAccessType(p) === 'source').length;
  const caseOnly = list.filter((p) => getProjectAccessType(p) === 'case-only').length;
  return { total, playStore, demo, source, caseOnly };
};

export const HIRING_SUMMARY_DOMAINS = [
  { id: 'android', label: 'Android', projectIds: ['gyandrishti', 'netwire'] },
  { id: 'backend', label: 'Backend', projectIds: ['waterways', 'artstock'] },
  { id: 'systems', label: 'Systems', projectIds: ['gpt2-engine', 'core-reconstructions'] },
];
