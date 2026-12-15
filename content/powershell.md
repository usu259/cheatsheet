# PowerShell

## Files and folders

### Move around and see what is there
verb: inspect
search: Get-ChildItem, ls, cd, pwd, Get-Location
```
Get-Location
Set-Location {{folder}}
Get-ChildItem -Force                 # hidden files too
Get-ChildItem | Sort-Object LastWriteTime -Descending | Select-Object -First 10
```
`ls`, `cd`, `pwd` work as aliases.

### Create, copy, move and delete
verb: manage
search: New-Item, Copy-Item, Move-Item, Remove-Item, mkdir
```
New-Item -ItemType Directory -Force {{a\b\c}}
Copy-Item {{source}} {{destination}} -Recurse
Move-Item {{old}} {{new}}
Remove-Item {{folder}} -Recurse -Force
```
`Remove-Item` does not go through the recycle bin.

### Look inside a file
verb: inspect
search: Get-Content, head, tail, rows
```
Get-Content {{file}} -TotalCount {{20}}        # first lines
Get-Content {{file}} -Tail {{20}}              # last lines
Get-Content {{log.txt}} -Wait -Tail 10     # keeps showing new lines
(Get-Content {{file}} | Measure-Object -Line).Lines
```

### See how much space a folder takes
verb: inspect
search: size, Measure-Object, du, disk
```
(Get-ChildItem {{folder}} -Recurse -File | Measure-Object Length -Sum).Sum / 1GB
Get-PSDrive C                        # free space on the disk
```

### Compress and extract a zip
verb: manage
search: Compress-Archive, Expand-Archive
```
Compress-Archive -Path {{folder}} -DestinationPath {{a.zip}}
Expand-Archive {{a.zip}} -DestinationPath {{destination}}
```

### Download a file
verb: load
search: Invoke-WebRequest, curl, wget
```
Invoke-WebRequest {{URL}} -OutFile {{file}}
```

## Find

### Find files by name, size or date
verb: find
search: Get-ChildItem -Recurse, Where-Object, find
```
Get-ChildItem -Recurse -Filter {{*.py}}
Get-ChildItem -Recurse -File | Where-Object Length -gt {{100MB}}
Get-ChildItem -Recurse -File | Where-Object LastWriteTime -gt (Get-Date).AddDays(-{{7}})
```

### Search for text inside files
verb: find
search: Select-String, grep
```
Select-String -Path {{*.py}} -Pattern {{"text"}}
Get-ChildItem -Recurse -Filter {{*.py}} | Select-String {{"def train"}}
```

### Find a command and how to use it
verb: find
search: Get-Command, Get-Help, which, history
```
(Get-Command {{python}}).Source          # where it lives
Get-Command {{*conda*}}
Get-Help {{Get-ChildItem}} -Examples
Get-History
```

## Process text and data

### Read, filter and save a CSV
verb: filter
search: Import-Csv, Export-Csv, Where-Object
```
$d = Import-Csv {{data.csv}}
$d | Where-Object { [double]$_.{{value}} -gt {{10}} } |
     Export-Csv {{out.csv}} -NoTypeInformation
```
`Import-Csv` reads everything as text: convert with `[double]` or `[int]` before comparing.

### Choose columns, sort, take the first ones
verb: sort
search: Select-Object, Sort-Object, First
```
$d | Sort-Object {{value}} -Descending |
     Select-Object {{name}}, {{value}} -First {{10}}
```

### Count, group and sum
verb: aggregate
search: Group-Object, Measure-Object, sum, average
```
$d | Group-Object {{kind}} | Sort-Object Count -Descending
$d | Measure-Object {{value}} -Sum -Average -Maximum
```

### Replace text in a file
verb: transform
search: replace, Set-Content, sed
```
(Get-Content {{file}}) -replace {{'old'}}, {{'new'}} | Set-Content {{file}}
```
`-replace` uses regular expressions.

### Read and write JSON
verb: load
search: ConvertFrom-Json, ConvertTo-Json
```
$obj = Get-Content {{a.json}} -Raw | ConvertFrom-Json
$obj | ConvertTo-Json -Depth 5 | Set-Content {{a.json}}
```

## Pipes and objects

### Chain commands and save the output
verb: run
search: pipe, Out-File, Tee-Object, redirect
```
{{command}} > {{out.txt}}
{{command}} >> {{out.txt}}
{{command}} 2>&1 | Tee-Object {{log.txt}}      # to the screen and to a file
{{a}} && {{b}}                                 # b only if a succeeds
```

