# Algorithms and data structures

## Complexity

### Know the cost of common operations
verb: check
search: big O, complexity, performance
```
# list:  x[i], append, pop()          O(1)
# list:  x in l, insert(0), pop(0)    O(n)
# list:  sorted(l), l.sort()          O(n log n)
# dict, set:  get, add, in            O(1) on average
# deque:  appendleft, popleft         O(1)
# heapq:  push, pop O(log n)    heapify O(n)
# bisect on a sorted list             O(log n)
```
Order of growth: 1 < log n < n < n log n < n² < 2ⁿ < n!

### Measure how running time grows
verb: evaluate
search: timeit, benchmark, scaling
```
from timeit import timeit
for n in [1_000, 10_000, 100_000]:
    data = list(range(n))
    t = timeit(lambda: {{f}}(data), number=10)
    print(n, t)
```
Ten times the input giving a hundred times the time means about O(n²).

## Recursion

### Write a recursive function
verb: define
search: base case, factorial, recursion limit
```
def {{factorial}}(n):
    if n <= 1:                  # base case
        return 1
    return n * {{factorial}}(n - 1)      # smaller problem

import sys
sys.setrecursionlimit({{10_000}})
```

### Remember results already computed
verb: configure
search: memoization, lru_cache, dynamic programming, fibonacci
```
from functools import lru_cache
@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
```
Arguments must be hashable: pass tuples, not lists.

### Solve the Tower of Hanoi
verb: run
search: recursion, divide and conquer
```
def hanoi(n, src="A", dst="C", aux="B"):
    if n == 0:
        return
    hanoi(n - 1, src, aux, dst)
    print(src, "->", dst)
    hanoi(n - 1, aux, dst, src)
```

### Generate all permutations and subsets
verb: create
search: backtracking, combinations, power set
```
def permutations(xs):
    if len(xs) <= 1:
        return [xs]
    return [[x] + p for i, x in enumerate(xs)
            for p in permutations(xs[:i] + xs[i + 1:])]

def subsets(xs):
    if not xs:
        return [[]]
    rest = subsets(xs[1:])
    return rest + [[xs[0]] + s for s in rest]
```

## Searching

### Search a sorted list by halving
verb: find
search: binary search
```
def binary_search(xs, target):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == target:
            return mid
        if xs[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

### Use the built-in binary search
verb: find
search: bisect, insort, insertion point
```
import bisect
i = bisect.bisect_left({{xs}}, {{x}})       # first position where x fits
found = i < len({{xs}}) and {{xs}}[i] == {{x}}
bisect.insort({{xs}}, {{x}})                # insert keeping the order
```

## Sorting

### Insertion sort
verb: sort
search: O(n^2), stable, nearly sorted
```
def insertion_sort(a):
    for i in range(1, len(a)):
        v, j = a[i], i - 1
        while j >= 0 and a[j] > v:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = v
```

### Bubble and selection sort
verb: sort
search: O(n^2), swap
```
def bubble_sort(a):
    for end in range(len(a) - 1, 0, -1):
        for i in range(end):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]

def selection_sort(a):
    for i in range(len(a)):
        m = min(range(i, len(a)), key=a.__getitem__)
        a[i], a[m] = a[m], a[i]
