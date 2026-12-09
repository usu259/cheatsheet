# Linux

## Permissions and users

### Read and change permissions
verb: manage
search: chmod, ls -l, executable
```
ls -l {{file}}
chmod +x {{script.sh}}
chmod 644 {{file}}             # rw-r--r--
chmod -R u+rwX,go-w {{folder}}
```
Three digits: owner, group, others. Read 4, write 2, execute 1.

### Change the owner
verb: manage
search: chown, group
```
sudo chown -R {{user}}:{{group}} {{folder}}
```

### Find out who I am and which machine I am on
verb: inspect
search: whoami, id, groups, hostname
```
whoami
id
hostname
```

### See the system version
verb: inspect
search: uname, os-release, kernel
```
cat /etc/os-release
uname -a
```

## Processes and resources

### See CPU and memory
verb: inspect
search: htop, free, nproc, lscpu
```
htop
free -h
nproc          # number of cores
uptime         # load average
```

### Find the processes that use the most
verb: inspect
search: ps, top, memory
```
ps aux --sort=-%mem | head
top -u $USER
```

### Stop a process
verb: manage
search: kill, pkill
```
kill {{PID}}
kill -9 {{PID}}
pkill -u $USER {{python}}
```

### See the environment variables
verb: inspect
search: env, printenv, PATH
```
env | grep {{CUDA}}
echo $PATH | tr ':' '\n'
```

## Disk and archives

### Check disk space
verb: inspect
search: df, du, quota, ncdu
```
df -h
du -sh * | sort -h
quota -s          # personal quota, if there is one
```

### Compress and extract a tar archive
verb: manage
search: tar, gz, extract
```
tar -czf {{archive.tar.gz}} {{folder}}/
tar -xzf {{archive.tar.gz}} -C {{destination}}/
tar -tzf {{archive.tar.gz}}          # lists without extracting
```
c creates, x extracts, t lists, z gzip, f file.

### Compress and extract zip and gz
verb: manage
search: zip, unzip, gzip
```
zip -r {{a.zip}} {{folder}}
unzip {{a.zip}} -d {{destination}}
gzip {{file}}        gunzip {{file.gz}}
```

### Download a file
verb: load
search: wget, curl, download
```
wget -c {{URL}}                 # -c resumes an interrupted download
curl -L -o {{file}} {{URL}}
```

### Check that a file is not corrupted
verb: check
search: md5sum, sha256sum, checksum
```
sha256sum {{file}}
md5sum {{file}}
```

## Network and SSH

### Connect to another machine
verb: run
search: ssh, port, key
```
ssh {{user}}@{{host}}
ssh -p {{2222}} -i {{~/.ssh/key}} {{user}}@{{host}}
```

### Log in without a password using a key
verb: configure
search: ssh-keygen, ssh-copy-id, ed25519
```
ssh-keygen -t ed25519 -C {{"laptop"}}
ssh-copy-id {{user}}@{{host}}
```

### Give a machine a short name
verb: configure
search: ssh config, alias, Host
```
# in ~/.ssh/config
Host {{cluster}}
    HostName {{login.example.ch}}
    User {{name}}
    IdentityFile ~/.ssh/id_ed25519
```
After that `ssh cluster` is enough, and the name also works for `scp` and `rsync`.

### Copy files to and from another machine
verb: manage
search: scp, rsync, transfer
```
scp {{file}} {{user}}@{{host}}:{{/path/}}
scp -r {{user}}@{{host}}:{{/remote/folder}} .
scp {{user}}@{{host}}:{{/remote/file}} .          # the dot means "here", the current folder
rsync -avh --progress {{source}}/ {{user}}@{{host}}:{{/destination}}/
```
`rsync` resumes where it stopped and copies only what has changed.

