/** `at` is [x, y, width] in the 1440px-wide art; used by the wide layout only. */
export type Spot = [x: number, y: number, w: number]

export interface Entry {
  title: string
  strong?: boolean
  at: Spot
  lines?: { text: string; small?: boolean; at: Spot }[]
}

export const resume = {
  heading: 'The origin story',
  intro: 'Computer science at IIT Guwahati, class of 2028.',
  timelineHeading: 'Leadership, education and achievements',
  years: [
    {
      year: '2026',
      at: [76, 686, 140] as Spot,
      entries: [
        {
          title: 'Machine Learning Head, Coding Club, IIT Guwahati',
          strong: true,
          at: [276, 696, 540],
          lines: [
            { text: 'Apr 2026 to present', small: true, at: [276, 726, 540] },
            { text: 'Leading a core team of 20 juniors through ML and deep learning projects.', at: [276, 752, 520] },
          ],
        },
        { title: 'Gold, Kriti 2026, Smart Notification Challenge (SpeakX)', at: [276, 824, 540] },
        { title: 'Top 55 teams, Microsoft AI Unlocked hackathon', at: [276, 862, 540] },
      ] as Entry[],
    },
    {
      year: '2025',
      at: [76, 916, 140] as Spot,
      entries: [{ title: 'Bronze among 23 IITs, Inter IIT Tech Meet 14.0 (Pathway)', at: [276, 926, 500] }] as Entry[],
    },
    {
      year: '2024',
      at: [76, 986, 140] as Spot,
      entries: [
        {
          title: 'B.Tech, Computer Science and Engineering',
          strong: true,
          at: [276, 996, 540],
          lines: [
            { text: '2024 to present', small: true, at: [276, 1026, 540] },
            { text: 'IIT Guwahati. CGPA 9.5', at: [276, 1052, 540] },
          ],
        },
        { title: 'All India Rank 490, JEE Advanced, of 1.8 lakh+ students', at: [276, 1084, 540] },
        { title: 'All India Rank 875, JEE Main, of 14.5 lakh+ students', at: [276, 1116, 540] },
        { title: 'Senior Secondary, CBSE', strong: true, at: [276, 1152, 540], lines: [{ text: '96.0%', at: [276, 1180, 540] }] },
      ] as Entry[],
    },
    {
      year: '2023',
      at: [76, 1216, 140] as Spot,
      entries: [{ title: 'SAT 1490/1600, 97th percentile worldwide', at: [276, 1226, 540] }] as Entry[],
    },
    {
      year: '2022',
      at: [76, 1286, 140] as Spot,
      entries: [{ title: 'Secondary, ICSE', strong: true, at: [276, 1296, 540], lines: [{ text: '95.5%', at: [276, 1324, 300] }] }] as Entry[],
    },
  ],
  cpHeading: 'Competitive programming',
  stats: [
    { value: '1600', label: 'Codeforces peak rating, Expert', valueAt: [916, 602, 440] as Spot, labelAt: [924, 744, 440] as Spot, big: true },
    { value: '383', label: 'Codeforces problems solved', valueAt: [920, 800, 440] as Spot, labelAt: [924, 890, 440] as Spot },
    { value: '1,012', label: 'Best global rank, Codeforces Round 1099 (Div. 2)', valueAt: [920, 946, 440] as Spot, labelAt: [924, 1036, 470] as Spot },
  ],
  skillsHeading: 'Skills',
  skills: [
    { name: 'Languages', items: 'C, C++, Python, MySQL, Verilog', at: [912, 1200, 460] as Spot },
    { name: 'Machine learning', items: 'PyTorch, Scikit-Learn, NumPy, Pandas', at: [912, 1290, 460] as Spot },
    { name: 'Working knowledge', items: 'LangChain, LangGraph, YOLO', at: [912, 1380, 460] as Spot },
    { name: 'Tools', items: 'Linux, Git, LaTeX', at: [912, 1470, 460] as Spot },
  ],
}
