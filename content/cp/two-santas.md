---
title: Two Santas
summary: ABC 489 Problem E
status: published
date: 2026-12-25
problem: https://atcoder.jp/contests/abc489/tasks/abc489_e
---

### Attempt - 1
Consider that Santa 1 follows the i\textsuperscript{th} plan. It cover the houses [$S_i$, $(S_i + L_i - 1) $ mod $M + 1$). Let $X_i$ be number of plans which cover both $((S_i - 1) - 1)$ mod $M + 1$ and $(S_i + L_i - 1) $ mod $M + 1$. Let $X = \sum_{i=1}^{n} X_i$. It is easy to see the answer will be $X/2$. 
::: failed
Even if you find this, it may not give correct answer. Consider this case below.
![](/blog/image-2.png#ink)
:::

### Attempt 2
Similarly as [Attempt-1](#Attempt---1) consider the i\textsuperscript{th} plan. After covering the houses [$S_i$, $(S_i + L_i - 1) $ mod $M + 1$) the houses left are from $(S_i + L_i - 1) $ mod $M + 1$ to $((S_i - 1) - 1)$ mod $M + 1$.

We can treat this problem now as a problem for finding count of intervals containing the i\textsuperscript{th} interval but with wrapped around endpoints. This can be solved by taking first normalizing intervals from [1,2M].

::: Answer (AI-assisted)
Represent each plan $j$ as two shifted copies, $[S_j, S_j + L_j)$ and $[S_j + M, S_j + L_j + M)$, and express the uncovered complement of plan $i$ as the single query $[S_i + L_i, S_i + M)$. Because $L_j \lt M$, the two copies of any plan are strictly disjoint (so no plan is double-counted or matches itself), reducing circular coverage to a direct linear containment check: count all stored intervals $[x, y)$ satisfying $x \le S_i + L_i$ and $y \ge S_i + M$. Sorting both the $2N$ intervals and $N$ queries by their left endpoint lets us sweep with two pointers, inserting all intervals with $x \le A_i$ into a GNU `pb_ds` `ordered_set` (storing `{y, id}` pairs to handle duplicates) and counting how many active endpoints satisfy $y \ge B_i$. Summing these counts across all $N$ queries and dividing by $2$ (since each valid unordered pair is counted twice) gives the final answer in $O(N \log N)$ time.
:::

```cpp
#include <ext/pb_ds/assoc_container.hpp>
#include <ext/pb_ds/tree_policy.hpp>

struct interval {
    int x;
    int type;
    int y;
};

bool cmp(const interval& a, const interval& b) {
    if(a.x!=b.x) return a.x<b.x;
    return a.type<b.type;
}

void solve() {
    int n,m;
    cin>>n>>m;
    vector<interval> v(3*n);
    for(int i = 0;i<n;i++) {
        int s,l;
        cin>>s>>l;
        v.push_back({s,0,s+l});
        v.push_back({s+m,0,s+l+m});
        v.push_back({s+l,1,s+m});
    }
    sort(all(v),cmp);
    ordered_set<pair<int,int>> s;
    ll res = 0;
    int id = 0;
    for(auto& e : v) {
        if(e.type) {
            res += 1LL*(s.size()-s.order_of_key({e.y,-1}));
        } else s.insert({e.y,id++});
    }
    cout<<res/2<<"\n";
}
```
