import { Globe, Smartphone, Server, Box, Sparkles, Gauge } from 'lucide-react';

export const services = [
  {
    id: 'web',
    title: 'Full-Stack Web Apps',
    icon: Globe,
    color: 'var(--accent-cyan)',
    pitch: 'Responsive, production-ready web apps from idea to deployment.',
    points: ['React front-ends & dashboards', 'REST APIs with auth & roles', 'Django / Spring Boot / Node backends', 'Docker deployment on AWS'],
    stack: ['React', 'Node.js', 'Django', 'Spring Boot'],
  },
  {
    id: 'android',
    title: 'Android Apps',
    icon: Smartphone,
    color: 'var(--accent-green)',
    pitch: 'Native Kotlin apps that are fast, polished and ready to monetise.',
    points: ['Jetpack Compose UI, MVVM', 'Firebase Auth & Firestore sync', 'Play Billing & AdMob', 'Play Store publishing'],
    stack: ['Kotlin', 'Compose', 'Firebase'],
  },
  {
    id: 'backend',
    title: 'Backend & APIs',
    icon: Server,
    color: 'var(--accent-amber)',
    pitch: 'Scalable services that stay reliable as your traffic grows.',
    points: ['Microservices & event pipelines', 'Kafka, Redis caching, MySQL/Postgres', 'CI/CD with GitHub Actions', 'Logging & monitoring (Grafana)'],
    stack: ['Java', 'Kafka', 'Redis', 'Docker'],
  },
  {
    id: '3d',
    title: 'Interactive 3D & Simulations',
    icon: Box,
    color: 'var(--accent-cyan)',
    pitch: 'Explorable 3D scenes, physics rigs and WebGL experiences that run at 60 FPS.',
    points: ['Three.js / React Three Fiber scenes', 'Exploded teardowns & kinematics', 'Math & scientific visualisations', 'Smooth 60 FPS on real devices'],
    stack: ['Three.js', 'R3F', 'GSAP'],
  },
  {
    id: 'ai',
    title: 'AI Integration',
    icon: Sparkles,
    color: 'var(--accent-green)',
    pitch: 'Add useful AI features to your product — cloud or fully on-device.',
    points: ['LLM-powered features & chat', 'On-device models (llama.cpp, ONNX)', 'Text-to-speech & document AI', 'Custom ML models from scratch'],
    stack: ['LLMs', 'ONNX', 'Python'],
  },
  {
    id: 'perf',
    title: 'Performance & Bug Fixing',
    icon: Gauge,
    color: 'var(--accent-amber)',
    pitch: 'Slow queries, crashes or messy code? I find the root cause and fix it.',
    points: ['Profiling & query optimisation', 'Algorithmic speed-ups', 'Concurrency & race-condition fixes', 'Code reviews & refactoring'],
    stack: ['C++', 'Java', 'SQL'],
  },
];

// PF-18: Client goal mappings linking non-technical goals to a service and case study by ID.
export const clientGoals = [
  {
    id: 'android-app',
    label: 'An Android app',
    serviceId: 'android',
    projectId: 'gyandrishti',
    note: 'Native Kotlin & Jetpack Compose apps designed for real devices and Play Store releases.',
  },
  {
    id: 'ai-feature',
    label: 'An AI feature',
    serviceId: 'ai',
    projectId: 'habitquest',
    note: 'Multi-provider LLM integrations or private on-device AI with dependable offline fallbacks.',
  },
  {
    id: 'interactive-lesson',
    label: 'An interactive lesson',
    serviceId: '3d',
    projectId: 'abyss',
    note: 'Interactive 3D simulations and math/science visualisations running directly in the browser.',
  },
];

// PF-14: Illustrative Android booking scenario carried consistently through each stage.
export const processStages = [
  {
    id: 'discovery',
    title: 'Discovery Call',
    desc: 'A focused call to understand your goals, users and technical constraints.',
    example: {
      scenarioLabel: 'Illustrative project',
      summary: 'See sample discovery question (Android booking app)',
      heading: 'Clarify the booking cancellation rule early',
      body: 'Confirm whether customers can cancel an upcoming booking inside the Android app, and whether cancelling releases the time slot immediately—so one decision drives the screen states and backend model.',
    },
  },
  {
    id: 'scope',
    title: 'Scope & Estimate',
    desc: 'Clear milestones, architecture choices and a fixed quote or hourly estimate.',
    example: {
      scenarioLabel: 'Illustrative project',
      summary: 'See sample scope item (Android booking app)',
      heading: 'Define booking states and cancellation boundary',
      body: 'List the booking list, reservation confirmation, and cancellation action as discrete deliverables, specifying that an active booking can be cancelled before the agreed slot cutoff.',
    },
  },
  {
    id: 'build',
    title: 'Build & Demo',
    desc: 'Short iterative sprints with live demos so you can inspect and steer early.',
    example: {
      scenarioLabel: 'Illustrative project',
      summary: 'See sample demo checks (Android booking app)',
      heading: 'Verify booking and cancellation flow on device',
      body: 'Demonstrate creating a slot, viewing it offline from local cache, and cancelling the booking—confirming the UI reflects the cancelled state cleanly without duplicate actions.',
    },
  },
  {
    id: 'launch',
    title: 'Launch & Support',
    desc: 'Deployment, handover documentation and post-launch maintenance.',
    example: {
      scenarioLabel: 'Illustrative project',
      summary: 'See sample handover checklist (Android booking app)',
      heading: 'Deliver repository, build steps, and check record',
      body: 'Hand over source access, reproducible build notes, configuration checklist, and verification steps covering booking creation and cancellation edge cases.',
    },
  },
];

export const getServiceById = (id, list = services) =>
  (id ? list.find((s) => s.id === id) ?? null : null);
