export const blog = {
  heading: 'Notes between panels',
  intro: 'Things I figured out, written down before I forget.',
  upcoming: 'Coming soon',
  posts: [
    {
      title: 'Why my poker solver got slower on 8 threads',
      summary: "Four threads hit 6.3 million games a second. Eight managed four million. Here's why.",
      picture: 'blog-pic-1',
    },
    {
      title: 'Two mutexes and a dummy node',
      summary: "How a thread-safe queue lets producers and consumers stay out of each other's way.",
      picture: 'blog-pic-2',
    },
    {
      title: 'What a processor does when it has to wait',
      summary: 'Hazards, stalls and forwarding, from building a RISC-V pipeline.',
      picture: 'blog-pic-3',
    },
  ],
}
