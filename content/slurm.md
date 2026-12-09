# Slurm

## Write a job

### Write a job script
verb: define
search: sbatch, SBATCH, gres, partition, time
```
#!/bin/bash
#SBATCH --job-name={{train}}
#SBATCH --output=logs/%x_%j.out
#SBATCH --time={{04:00:00}}
#SBATCH --cpus-per-task={{4}}
#SBATCH --mem={{16G}}
#SBATCH --gres=gpu:{{1}}
#SBATCH --partition={{gpu}}

source {{.venv/bin/activate}}
python {{train.py --epochs 50}}
```
`%x` is the job name, `%j` its number. The `logs` folder must already exist.

### Run the same job with different parameters
verb: loop
search: array, SLURM_ARRAY_TASK_ID, seed
```
#SBATCH --array={{0-9}}%{{4}}
#SBATCH --output=logs/%x_%A_%a.out

python {{train.py}} --seed $SLURM_ARRAY_TASK_ID
```
`%4` limits it to 4 jobs at a time. `%A` is the array number, `%a` the index.

### Read the parameters of each job from a file
verb: loop
search: array, configurations, sed
```
CFG=$(sed -n "$((SLURM_ARRAY_TASK_ID + 1))p" {{configs.txt}})
python {{train.py}} --config "$CFG"
```
One line of the file for each array index, starting from 0.

### Use the variables Slurm provides
verb: configure
search: SLURM_JOB_ID, SLURM_CPUS_PER_TASK, TMPDIR
```
$SLURM_JOB_ID
$SLURM_CPUS_PER_TASK       # for num_workers
$SLURM_SUBMIT_DIR          # folder you submitted from
$TMPDIR                    # fast local disk of the node
```

## Submit

### Put a job in the queue
verb: run
search: sbatch, submit, arguments
```
sbatch {{job.sbatch}}
sbatch --time={{01:00:00}} {{job.sbatch}}        # overrides the script
sbatch {{job.sbatch}} {{arg1}}                   # in the script: "$1"
```
Paths in the script count from the folder you run `sbatch` in.

### Run every config of a folder, a few at a time
verb: loop
search: array, sbatch, configs, limit, N at a time
```
N=$(ls {{configs/run}}/*.yaml | wc -l); sbatch --array=0-$((N-1))%{{5}} {{slurm/array.sbatch}} {{configs/run}}
```
`%5` keeps at most 5 running together, for example to stay within the GPUs your QoS allows.

### Run only one config of the folder
verb: run
search: array, single index, rerun, retry
```
sbatch --array={{3}} {{slurm/array.sbatch}} {{configs/run}}
```
The index follows the alphabetical order of `ls`, starting from 0: handy to rerun just the task that failed.

### Open an interactive session on a node
verb: run
search: srun, pty, interactive, debug, gpu, partition, qos
```
srun --pty --time={{01:00:00}} --cpus-per-task={{4}} --mem={{8G}} --gres=gpu:{{1}} bash
srun --partition={{partition}} --qos={{qos}} --pty --gres=gpu:{{1}} bash     # if the cluster asks for them
```
Do measurements and tests here, not on the login node: numbers measured there can be wrong. Inside, `nvidia-smi` shows the GPU and `exit` frees it.

### Start a job only after another one
verb: run
search: dependency, afterok, chain
```
sbatch --dependency=afterok:{{12345}} {{job2.sbatch}}
```

## Monitor

### See my jobs in the queue
verb: inspect
search: squeue, queue, status, start
```
squeue --me
squeue --me --start                  # estimated start time
squeue --me -o "%i %j %T %M %r"      # with the reason for waiting
```

### Follow the log of a job
verb: inspect
search: tail, output, log
```
tail -f logs/{{train_12345}}.out
```

### See all my jobs since a date
verb: inspect
search: sacct, history, finished, since
```
sacct -u $USER -S {{2026-01-01}} --format=JobID,JobName,State,Elapsed
```
Unlike `squeue`, it also lists the jobs that have finished.

### Read the errors of a failed task
verb: check
search: stderr, err, array task, failed, logs
```
cat logs/{{name}}_{{12345}}_{{3}}.err
tail -n 50 logs/{{name}}_{{12345}}_{{3}}.out
```
Needs `#SBATCH --error=logs/%x_%A_%a.err` in the script; without it the errors go to the `.out` file. If the job dies in a second and leaves nothing, the `logs` folder did not exist when you ran `sbatch`.

### See how many resources a finished job used
verb: evaluate
search: sacct, seff, MaxRSS, memory
```
seff {{12345}}
sacct -j {{12345}} --format=JobID,JobName,State,Elapsed,MaxRSS,ReqMem,ExitCode
```
`OUT_OF_MEMORY` calls for more `--mem`; `TIMEOUT` calls for more `--time`.

### See all the details of a job
verb: inspect
search: scontrol show job
```
scontrol show job {{12345}}
```

## Resources

### See partitions, time limits and available GPUs
verb: inspect
search: sinfo, partitions, nodes
```
sinfo
sinfo -o "%P %a %l %D %G"
```
The columns: partition, state, time limit, nodes, resources such as GPUs.

### Find out how much priority I have
verb: inspect
search: sshare, sprio, fairshare
```
sshare -U
sprio -u $USER
```

## Stop and fix

### Cancel a job
verb: manage
search: scancel
```
scancel {{12345}}
scancel {{12345}}_{{3}}          # a single element of an array
scancel --name={{train}}
scancel -u $USER             # all my jobs
```

### Modify a job that is still queued
verb: manage
search: scontrol update, hold, release
```
scontrol update JobId={{12345}} TimeLimit={{02:00:00}}
scontrol hold {{12345}}
scontrol release {{12345}}
```
