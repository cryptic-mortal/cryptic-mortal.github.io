---
title: The year of almosts
summary: One year, too many problem statements, a compiler, an internship and a truly impressive number of near misses.
status: published
date: 2026-12-31
tags:
  - new-year
---

> "Don't make promises you can't keep, Mr. Parker."
>
> "Yeah, but those are the best kind."
>
> *The Amazing Spider-Man* (2012)

I started 2026 with two promises: finish my poker solver, and fall in love with C++. The second was not exactly romance. Someone had told me that systems roles want C++, and I wanted an internship.

The first half of the year went the way every sophomore dreams it will. Then the second half walked up and punched me in the face.

## Saying yes, a medical condition

The poker solver is called [NashCore](https://github.com/cryptic-mortal/nash-core). It plays a tiny version of poker against itself millions of times until it becomes very hard to beat. I had promised to finish it in January, but I didn't touch it for months once college started.

I was also doing competitive programming seriously for the first time, which should have been enough. But then came KRITI, our inter-hostel tech competition, where problem statements are graded by how much they will ruin your life. I am drawn to the "high prep" ones like a bee to nectar, so naturally I took one.

Then I took a second one. This was a [smart notification system](https://github.com/cryptic-mortal/speakx) for SpeakX, an English learning app. It had to work out who to notify, what to say and when to say it, without making people uninstall the app.

It was a team project for six. In practice I was Jon Snow in the Battle of the Bastards, facing the whole cavalry and slowly realising that nobody was behind me. I went to classes during the day and worked on it till 4 AM.

It won gold. The judges liked the multi-armed bandit part, where the system keeps trying different messages and leans towards the ones that work. I liked the part where I could sleep.

You would think a person learns from this. During the same weeks, I had also signed up for Microsoft's AI Unlocked hackathon.

We built [Demeter](https://github.com/maydayv7/demeter), a set of AI agents that run a hydroponic farm on their own. I didn't get to contribute as much as I wanted, but I did get the lesson. Until then I had looked down on product development as common sense with slides. It turns out you can build something technically lovely, and if nobody needs it, nobody will stay to admire your vision of the future.

We reached the top 54 teams in India and **ALMOST** made the finals. Our farm was judged a little too far-fetched. I got a CV point and some goodies, so I was at least well equipped for the grief.

By now I could see the pattern. I say yes to an interesting problem statement, and my brain finishes loading three days later. Nearly everything I did this year began with a casual "sure, why not" and ended with me questioning it at 3 AM.

## Coursework, club politics and other injuries

The celebration was cut short by the semester, which had computer architecture, automata theory, databases and a hardware lab. For the lab's open project, I talked my group into building a [dual-core RISC-V processor](https://github.com/cryptic-mortal/MNEMOS-32), mostly because I was learning multithreading at the time. We survived a six-hour synthesis run and were the only group to get an AS, the grade above AA.

The POR saga was running alongside all this. A POR is a Position of Responsibility, which is IIT language for a club post that you fight for in March and complain about by August.

I managed to wreck one club's plans, which shall remain nameless, and **ALMOST** became secretary of another. I ended up as Machine Learning Head of the Coding Club, which was honestly the better deal. My proudest contribution was connecting a PhD researcher with five juniors. That led to a paper or two now in review, and I did very little of the actual work. I believe this is called leadership.

I finally finished NashCore in May. It took five days, after four months of feeling guilty about it.

Those five days came with a compulsory personality development workshop, where we were made to shout "hu ha hu ha" until we had personalities. I shouted when required and wrote my poker solver in between.

Then the results came. I got a nine point something that semester (not flexing) (slightly flexing), which took my overall CPI to **ALMOST** 9.5. I round it up. You would too.

Even Codeforces joined in. My rating climbed to 1599, one point short of Expert, and stayed there just long enough to hurt. Then it was magically corrected to 1600. It's the only ALMOST this year that fixed itself.

## Five days that question your existence

I went home for the summer and prepared for internships like a man going to war. I ground through Striver's DSA sheet. I fell asleep to The Cherno explaining C++ and woke up to him still explaining it. On the side, I read the Green Book, the holy text of quant interviews. I wasn't that keen on quant, but I wanted to give it a shot.

There was also a road trip through Maharashtra, so I could remember what trees look like.

Then intern season arrived. It lasts about five days, and it makes you doubt your ability, your luck and your haircut. I got to the final HR round at a big foreign quant firm, which I will call Big Potato, and **ALMOST** had it. They took nobody from our college, so I have decided this was about the college.

Then another firm, which I will call The Other Potato, said yes. I start next summer, and I'm properly happy about it.

I went home again for Raksha Bandhan, and then the new semester got serious. Operating systems was interesting. Networks was a good read. Optimization was a hell of a course. Game theory was chill. Randomized algorithms I attended with an open mind, and I still couldn't tell you what it was about, which may have been the point.

## The project where I stopped being only a coder

After midsems came the thing I'm most proud of this year. [onnxcc](https://github.com/Coding-Club-IITG/onnxcc) is a compiler and inference engine, written in C++ from scratch, that takes a trained machine learning model and runs it.

Every project before this had one question: does my code work? This one had a team, so the questions multiplied. Does their code fit with mine? Did I explain the task properly, or did I explain it the way I explain things to myself? Will the interface we chose today be a headache in three weeks? (Usually, yes.)

I planned the work, split it up, reviewed pull requests and still wrote code in the same repo. It was slow and hard, and some days the only thing I had to show was that nobody else was stuck.

I don't know if anyone will ever use onnxcc. But it taught me how much of software happens outside the code, and it's the reason I got curious about how big open source projects stay alive.

Somewhere in between, I also entered the Integral Cup by StemVibe. I came 77th, got to round two and **ALMOST** reached the final. I had prepared for a maths contest. It had quietly become a contest of who had the better AI subscription.

## Ninth

Back at the club, we ran a paper discussion and an open session on embeddings, sponsored by OpenAI. Then came Inter IIT Tech Meet 15.0. I knew exactly how packed my semester was, so I gave in to peer pressure immediately. I was also made team lead, so every bad decision now had my name on it.

Our problem came from Sarvam: build a model that listens to Hindi and speaks English while the person is still talking. There was barely anything out there that did this live for Indian languages.

The first fifteen days went into collecting the dataset. The submission was on 11 November and my first endsem was on the 13th. I came this close to sacrificing my grades to nearly two hundred hours of Hindi audio.

Once exams ended, we went back to training, and the model absolutely humbled us. We changed the data, the training and the layers. It refused to learn with a confidence I can only admire. By the final submission of [Syrinx-3B](https://huggingface.co/cryptic-mortal/syrinx-3B), none of us expected much.

Then our team gave a flawless presentation. I mean it, they were brilliant. For a few hours I let myself think about gold.

We came ninth.

There's no bold word in this section because it wasn't an ALMOST. It just hurt. I had spent the year believing that if you put in an unreasonable amount of effort, something reasonable comes out. Sometimes the model doesn't learn, and sometimes the judges don't see what you see. You did your best, and the answer is still nine.

I'd pick the same problem again, though. For a month, a bunch of students were working on something the big labs were still figuring out. I'm told that's a privilege. At 4 AM it felt like a bug.

## Touching grass, finally

In December I went home and returned to onnxcc, who had been very patient with me. I also made my first open source contributions. One [fixed a moving average](../moving-average-nan-infinity/) in lrvx, a C++ trading engine, and [got merged](https://github.com/lrvx/lrvx/pull/846). The other is [still open](https://github.com/CLIUtils/CLI11/pull/1546) in CLI11, so please send good vibes to the maintainers.

I finished the Google DeepMind reinforcement learning playlist, only a year after starting it. I tried a few Linux distros. I annoyed a few professors. I built the website you're reading this on. And I went to Tumjang with my friends.

![Green hills and a winding trail at Tumjang Peak, with clouds rolling in below](/blog/image.png)

*Tumjang Peak. I **ALMOST** considered skydiving from here, face down, without the equipment.*

## What the almosts left behind

I began the year learning C++ because someone said I needed it for an internship. I got the internship. But somewhere along the way, I stopped doing it for that. I just like knowing how things work underneath, and C++ happens to be where they keep the underneath.

As for the promises, NashCore is finished. C++ and I are in a committed relationship, with frequent arguments.

And the almosts? Almost a 9.5, almost secretary, almost Big Potato, almost two different finals. Each one stung. But I wouldn't swap this year for one where everything went to plan, because I've seen my plans.

What I'll really remember is the people who said yes along with me. My projectmates put up with my ideas, my Inter IIT team made ninth place feel like a final, and my friends came up a hill with me.

I still can't say no to an interesting problem statement, and I don't see that changing. So here's to 2027: the same bad decisions, slightly better engineering, and one or two almosts that forget to be almosts.

*If you made it this far, come say hi on [LinkedIn](https://www.linkedin.com/in/manthan-bagade/). I post about some of these projects there, with far fewer jokes.*
