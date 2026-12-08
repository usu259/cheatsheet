# h5py

## Open and inspect

### Open a file and see what it contains
verb: inspect
search: File, keys, visit, structure, tree
```
import h5py
with h5py.File({{"data.h5"}}, "r") as f:
    print(list(f.keys()))
    f.visit(print)                 # the whole tree
    d = f[{{"group/dataset"}}]
    print(d.shape, d.dtype)
```
`"r"` reads, `"w"` creates or overwrites, `"a"` appends, `"r+"` modifies an existing file.

### Look at a file from the command line
verb: inspect
search: h5ls, h5dump
```
h5ls -r {{data.h5}}
h5dump -H {{data.h5}}
```

### Loop over groups and datasets
verb: loop
search: items, Group, Dataset
```
for name, obj in f.items():
    if isinstance(obj, h5py.Dataset):
        print(name, obj.shape)
```

## Read

### Read a whole dataset or only a slice
verb: load
search: slice, memory, partial read
```
a = f[{{"x"}}][:]            # everything in memory, as a NumPy array
a = f[{{"x"}}][{{10}}:{{20}}]        # only that part is read from disk
v = f[{{"scalar"}}][()]
```
Without `[...]` you hold a reference to the file, which stops working once you close it.

### Read attributes
verb: load
search: attrs, metadata
```
f[{{"x"}}].attrs[{{"units"}}]
dict(f.attrs)
```

### Read strings
verb: load
search: asstr, decode, bytes
```
names = f[{{"names"}}].asstr()[:]
```
Without `asstr()` you get bytes.

## Write

### Save arrays to a file
verb: save
search: create_dataset, compression, gzip, chunks
```
with h5py.File({{"out.h5"}}, "w") as f:
    f.create_dataset({{"x"}}, data={{a}}, compression="gzip", chunks=True)
    f[{{"x"}}].attrs[{{"units"}}] = {{"m"}}
```

### Organise data into groups
verb: create
search: create_group, folders
```
g = f.create_group({{"train"}})
g.create_dataset({{"x"}}, data={{a}})
f[{{"train/x"}}]
```

### Append data a little at a time
verb: save
search: resize, maxshape, append
```
d = f.create_dataset({{"x"}}, shape=(0, {{64}}), maxshape=(None, {{64}}),
                     dtype="f4", chunks=True)
d.resize(d.shape[0] + len({{new_rows}}), axis=0)
d[-len({{new_rows}}):] = {{new_rows}}
```

### Save strings
verb: save
search: string_dtype
```
f.create_dataset({{"names"}}, data={{names}}, dtype=h5py.string_dtype())
```

### Overwrite or delete a dataset
verb: manage
search: del, replace
```
f[{{"x"}}][...] = {{a}}        # same shape: overwrites the values
del f[{{"x"}}]             # removes the dataset (the space is not reclaimed)
```

## Use with models

### Read an HDF5 file from a PyTorch Dataset
verb: define
search: Dataset, DataLoader, num_workers, lazy
```
class {{H5Dataset}}(Dataset):
    def __init__(self, path):
        self.path, self.f = path, None
        with h5py.File(path, "r") as f:
            self.n = len(f[{{"x"}}])

    def __len__(self):
        return self.n

    def __getitem__(self, i):
        if self.f is None:          # one open file per worker
            self.f = h5py.File(self.path, "r")
        return self.f[{{"x"}}][i], self.f[{{"y"}}][i]
```
Open the file inside `__getitem__`: a file opened in the constructor cannot be shared between workers.
