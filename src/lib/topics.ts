export const TOPICS = [
  {
    slug: "programming-languages",
    name: "Programming Languages",
    index: "01",
    scope: "Lexing, parsing, type systems, compilers and runtimes.",
    description:
      "How source text acquires meaning. Grammars, type systems, evaluation strategies and the machinery that turns notation into behaviour.",
    questions: [
      "What does a type system actually let us prove?",
      "When is a program's meaning fixed, and by whom?",
      "Why do error messages get worse as compilers get smarter?",
    ],
  },
  {
    slug: "computer-architecture",
    name: "Computer Architecture",
    index: "02",
    scope: "Instruction sets, pipelines, memory hierarchies and the physical substrate.",
    description:
      "The constraints beneath every abstraction: what a processor executes, where data waits, and why the memory hierarchy shapes software.",
    questions: [
      "Where does the memory hierarchy stop paying for itself?",
      "How much parallelism can an ordinary program actually use?",
      "What is an instruction set really an interface between?",
    ],
  },
  {
    slug: "algorithms",
    name: "Algorithms",
    index: "03",
    scope: "Cost models, data structures and the analysis of growth.",
    description:
      "What scales, what stalls and what only looks efficient. The mathematics of cost, and the machine conditions that complicate it.",
    questions: [
      "Which costs matter outside the idealised RAM model?",
      "When does an amortised bound mislead?",
      "How should we compare algorithms on real hardware?",
    ],
  },
  {
    slug: "artificial-intelligence",
    name: "Artificial Intelligence",
    index: "04",
    scope: "Learning systems, representations, optimisation and inference.",
    description:
      "The mathematics of learning systems: representations, gradients, generalisation and the uncomfortable limits of statistical inference.",
    questions: [
      "What is a model actually optimising?",
      "Why does scale change behaviour rather than merely improve it?",
      "Can we interpret a representation we did not design?",
    ],
  },
  {
    slug: "mathematics",
    name: "Mathematics",
    index: "05",
    scope: "Discrete structures, proofs, probability and models of computation.",
    description:
      "The structures that make computation precise: logic, graphs, linear algebra, probability and the cost models we reason inside.",
    questions: [
      "Which abstractions make a proof tractable?",
      "How do discrete structures shape the algorithms we can write?",
      "What can a mathematical cost model prove about a real machine?",
    ],
  },
  {
    slug: "systems-engineering",
    name: "Systems Engineering",
    index: "06",
    scope: "Operating systems, concurrency, storage and software that keeps running.",
    description:
      "Software that must survive contact with hardware, time and other software: processes, scheduling, concurrency, storage and failure.",
    questions: [
      "How do we make concurrency comprehensible?",
      "What fails first when a system is under load?",
      "Where should complexity live: in the runtime, the operator, or the reader?",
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
