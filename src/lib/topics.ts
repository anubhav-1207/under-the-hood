export const TOPICS = [
  {
    slug: "technology",
    name: "Technology",
    index: "01",
    scope: "Tools, platforms, networks and the systems that quietly organise daily life.",
    description:
      "The artefacts and infrastructures we build, and the habits they build in us. Technology is never only a tool; it is a set of decisions about how life will be arranged.",
    questions: [
      "Who benefits from a system becoming the default?",
      "What does a tool ask of the people who use it?",
      "Which conveniences are worth the dependencies they create?",
    ],
  },
  {
    slug: "computer-science",
    name: "Computer Science",
    index: "02",
    scope: "Computation, languages, algorithms, architecture and the cost of abstraction.",
    description:
      "How machines come to carry meaning, and what that meaning costs. From a keystroke travelling through an operating system to the assumptions buried in a complexity bound.",
    questions: [
      "What does an abstraction hide, and who pays for it?",
      "Which costs survive outside the idealised model?",
      "When is a program's behaviour actually predictable?",
    ],
  },
  {
    slug: "engineering",
    name: "Engineering",
    index: "03",
    scope: "Structures, machines, grids and the discipline of designing for failure.",
    description:
      "The art of making things that hold. Bridges, power grids and machines are arguments about risk: every joint, margin and backup is a judgement about what can go wrong.",
    questions: [
      "How much failure should a design expect?",
      "Where should redundancy live: in the part, or in the system?",
      "What do maintenance records know that blueprints do not?",
    ],
  },
  {
    slug: "science",
    name: "Science",
    index: "04",
    scope: "Physics, biology, psychology and the patient work of testing explanations.",
    description:
      "Careful attention to how the world actually behaves. Science is less a body of facts than a set of habits: measure, model, predict, and let the world talk back.",
    questions: [
      "What would change our minds?",
      "Where does a tidy model stop being useful?",
      "How do instruments shape what counts as an observation?",
    ],
  },
  {
    slug: "philosophy",
    name: "Philosophy",
    index: "05",
    scope: "Knowledge, ethics, logic and the assumptions beneath practical life.",
    description:
      "The questions that remain after the technical work is done. Philosophy is not decoration on top of other fields; it is what we are already doing, usually without noticing.",
    questions: [
      "What are we assuming when we call something obvious?",
      "Can a system be neutral if it was built by someone?",
      "What do we owe people we will never meet?",
    ],
  },
  {
    slug: "ideas",
    name: "Ideas & Observations",
    index: "06",
    scope: "Short inquiries, cultural notes and connections across disciplines.",
    description:
      "Essays that refuse a single category. Observations about defaults, habits, language and the small arrangements that turn out to be large ideas in disguise.",
    questions: [
      "What ordinary thing deserves a closer look?",
      "Which idea connects two fields that rarely speak?",
      "What changes if we describe the problem differently?",
    ],
  },
] as const;

export type Topic = (typeof TOPICS)[number];
export type TopicSlug = (typeof TOPICS)[number]["slug"];

export const TOPIC_SLUGS = TOPICS.map((topic) => topic.slug) as [
  TopicSlug,
  ...TopicSlug[],
];

export function getTopic(slug: string): Topic | undefined {
  return TOPICS.find((topic) => topic.slug === slug);
}
