# Bash

## Files and folders

### Move around and see what is there
verb: inspect
search: pwd, cd, ls, tree
```
pwd
cd {{folder}}
cd -                  # back to the previous folder
ls -lah
ls -lt | head         # most recent first
tree -L 2
```

### Create, copy, move and delete
verb: manage
search: mkdir, cp, mv, rm
```
mkdir -p {{a/b/c}}
cp -r {{source}} {{destination}}
mv {{old}} {{new}}
rm -r {{folder}}
```
`rm` has no recycle bin: what you delete is gone.

### Look inside a file
verb: inspect
search: head, tail, less, cat, wc
```
head -n {{20}} {{file}}
tail -n {{20}} {{file}}
tail -f {{log.txt}}       # keeps showing new lines
less {{file}}             # q to quit, / to search
wc -l {{file}}            # number of lines
```

### See how much space a folder takes
verb: inspect
search: du, df, disk space
```
du -sh {{folder}}
du -sh * | sort -h        # smallest to largest
df -h                     # free space on the disks
```

### Sync two folders
verb: manage
search: rsync, backup, copy
```
rsync -avh --progress {{source}}/ {{destination}}/
rsync -avh --dry-run {{source}}/ {{destination}}/     # shows without doing
```
With a trailing slash on `source/` it copies the contents; without it, the folder itself.

### Create a link to a file or a folder
verb: create
search: ln, symlink, symbolic link
```
ln -s {{/real/path}} {{link_name}}
```

## Find

### Find files by name, date or size
verb: find
search: find, name, mtime, size
```
find . -name {{"*.py"}}
find . -type f -mtime -{{7}}       # changed in the last 7 days
find . -size +{{100M}}
find . -name {{"*.pyc"}} -delete
```

### Search for text inside files
verb: find
search: grep, recursive, include
```
grep -rn {{"text"}} .
grep -rn --include={{"*.py"}} {{"def train"}} .
grep -rl {{"text"}} .        # file names only
```
`-i` ignores case, `-v` inverts, `-c` counts, `-E` extended regular expressions.

### Run a command on every file found
verb: run
search: find exec, xargs
```
find . -name {{"*.tif"}} -exec {{gdalinfo}} {} \;
find . -name {{"*.log"}} | xargs grep -l {{"ERROR"}}
```

### Find a command you used before
verb: find
search: history, which, Ctrl+R
```
history | grep {{rsync}}
which {{python}}          # where a program lives
```
`Ctrl+R` searches the history as you type.

## Process text

### Take some columns
verb: select
search: cut, awk, columns, csv
```
cut -d, -f{{1,3}} {{file.csv}}
awk -F, '{print ${{1}}, ${{3}}}' {{file.csv}}
```

### Keep the lines you care about
verb: filter
search: grep, awk, sed, rows
```
grep {{"text"}} {{file}}
awk -F, '${{3}} > {{100}}' {{file.csv}}
sed -n '{{10}},{{20}}p' {{file}}        # from line 10 to 20
```

### Sort lines and remove duplicates
verb: sort
search: sort, uniq
```
sort {{file}}
sort -t, -k{{2}} -n {{file.csv}}     # by the second column, as a number
sort -u {{file}}                 # without duplicates
```
`-r` reverses, `-h` understands 10K, 2M, 1G.

### Count lines and occurrences
verb: count
search: wc, uniq -c, frequencies
```
wc -l {{file}}
grep -c {{"text"}} {{file}}
sort {{file}} | uniq -c | sort -rn     # frequency of each line
ls | wc -l                         # how many files
```

### Replace text
verb: transform
search: sed, tr, replace
```
sed 's/{{old}}/{{new}}/g' {{file}}          # prints the result
sed -i 's/{{old}}/{{new}}/g' {{file}}       # changes the file
tr 'a-z' 'A-Z' < {{file}}
```

### Sum or average a column
verb: aggregate
search: awk, sum, average
```
awk -F, '{s += ${{2}}} END {print s, s / NR}' {{file.csv}}
```

