# Git

## Get started

### Create or download a repository
verb: create
search: init, clone
```
git init
git clone {{URL}} {{folder}}
```

### Set name and email
verb: configure
search: config, user.name, user.email
```
git config --global user.name {{"First Last"}}
git config --global user.email {{"name@example.ch"}}
```

### Keep files out of the repository
verb: configure
search: gitignore, rm --cached, data, weights
```
# in .gitignore
__pycache__/
.venv/
data/
*.pt
```
If a file is already tracked, `git rm -r --cached path` stops tracking it without deleting it.

## Save changes

### See what changed and commit it
verb: save
search: status, add, commit
```
git status
git add {{file}}
git commit -m {{"message"}}
```

### Choose piece by piece what to commit
verb: select
search: add -p, patch, partial
```
git add -p
```
For each piece: `y` adds it, `n` skips it, `s` splits it.

### Fix the last commit
verb: clean
search: amend
```
git commit --amend -m {{"new message"}}
git add {{file}} && git commit --amend --no-edit     # adds a forgotten file
```
Only if the commit has not been sent with `push` yet.

## Inspect

### Read the history
verb: inspect
search: log, oneline, graph
```
git log --oneline --graph --decorate -{{20}}
git log -p {{file}}                    # the history of one file, with the changes
git log --since={{"2 weeks ago"}}
```

### See the differences
verb: inspect
search: diff, staged
```
git diff                           # changes not added yet
git diff --staged                  # changes ready to commit
git diff {{main}}..{{branch}}
git diff HEAD~1 -- {{file}}
```

### See a commit or a file as it was
verb: inspect
search: show, previous version
```
git show {{commit}}
git show {{commit}}:{{path/file}}
```

### Find out when a line changed
verb: find
search: blame, log -S, pickaxe
```
git blame {{file}}
git log -S {{"text"}}         # commits where the text appeared or disappeared
```

## Branches

### Create a branch and switch between branches
verb: create
search: branch, switch, checkout
```
git switch -c {{new}}
git switch {{main}}
git branch -a                  # all branches
git branch -d {{branch}}             # deletes an already merged branch
```

### Merge a branch into the current one
verb: combine
search: merge, conflicts
```
git merge {{branch}}
git merge --abort              # gives up if there are conflicts
```
With conflicts: fix the files, `git add`, then `git commit`.

### Move my commits on top of another branch
verb: combine
search: rebase, continue, abort
```
git rebase {{main}}
git rebase --continue          # after resolving a conflict
git rebase --abort
```
It rewrites history: do not do it on branches other people are using.

### Copy a single commit from another branch
verb: combine
search: cherry-pick
```
git cherry-pick {{commit}}
```

## Sync

### Connect a remote repository and push
verb: save
search: remote, push, origin
```
git remote add origin {{URL}}
git push -u origin {{main}}        # the first time
git push
```

### Download what is new
verb: load
search: pull, fetch, rebase, prune
```
git pull --rebase
git fetch --prune              # updates the references without touching my files
```

### Update my branch with what is new on main
verb: combine
search: fetch, rebase origin/main
```
git fetch origin
git rebase origin/{{main}}
```

### Tag a version
verb: create
search: tag, release
```
git tag -a {{v1.0}} -m {{"Delivered version"}}
git push origin {{v1.0}}
```

## Undo

### Discard uncommitted changes
verb: clean
search: restore, clean, discard
```
git restore {{file}}
git restore .
git clean -fd                  # also deletes untracked files
```
There is no way back: those changes are lost.

### Remove a file from those ready to commit
verb: clean
search: unstage, restore --staged
```
git restore --staged {{file}}
```

### Undo a commit
verb: clean
search: revert, reset, soft, hard
```
git revert {{commit}}              # new commit that does the opposite: safe
git reset --soft HEAD~1        # removes the commit, keeps the changes
git reset --hard HEAD~1        # removes the commit and the changes
```
On commits already pushed use `revert`.

### Bring a file back to an earlier version
verb: clean
search: restore --source, checkout file
```
git restore --source={{commit}} -- {{file}}
```

### Recover a commit that seems lost
verb: find
search: reflog, recover
```
git reflog
git switch -c {{recovered}} HEAD@{{{2}}}
```
`reflog` lists every position HEAD has been in, even after a reset.

## Set aside and investigate

### Set changes aside for later
verb: manage
search: stash, pop
```
git stash                      # -u includes untracked files
git stash list
git stash pop
```

### Find the commit that introduced a problem
verb: find
search: bisect, regression
```
git bisect start
git bisect bad
git bisect good {{v1.0}}
# test, then: git bisect good  or  git bisect bad
git bisect reset
```
