---
title: Fixing a moving average that never recovers from infinity
summary: A C++ moving average returned NaN forever after one infinite value. How inf - inf broke the running sum, and how I fixed it in my first open source bug fix.
status: published
date: 2026-12-29
tags:
  - open-source
  - cpp
project: lrvx
---

> *"On two occasions I have been asked, 'Pray, Mr. Babbage, if you put into the machine wrong figures, will the right answers come out?'"*
>
> Charles Babbage, *Passages from the Life of a Philosopher* (1864)

I noticed that an invalid value in the input caused the moving average calculation to return NaN. Worse, the error propagated to every subsequent result.

[lrvx](https://github.com/lrvx/lrvx) is a C++ framework for building trading systems. I wanted to explore a large C++ codebase and work on a real-world bug. [Issue #804](https://github.com/lrvx/lrvx/issues/804) became my first open source bug fix.

## How one zero price breaks the sum

A return is today's price divided by yesterday's, minus one. If yesterday's price was recorded as zero, the return is infinite.

A simple moving average (SMA) is the mean of the last few values. To stay fast, lrvx keeps a running sum, adding each new value and subtracting the one that drops out. Here is a window of three:

| New value | Window | Running sum | Correct average |
|---|---|---|---|
| 4 | 1, 2, 4 | 7 | 2.33 |
| inf | 2, 4, inf | inf | none |
| 3 | 4, inf, 3 | inf | none |
| 7 | inf, 3, 7 | inf | none |
| 5 | 3, 7, 5 | NaN | 5 |
| 9 | 7, 5, 9 | NaN | 7 |

The sum breaks when infinity leaves. The code subtracts it, and in floating point `inf - inf` is NaN. Any number added to NaN is NaN again, so the sum stays broken.

## NaN was already handled

The class behind the SMA had solved this problem once, for NaN. It kept NaN values out of the sum and counted how many were in the window. While that count was above zero, it returned no average.

I gave infinity the same treatment, with its own counter. This is the half that runs when a value leaves:

```cpp
if (std::isnan(outgoing))
{
  --_nanCount;
}
else if (std::isinf(outgoing))
{
  --_infCount;
}
else
{
  _sum -= outgoing;
}
```

[Full file: `sma.h`, lines 75-86](https://github.com/lrvx/lrvx/blob/57c784a5/include/lrvx/indicator/sma.h#L75-L86)

One shared counter would have worked too. I used two because they make both cases obvious to whoever reads the code next.

Bollinger Bands and CCI, two other indicators, are built on the same class. They had the same bug, and the same change fixed them.

## 19 lines of fix and 224 lines of tests

The issue asked for four cases: plus infinity, minus infinity, both in one window, and one at the very start. Each had to pass for all three indicators, on a full series and one value at a time.

Both in one window is the nastiest case. Plus infinity added to minus infinity is NaN, so the old sum broke before anything had left.

I made my own mess along the way. I edited the code before creating a branch, and my first commit failed on a missing Python package. One test insisted that the same average was both 5 and 7. By the Bollinger tests I'd had enough.

## Five minutes to the first review

I opened [the pull request](https://github.com/lrvx/lrvx/pull/846) expecting nothing for a while. The first review arrived in five minutes.

The reviewer had compared my change with a direct recalculation on 3,000 random series and found no differences. On the old code, about a third of the SMA values were wrong. They wanted the missing tests and an updated comment, so I pushed both. The PR was merged about two hours after I opened it.

## I never read most of lrvx

I changed one header and one test file. The rest of the framework is still a mystery to me, and the fix didn't need it. What it needed was a careful look at the NaN code, where someone had already written most of my answer.