### Compare two files or two folders
verb: check
search: diff, comm
```
diff {{a.txt}} {{b.txt}}
diff -rq {{folderA}} {{folderB}}
```

## Pipes and redirection

### Chain commands and save the output
verb: run
search: pipe, redirect, tee, stderr, 2>&1
```
{{command1}} | {{command2}}
{{command}} > {{out.txt}}             # overwrites
{{command}} >> {{out.txt}}            # appends at the end
{{command}} > {{out.log}} 2>&1        # errors too
{{command}} | tee {{out.txt}}         # to the screen and to a file
```

### Run a command only if the previous one succeeded
verb: check
search: &&, ||, semicolon
```
{{a}} && {{b}}      # b only if a succeeds
{{a}} || {{b}}      # b only if a fails
{{a}} ; {{b}}       # b either way
```

### Use the output of one command inside another
verb: create
search: command substitution, $()
```
today=$(date +%F)
echo "There are $(ls | wc -l) files"
```

## Variables and scripts

### Create and use variables
verb: create
search: export, default, quotes
```
{{name}}="value"            # no spaces around =
echo "${{name}}"
echo "${{{name}}}_suffix"
export {{VAR}}={{value}}        # visible to the programs you launch too
echo "${{{name}}:-default}"
```
Always put variables in double quotes: `"$f"` also survives spaces in names.

### Write a script
verb: define
search: shebang, set -euo pipefail, arguments, chmod
```
#!/usr/bin/env bash
set -euo pipefail

input="$1"
out="${2:-out}"
echo "Processing $input"
```
`set -euo pipefail` stops the script at the first error. To run it: `chmod +x script.sh`, then `./script.sh data`.

### Get the name, folder and extension of a file
verb: transform
search: basename, dirname, extension, parameter expansion
```
f={{"data/a.tif"}}
basename "$f" .tif        # a
dirname "$f"              # data
echo "${f%.tif}.png"      # data/a.png
echo "${f##*/}"           # a.tif
```

### Define aliases and add folders to the PATH
verb: configure
search: alias, PATH, bashrc
```
alias ll='ls -lah'
export PATH="$HOME/bin:$PATH"
source ~/.bashrc          # reloads the configuration
```
To make them permanent, write them in `~/.bashrc`.

## Loops and conditions

### Repeat a command for every file
verb: loop
search: for, glob, do done
```
for f in {{data/*.tif}}; do
    echo "$f"
done
```

### Repeat for a range of numbers or for every line of a file
verb: loop
search: seq, while read
```
for i in {1..10}; do echo "$i"; done
for i in $(seq {{0}} {{5}} {{100}}); do echo "$i"; done

while read -r line; do
    echo "$line"
done < {{file.txt}}
```

### Do something only if a condition is true
verb: check
search: if, test, -f, -d, -z
```
if [[ -f "$f" ]]; then
    echo "is a file"
elif [[ -d "$f" ]]; then
    echo "is a folder"
else
    echo "does not exist"
fi
```
`-z "$x"` empty string, `==` text comparison, `-eq -lt -gt` number comparison.

### Run several jobs in parallel
verb: run
search: xargs -P, parallel
```
ls {{data/*.tif}} | xargs -P {{4}} -I{} {{python script.py}} {}
```

## Processes

### Start a command that keeps running after you disconnect
verb: run
search: nohup, background, &, jobs
```
nohup {{python train.py}} > {{log.txt}} 2>&1 &
jobs                   # background jobs of this shell
fg                     # brings it back to the foreground
```

### See and stop processes
verb: manage
search: ps, kill, pkill, top
```
ps aux | grep {{python}}
kill {{PID}}
kill -9 {{PID}}            # if it does not respond
pkill -f {{train.py}}
```

### Time a command or repeat it at intervals
verb: evaluate
search: time, watch
```
time {{command}}
watch -n {{2}} {{nvidia-smi}}
```
