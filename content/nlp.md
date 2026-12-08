# NLP (NLTK, gensim)

## Set up

### Install and download the language data
verb: configure
search: pip, nltk.download, punkt, stopwords, wordnet
```
# pip install nltk gensim
import nltk
nltk.download("punkt_tab")      # tokenizer
nltk.download("stopwords")
nltk.download("wordnet")
nltk.download("brown")          # example corpora: brown, reuters
```

### Use an example corpus
verb: load
search: brown, reuters, sents, words
```
from nltk.corpus import brown, reuters
sentences = [[w.lower() for w in s] for s in brown.sents()]
reuters.words()[:20]
```

## Clean and tokenise

### Clean raw text with regular expressions
verb: clean
search: re.sub, html, urls, punctuation, lowercase
```
import re
def clean(text):
    text = text.lower()
    text = re.sub(r"<[^>]+>", " ", text)          # HTML tags
    text = re.sub(r"https?://\S+", " ", text)     # links
    text = re.sub(r"[^a-z0-9' ]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()
```

### Split into sentences and words
verb: transform
search: word_tokenize, sent_tokenize
```
from nltk.tokenize import word_tokenize, sent_tokenize
sent_tokenize({{text}})
word_tokenize({{text}})
```

### Remove stop words and reduce words to a base form
verb: clean
search: stopwords, PorterStemmer, WordNetLemmatizer
```
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer, WordNetLemmatizer
stop = set(stopwords.words({{"english"}}))
words = [w for w in {{words}} if w.isalpha() and w not in stop]
[PorterStemmer().stem(w) for w in words]                 # studies -> studi
[WordNetLemmatizer().lemmatize(w) for w in words]        # studies -> study
```

## Counts and language models

### Count words and n-grams
verb: count
search: FreqDist, ngrams, bigrams, trigrams
```
from nltk import FreqDist, bigrams, trigrams
from nltk.util import ngrams
FreqDist({{words}}).most_common({{10}})
FreqDist(bigrams({{words}})).most_common(10)
list(ngrams({{words}}, {{4}}))
```

### Build a trigram language model
verb: train
search: n-gram model, next word prediction, probability
```
from collections import defaultdict, Counter
from nltk import trigrams
model = defaultdict(Counter)
for s in {{sentences}}:
    for a, b, c in trigrams(s, pad_left=True, pad_right=True):
        model[(a, b)][c] += 1

def prob(a, b, c):
    n = sum(model[(a, b)].values())
    return model[(a, b)][c] / n if n else 0.0
```
`None` marks the start and end of a sentence.

### Generate text from the counts
verb: run
search: sampling, random, markov
```
import random
w1, w2, out = None, None, []
while True:
    options = model[(w1, w2)]
    w3 = random.choices(list(options), weights=list(options.values()))[0]
    if w3 is None or len(out) > {{50}}:
        break
    out.append(w3)
    w1, w2 = w2, w3
print(" ".join(out))
```

### Measure perplexity
verb: evaluate
search: language model quality, smoothing, cross-entropy
```
import math
def perplexity(sentence, V, k={{1}}):        # add-k smoothing
    logp, n = 0.0, 0
    for a, b, c in trigrams(sentence, pad_left=True, pad_right=True):
        ctx = model[(a, b)]
        logp += math.log((ctx[c] + k) / (sum(ctx.values()) + k * V))
        n += 1
    return math.exp(-logp / n)
```

## Vocabulary and tokens

### Map words to numbers for a network
verb: transform
search: vocabulary, encode, decode, padding, unknown
```
from collections import Counter
counts = Counter(w for s in {{sentences}} for w in s)
itos = ["<pad>", "<unk>"] + [w for w, c in counts.most_common({{10000}}) if c >= 2]
stoi = {w: i for i, w in enumerate(itos)}
encode = lambda s: [stoi.get(w, 1) for w in s]
decode = lambda ids: " ".join(itos[i] for i in ids)
```

### Make skip-gram training pairs
verb: create
search: word2vec, context window, negative sampling
```
def skipgrams(ids, window={{2}}):
    for i, center in enumerate(ids):
        for j in range(max(0, i - window), min(len(ids), i + window + 1)):
            if i != j:
                yield center, ids[j]
```

### Learn byte-pair encoding merges
verb: train
search: BPE, subword tokenizer
```
from collections import Counter
def bpe(words, n_merges={{100}}):
    vocab = Counter(tuple(w) + ("</w>",) for w in words)
    merges = []
    for _ in range(n_merges):
        pairs = Counter()
        for w, c in vocab.items():
            for p in zip(w, w[1:]):
                pairs[p] += c
        if not pairs:
            break
        best = pairs.most_common(1)[0][0]
        merges.append(best)
        new = Counter()
        for w, c in vocab.items():
            out, i = [], 0
            while i < len(w):
                if w[i:i + 2] == best:
                    out.append(w[i] + w[i + 1]); i += 2
                else:
                    out.append(w[i]); i += 1
            new[tuple(out)] += c
        vocab = new
    return merges
```

## Word vectors

### Train word2vec
verb: train
search: gensim, Word2Vec, skip-gram, CBOW, embeddings
```
from gensim.models import Word2Vec
w2v = Word2Vec(sentences={{sentences}}, vector_size=100, window=5, min_count=5,
               sg=1, workers={{4}}, epochs=5)       # sg=0 for CBOW
w2v.save({{"w2v.model"}})
w2v = Word2Vec.load({{"w2v.model"}})
```

### Explore the word vectors
verb: find
search: most_similar, similarity, analogy, wv
```
w2v.wv[{{"king"}}]                         # the vector
w2v.wv.most_similar({{"king"}}, topn=5)
w2v.wv.similarity({{"king"}}, {{"queen"}})
w2v.wv.most_similar(positive=["king", "woman"], negative=["man"])
w2v.wv.index_to_key[:10]                   # vocabulary, most frequent first
```
