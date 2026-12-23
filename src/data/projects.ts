import { flagshipArt } from './artwork'

export interface Link {
  label: string
  href: string
}

export interface Project {
  title: string
  description: string
  tech: string
  cover: string
  links: Link[]
  /** Has a playable demo, shown when config.showPlayAgainst is on. */
  playable?: boolean
  /** Spans the whole row, with the cover beside the text. */
  wide?: boolean
}

const code = (repo: string): Link => ({ label: 'View code', href: `https://github.com/cryptic-mortal/${repo}` })

export const projectsCopy = {
  mainHeading: 'Main quests',
  sideHeading: 'Side quests',
}

export const flagship = {
  title: 'onnxcc',
  description:
    "I'm leading this one with Coding Club, IIT Guwahati. It's ongoing, and the details are kept secret for now. sssshhhhh!!",
  cover: flagshipArt,
}

export const mainProjects: Project[] = [
  {
    title: 'NashCore',
    description: 'A Leduc poker solver that learns by playing itself at 6.3 million games a second.',
    tech: 'C++20, lock-free threads, MCCFR',
    cover: 'projects-cover-01-cards',
    links: [code('nash-core')],
    playable: true,
  },
  {
    title: 'V.O.R.T.E.X',
    description:
      'A portfolio manager that explains its trades. 31.92% annual return in testing, after transaction costs, against 9.05% for the NIFTY 50. I did the data analysis, the LSTM and graph model integration, the transaction costs and all of the explainability.',
    tech: 'Actor-critic RL (PPO), inverse RL, graph attention, LSTM, sparse autoencoders',
    cover: 'projects-cover-02-spiral',
    links: [code('V.O.R.T.E.X')],
  },
  {
    title: 'MNEMOS32',
    description: 'A five-stage RISC-V processor with hazard detection and forwarding. It has a multi-cycle multiplier and divider, and atomic instructions that keep two cores in sync.',
    tech: 'Verilog, RV32IMA',
    cover: 'projects-cover-03-chip',
    links: [code('MNEMOS-32')],
    wide: true,
  },
]

export const sideProjects: Project[] = [
  {
    title: 'Demeter',
    description:
      'AI agents that watch and run a hydroponic farm around the clock. I built the physics simulation and the machine learning, including a physics-informed neural network, a contextual bandit that picks the strategy, and the plant image models.',
    tech: 'Python, PyTorch, CLIP, YOLO, FastAPI, Azure',
    cover: 'projects-cover-04-greenhouse',
    links: [code('demeter')],
  },
  {
    title: 'ThreadSafe Queue',
    description: 'A C++ queue where a producer and a consumer can work at once, because each end has its own lock.',
    tech: 'C++, fine-grained locking',
    cover: 'bi-queue',
    links: [code('ThreadSafe-Queue')],
  },
  {
    title: 'Dungeon Master',
    description: 'An AI game master: five agents run the story and remember what you did.',
    tech: 'Python, LangChain, Gemini, ChromaDB',
    cover: 'bi-dungeon',
    links: [code('Dungeon-Master')],
  },
  {
    title: 'Smart notifications',
    description: 'Built under SpeakX. Decides who to notify, what to say and when. Gold at Kriti 2026.',
    tech: 'Python, LLMs, user segmentation',
    cover: 'bi-speakx',
    links: [code('speakx')],
  },
  {
    title: 'Smart surveillance',
    description: 'Finds people on CCTV and recognises them when they come back.',
    tech: 'Python, YOLO, InsightFace',
    cover: 'bi-cctv',
    links: [code('CCTV-Face-Detection---Verfication')],
  },
  {
    title: 'ML from scratch',
    description: 'Regression, Gaussian processes and spectral clustering, built from the maths up.',
    tech: 'Python, Jupyter',
    cover: 'bi-scratch',
    links: [code('from-scratch')],
  },
]