### Mirror a folder to a cluster, deleting what you removed locally
verb: manage
search: rsync, upload, sync, delete, exclude, dry run
```
# 1. dry run: only lists what would happen
rsync -avn --delete --exclude '.git/' --exclude '__pycache__/' --exclude '{{outputs/}}' {{local_folder}}/ {{user}}@{{host}}:{{/remote/folder}}/
# 2. the real copy: the same command without the n
rsync -av --delete --exclude '.git/' --exclude '__pycache__/' --exclude '{{outputs/}}' {{local_folder}}/ {{user}}@{{host}}:{{/remote/folder}}/
```
`--delete` removes on the destination whatever is not in the source, except the excluded folders: so edit the code only locally. A final `/` on the source copies its contents; without it the folder itself is copied inside the destination.

### Download the results without the big files
verb: manage
search: rsync, download, exclude, checkpoints, results
```
rsync -av --exclude='*.pt' {{user}}@{{host}}:{{/remote/outputs}}/{{run}} {{local_folder}}/
```
The `--exclude` keeps the checkpoints (`*.pt`) on the cluster. Add `-n` first to see what would be copied.

### Open locally a service running on the server
verb: configure
search: port forwarding, tunnel, jupyter, tensorboard
```
ssh -N -L {{8888}}:localhost:{{8888}} {{user}}@{{host}}
```
Then open `http://localhost:8888` on your computer.

### Check the network
verb: inspect
search: ping, ip, ports, curl
```
ping {{host}}
curl -I {{https://example.com}}
ip a
ss -tlnp          # listening ports
```

## Packages and environments

### Install system programs
verb: configure
search: apt, install, sudo
```
sudo apt update
sudo apt install {{package}}
apt search {{name}}
```

### Create and use a conda environment
verb: configure
search: conda, environment, yml
```
conda create -n {{name}} python={{3.11}}
conda activate {{name}}
conda install -c conda-forge {{rasterio}}
conda env list
conda env export > environment.yml
conda env create -f environment.yml
```

### Install Python packages
verb: configure
search: pip, editable, version
```
python -m pip install {{package}}
pip install -e .                 # the current project, editable
pip list | grep {{torch}}
pip show {{package}}
```

### Load software on a cluster
verb: configure
search: module, load, avail
```
module avail {{cuda}}
module load {{cuda/12.1}}
module list
module purge
module load {{modules}} && source {{venv}}/bin/activate     # software and Python environment, in one line
```
The modules last for one session: load them again after each new `ssh`. A job script loads its own.

## Long sessions

### Keep a session open that survives disconnection
verb: run
search: tmux, attach, detach, screen
```
tmux new -s {{name}}
tmux ls
tmux attach -t {{name}}
tmux kill-session -t {{name}}
```
`Ctrl+b` then `d` detaches the session without stopping it.

### Split and scroll a tmux window
verb: manage
search: tmux, pane, split, scroll
```
Ctrl+b %        split vertically
Ctrl+b "        split horizontally
Ctrl+b arrows   switch pane
Ctrl+b c        new window
Ctrl+b [        scroll back (q to quit)
```

### Start a command in the background and follow its log
verb: run
search: nohup, tail -f
```
nohup {{python train.py}} > {{log.txt}} 2>&1 &
tail -f {{log.txt}}
```

### Schedule a command at fixed times
verb: configure
search: cron, crontab, schedule
```
crontab -e
0 3 * * * {{/path/script.sh}} >> {{/path/log.txt}} 2>&1
```
The five fields: minute, hour, day of the month, month, day of the week. Here: every day at 3.

## GPU

### See the state of the GPUs
verb: inspect
search: nvidia-smi, memory, usage
```
nvidia-smi
watch -n 1 nvidia-smi
nvidia-smi --query-gpu=index,memory.used,memory.total,utilization.gpu --format=csv
```

### Choose which GPU a program uses
verb: configure
search: CUDA_VISIBLE_DEVICES
```
CUDA_VISIBLE_DEVICES={{0}} python {{train.py}}
export CUDA_VISIBLE_DEVICES={{0,1}}
```

### Find and stop the processes holding the GPU
verb: manage
search: nvidia-smi, pid, memory usage
```
nvidia-smi --query-compute-apps=pid,used_memory --format=csv
kill {{PID}}
```

### Check the CUDA and PyTorch versions
verb: inspect
search: nvcc, torch.version.cuda
```
nvcc --version
python -c "import torch; print(torch.__version__, torch.version.cuda, torch.cuda.is_available())"
```
