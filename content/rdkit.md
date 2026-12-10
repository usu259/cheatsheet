# RDKit

## Read and check

### Install and read a molecule from SMILES
verb: load
search: pip, MolFromSmiles, MolToSmiles, canonical, valid
```
# pip install rdkit
from rdkit import Chem, RDLogger
RDLogger.DisableLog("rdApp.*")              # silence parse warnings
mol = Chem.MolFromSmiles({{"CCO"}})         # None if invalid
Chem.MolToSmiles(mol)                       # canonical form
```

### Split SMILES into tokens
verb: transform
search: tokenizer, regex, language model
```
import re
PAT = r"(\[[^\]]+\]|Br|Cl|@@|%\d{2}|.)"
tokens = re.findall(PAT, {{"CC(=O)Oc1ccccc1Cl"}})
```

### Check which generated molecules are valid and new
verb: evaluate
search: validity, uniqueness, novelty, generative model
```
mols = [Chem.MolFromSmiles(s) for s in {{generated}}]
valid = [Chem.MolToSmiles(m) for m in mols if m is not None]
validity = len(valid) / len({{generated}})
uniqueness = len(set(valid)) / max(len(valid), 1)
novelty = len(set(valid) - set({{training_smiles}})) / max(len(set(valid)), 1)
```

## Draw and measure

### Draw molecules
verb: plot
search: MolsToGridImage, Draw
```
from rdkit.Chem import Draw
Draw.MolsToGridImage([Chem.MolFromSmiles(s) for s in {{smiles}}],
                     molsPerRow=4, subImgSize=(200, 200))
```

### Compute molecular properties
verb: compute
search: descriptors, molecular weight, logP, atoms, bonds, fingerprint
```
from rdkit.Chem import Descriptors, rdFingerprintGenerator
Descriptors.MolWt(mol), Descriptors.MolLogP(mol), Descriptors.TPSA(mol)
[(a.GetIdx(), a.GetSymbol(), a.GetDegree()) for a in mol.GetAtoms()]
[(b.GetBeginAtomIdx(), b.GetEndAtomIdx(), b.GetBondType()) for b in mol.GetBonds()]
fp = rdFingerprintGenerator.GetMorganGenerator(radius=2, fpSize=2048).GetFingerprint(mol)
```

## Build

### Build a molecule atom by atom
verb: create
search: RWMol, AddAtom, AddBond, SanitizeMol, graph to molecule
```
m = Chem.RWMol()
a = m.AddAtom(Chem.Atom("C"))
b = m.AddAtom(Chem.Atom("O"))
m.AddBond(a, b, Chem.BondType.SINGLE)
Chem.SanitizeMol(m)             # raises if the chemistry is impossible
Chem.MolToSmiles(m)
```