```

### Merge sort
verb: sort
search: divide and conquer, O(n log n), stable
```
def merge_sort(a):
    if len(a) <= 1:
        return a
    m = len(a) // 2
    left, right = merge_sort(a[:m]), merge_sort(a[m:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]
```

### Quick sort
verb: sort
search: pivot, partition
```
import random
def quick_sort(a):
    if len(a) <= 1:
        return a
    p = random.choice(a)
    return (quick_sort([x for x in a if x < p])
            + [x for x in a if x == p]
            + quick_sort([x for x in a if x > p]))
```

### Sort by several criteria
verb: sort
search: key, tuple, itemgetter, attrgetter
```
from operator import itemgetter, attrgetter
sorted({{rows}}, key=itemgetter({{1}}, {{0}}))
sorted({{objs}}, key=attrgetter({{"age"}}), reverse=True)
sorted({{words}}, key=lambda w: (-len(w), w))      # long first, then A-Z
```

## Stacks and queues

### Use a stack (last in, first out)
verb: manage
search: push, pop, peek, LIFO
```
stack = []
stack.append({{x}})        # push
stack[-1]                  # peek
stack.pop()                # pop
not stack                  # empty?
```

### Use a queue (first in, first out)
verb: manage
search: deque, FIFO, popleft, appendleft
```
from collections import deque
q = deque()
q.append({{x}})            # enqueue
q.popleft()                # dequeue
q.appendleft({{x}}); q.pop()      # both ends: a deque
deque(maxlen={{100}})      # keeps only the latest
```

### Check that brackets match
verb: check
search: parentheses, stack application, parser
```
def balanced(s):
    pairs, stack = {")": "(", "]": "[", "}": "{"}, []
    for c in s:
        if c in pairs.values():
            stack.append(c)
        elif c in pairs and (not stack or stack.pop() != pairs[c]):
            return False
    return not stack
```

### Evaluate a postfix expression
verb: compute
search: reverse polish notation, calculator, stack
```
import operator
OPS = {"+": operator.add, "-": operator.sub, "*": operator.mul, "/": operator.truediv}
def postfix(expr):
    st = []
    for tok in expr.split():
        if tok in OPS:
            b, a = st.pop(), st.pop()
            st.append(OPS[tok](a, b))
        else:
            st.append(float(tok))
    return st[0]
```

## Linked lists

### Define a linked list
verb: define
search: node, next, unordered list, add, search, remove
```
class Node:
    def __init__(self, data, nxt=None):
        self.data, self.next = data, nxt

class LinkedList:
    def __init__(self):
        self.head = None

    def add(self, x):                     # at the front, O(1)
        self.head = Node(x, self.head)

    def __iter__(self):
        n = self.head
        while n:
            yield n.data
            n = n.next

    def remove(self, x):
        prev, n = None, self.head
        while n and n.data != x:
            prev, n = n, n.next
        if n is None:
            raise ValueError(x)
        if prev:
            prev.next = n.next
        else:
            self.head = n.next
```

### Reverse a linked list
verb: transform
search: pointers
```
def reverse(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev
```

## Hash tables

### Build a hash table
verb: define
search: hashing, collision, chaining, load factor
```
class HashTable:
    def __init__(self, size=11):
        self.buckets = [[] for _ in range(size)]

    def _bucket(self, key):
        return self.buckets[hash(key) % len(self.buckets)]

    def put(self, key, value):
        b = self._bucket(key)
        for i, (k, _) in enumerate(b):
            if k == key:
                b[i] = (key, value)
                return
        b.append((key, value))

    def get(self, key, default=None):
        return next((v for k, v in self._bucket(key) if k == key), default)
```

### Make your own objects usable as keys
verb: define
search: __hash__, __eq__, frozen dataclass
```
from dataclasses import dataclass
@dataclass(frozen=True)
class {{Point}}:
    x: int
    y: int

seen = {{{Point}}(1, 2)}
```

## Trees

### Define a binary tree and walk through it
verb: define
search: preorder, inorder, postorder, traversal, height
```
class Tree:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def inorder(t):            # sorted order in a search tree
    if t:
        yield from inorder(t.left)
        yield t.val
        yield from inorder(t.right)

def height(t):
    return -1 if t is None else 1 + max(height(t.left), height(t.right))
```
Preorder yields `val` before the children, postorder after them.

### Visit a tree level by level
verb: loop
search: level order, BFS
```
from collections import deque
def levels(root):
    q = deque([root])
    while q:
        t = q.popleft()
        yield t.val
        q.extend(c for c in (t.left, t.right) if c)
```

### Insert and search in a binary search tree
verb: find
search: BST, insert, contains, AVL
```
def insert(t, v):
    if t is None:
        return Tree(v)
    if v < t.val:
        t.left = insert(t.left, v)
    else:
        t.right = insert(t.right, v)
    return t

def contains(t, v):
    while t and t.val != v:
        t = t.left if v < t.val else t.right
    return t is not None
```
O(height): a degenerate tree is O(n); AVL rotations keep the height at O(log n).

### Check whether two trees have the same shape
verb: check
search: tree isomorphism, canonical form
```
def shape(t):
    if t is None:
        return ()
    return tuple(sorted([shape(t.left), shape(t.right)]))

shape({{a}}) == shape({{b}})        # equal up to swapping children
```

## Heaps

### Always take the smallest element first
verb: sort
search: heapq, priority queue, binary heap, heappush, heappop
```
import heapq
h = []
heapq.heappush(h, ({{priority}}, {{item}}))
priority, item = heapq.heappop(h)
heapq.heapify({{xs}})
heapq.nsmallest({{3}}, {{xs}}), heapq.nlargest(3, {{xs}})
```
For a max-heap push negated priorities.

## Graphs

### Store a graph
verb: create
search: adjacency list, adjacency matrix, edges, weighted
```
from collections import defaultdict
graph = defaultdict(dict)
for u, v, w in {{edges}}:
    graph[u][v] = w
    graph[v][u] = w          # remove for a directed graph
```

### Explore a graph breadth first
verb: find
search: BFS, shortest path unweighted, word ladder
```
from collections import deque
def bfs(graph, start):
    prev, q = {start: None}, deque([start])
    while q:
        u = q.popleft()
        for v in graph[u]:
            if v not in prev:
                prev[v] = u
                q.append(v)
    return prev          # follow prev back from the target for the path
```

### Explore a graph depth first
verb: find
search: DFS, topological sort, cycle, connected components
```
def dfs(graph, u, seen=None, order=None):
    seen = set() if seen is None else seen
    order = [] if order is None else order
    seen.add(u)
    for v in graph[u]:
        if v not in seen:
            dfs(graph, v, seen, order)
    order.append(u)          # reversed order = topological sort of a DAG
    return order
```

### Find the shortest weighted paths
verb: find
search: Dijkstra, shortest path, priority queue
```
import heapq
def dijkstra(graph, start):
    dist = {start: 0}
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in graph[u].items():
            if d + w < dist.get(v, float("inf")):
                dist[v] = d + w
                heapq.heappush(pq, (d + w, v))
    return dist
```
Weights must not be negative.

### Connect all nodes at minimum cost
verb: find
search: minimum spanning tree, Prim
```
import heapq
def prim(graph, start):
    seen, tree = {start}, []
    pq = [(w, start, v) for v, w in graph[start].items()]
    heapq.heapify(pq)
    while pq:
        w, u, v = heapq.heappop(pq)
        if v not in seen:
            seen.add(v)
            tree.append((u, v, w))
            for x, wx in graph[v].items():
                heapq.heappush(pq, (wx, v, x))
    return tree
```

## Dynamic programming

### Compare two sequences by edit distance
verb: compute
search: Levenshtein, dynamic programming, DTW
```
def edit_distance(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[-1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]
```

### Align two sequences
verb: compute
search: Needleman-Wunsch, global alignment, DNA, protein, traceback
```
def align(a, b, match=1, mismatch=-1, gap=-2):
    n, m = len(a), len(b)
    S = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): S[i][0] = i * gap
    for j in range(m + 1): S[0][j] = j * gap
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            diag = S[i-1][j-1] + (match if a[i-1] == b[j-1] else mismatch)
            S[i][j] = max(diag, S[i-1][j] + gap, S[i][j-1] + gap)
    x, y, i, j = "", "", n, m
    while i or j:
        if i and j and S[i][j] == S[i-1][j-1] + (match if a[i-1] == b[j-1] else mismatch):
            x, y, i, j = a[i-1] + x, b[j-1] + y, i - 1, j - 1
        elif i and S[i][j] == S[i-1][j] + gap:
            x, y, i = a[i-1] + x, "-" + y, i - 1
        else:
            x, y, j = "-" + x, b[j-1] + y, j - 1
    return S[n][m], x, y
```
Local alignment (Smith-Waterman): clip scores at 0 and trace back from the maximum.

### Count the fewest coins
verb: compute
search: coin change, bottom-up
```
def min_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        best[a] = 1 + min((best[a - c] for c in coins if c <= a), default=float("inf"))
    return best[amount]
```

## Game search

### Choose a move with minimax
verb: find
search: tic-tac-toe, alpha-beta pruning, adversarial search
```
def minimax(state, maximizing, alpha=-float("inf"), beta=float("inf")):
    if state.is_over():
        return state.score(), None          # score from the maximiser's view
    best_move = None
    best = -float("inf") if maximizing else float("inf")
    for move in state.legal_moves():
        val, _ = minimax(state.play(move), not maximizing, alpha, beta)
        if (val > best) if maximizing else (val < best):
            best, best_move = val, move
        if maximizing:
            alpha = max(alpha, best)
        else:
            beta = min(beta, best)
        if beta <= alpha:
            break                           # prune
    return best, best_move
```
`state.play(move)` must return a new state.

### Choose a move with Monte Carlo tree search
verb: find
search: MCTS, UCT, selection, expansion, simulation, backpropagation
```
import math, random
class Node:
    def __init__(self, state, parent=None, move=None):
        self.state, self.parent, self.move = state, parent, move
        self.children, self.n, self.w = [], 0, 0
        self.untried = list(state.legal_moves())

def uct(parent, c=1.4):
    return max(parent.children,
               key=lambda k: k.w / k.n + c * math.sqrt(math.log(parent.n) / k.n))

def mcts(root_state, n_iter=1000):
    root = Node(root_state)
    for _ in range(n_iter):
        node = root
        while not node.untried and node.children:        # selection
            node = uct(node)
        if node.untried:                                 # expansion
            m = node.untried.pop()
            node.children.append(Node(node.state.play(m), node, m))
            node = node.children[-1]
        s = node.state
        while not s.is_over():                           # simulation
            s = s.play(random.choice(list(s.legal_moves())))
        while node.parent:                               # backpropagation
            node.n += 1
            node.w += s.reward(node.parent.state.player)  # 1 win, 0.5 draw, 0 loss
            node = node.parent
        root.n += 1
    return max(root.children, key=lambda k: k.n).move
```