### See which properties an object has
verb: inspect
search: Get-Member, Format-List
```
Get-Process | Get-Member
Get-ChildItem | Select-Object -First 1 | Format-List *
```
Objects travel through the pipe, not text: you can use their properties by name.

### Run a command for every item
verb: loop
search: ForEach-Object, $_
```
Get-ChildItem {{*.tif}} | ForEach-Object { {{gdalinfo}} $_.FullName }
```

## Variables and scripts

### Create variables, lists and dictionaries
verb: create
search: variables, array, hashtable, env
```
${{name}} = "value"
"File: ${{name}}"                 # inside double quotes it is expanded
"Sum: $($a + $b)"
$items = @(1, 2, 3)
$table = @{ a = 1; b = 2 }
$env:{{VAR}} = "x"                # environment variable, for this session
```

### Write a script with parameters
verb: define
search: param, ps1, arguments
```
param(
    [string]${{Path}},
    [int]${{Epochs}} = 10
)
$ErrorActionPreference = "Stop"
Write-Host "Processing ${{Path}}"
```
Run it with `.\script.ps1 -Path data -Epochs 20`.

### Allow scripts to run
verb: configure
search: ExecutionPolicy, scripts disabled
```
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
Needed only once, if PowerShell refuses to run `.ps1` files.

### Build and split a path
verb: transform
search: Join-Path, Split-Path, Test-Path, extension
```
Join-Path {{$dir}} {{"a.csv"}}
Split-Path {{$f}} -Leaf                              # file name
[IO.Path]::GetFileNameWithoutExtension({{$f}})
[IO.Path]::ChangeExtension({{$f}}, ".png")
Test-Path {{$f}}                                     # does it exist?
```

### Define aliases and functions that are always available
verb: configure
search: profile, alias, function
```
notepad $PROFILE
Set-Alias {{ll}} Get-ChildItem
function {{gs}} { git status }
```
Whatever you write in the `$PROFILE` file is loaded at every start.

## Loops and conditions

### Repeat for every file or for a range of numbers
verb: loop
search: foreach, for, range
```
foreach ($f in Get-ChildItem {{*.tif}}) {
    Write-Host $f.Name
}
1..{{10}} | ForEach-Object { $_ * 2 }
```

### Do something only if a condition is true
verb: check
search: if, elseif, operators, -eq, -like, -match
```
if (Test-Path {{$f}}) {
    ...
} elseif ({{$x}} -gt {{3}}) {
    ...
} else {
    ...
}
```
Comparisons: `-eq -ne -gt -lt -ge -le`, `-like "*.py"`, `-match "regex"`, `-and -or -not`.

### Handle an error
verb: check
search: try, catch, ErrorActionPreference
```
try {
    {{command}} -ErrorAction Stop
} catch {
    Write-Warning "Failed: $_"
}
```

## Processes and system

### See and stop processes
verb: manage
search: Get-Process, Stop-Process, kill, memory
```
Get-Process | Sort-Object WS -Descending | Select-Object -First 10
Stop-Process -Name {{python}}
Stop-Process -Id {{1234}} -Force
```

### Start a command in the background
verb: run
search: Start-Process, Start-Job, background
```
Start-Process {{python}} -ArgumentList {{"train.py"}} -NoNewWindow `
    -RedirectStandardOutput {{log.txt}}
```

### Time how long a command takes
verb: evaluate
search: Measure-Command, time
```
Measure-Command { {{python script.py}} }
```

### Read and set environment variables
verb: configure
search: env, PATH, SetEnvironmentVariable
```
$env:PATH -split ";"
Get-ChildItem Env:
[Environment]::SetEnvironmentVariable({{"VAR"}}, {{"x"}}, "User")     # permanent
```

## Python and servers

### Open a repository in VS Code
verb: run
search: vscode, editor
```
code {{folder}}
code .    # the current folder
```

### Create and activate a virtual environment
verb: configure
search: venv, Activate.ps1, pip
```
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
deactivate
```

### Use conda in PowerShell
verb: configure
search: conda init, activate
```
conda init powershell        # once, then reopen the terminal
conda activate {{name}}
```

### Connect to a Linux machine and copy files
verb: run
search: ssh, scp, wsl
```
ssh {{user}}@{{host}}
scp {{file}} {{user}}@{{host}}:{{/path/}}
wsl                          # local Linux shell, if installed
```
