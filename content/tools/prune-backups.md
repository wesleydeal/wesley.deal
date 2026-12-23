+++
title = "Prune-Backups.ps1: Prune Backup Files with PowerShell"
description = "PowerShell script to keep rolling daily, monthly, and annual backup windows with optional verified 7-Zip compression and -WhatIf dry runs."
date = 2024-05-14
updated = 2026-12-19
tags = ["sysadmin", "windows", "powershell"]
+++

Do you have a program that dumps daily backups into a folder which would eat up your disk? Do you want to automatically delete some of those files while keeping a rolling window of recent, monthly, and annual backups—and optionally compressing the ones you keep with 7-Zip? This is the case for which I wrote `Prune-Backups.ps1`.

```powershell
param (
    [string]$Path = (Get-Location).Path,
    [string[]]$Extensions = @(),
    [int]$RecentDays = 30,
    [int]$MonthlyCount = 12,
    [int]$AnnualCount = 1,
    [switch]$Compress,
    [string]$SevenZipPath = 'C:\Program Files\7-Zip\7z.exe',
    [switch]$Summary = $true,
    [switch]$WhatIf
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $Path -PathType Container)) {
    throw "Missing backup directory: $Path"
}
if ($Compress -and -not (Test-Path -LiteralPath $SevenZipPath -PathType Leaf)) {
    throw "Missing 7-Zip: $SevenZipPath"
}

$allowedExtensions = @($Extensions | ForEach-Object {
    if ($_.StartsWith('.')) { $_ } else { ".$_" }
})
if ($Compress -and $allowedExtensions.Count -gt 0 -and '.7z' -notin $allowedExtensions) {
    $allowedExtensions += '.7z'
}

$files = @(Get-ChildItem -LiteralPath $Path -File |
    Where-Object {
        $allowedExtensions.Count -eq 0 -or $_.Extension -in $allowedExtensions
    } |
    Sort-Object LastWriteTime)

if ($files.Count -eq 0) { return }

$now = Get-Date

# Keep everything in the recent window
$recent = @($files | Where-Object { $_.LastWriteTime -gt $now.AddDays(-$RecentDays) })

# Keep the earliest backup from each of the most recent N calendar months
$monthly = @()
if ($MonthlyCount -gt 0) {
    $monthly = @($files |
        Group-Object { $_.LastWriteTime.ToString('yyyy-MM') } |
        Sort-Object Name -Descending |
        Select-Object -First $MonthlyCount |
        ForEach-Object { $_.Group[0] })
}

# Keep the latest backup from each calendar year older than the monthly window
# (falls back to the oldest file on disk if nothing is older than the cutoff)
$annual = @()
if ($AnnualCount -gt 0) {
    $cutoff = $now.AddMonths(-$MonthlyCount)
    $annual = @($files |
        Where-Object { $_.LastWriteTime -le $cutoff } |
        Group-Object { $_.LastWriteTime.ToString('yyyy') } |
        Sort-Object Name -Descending |
        Select-Object -First $AnnualCount |
        ForEach-Object { $_.Group[-1] })

    if ($annual.Count -eq 0) {
        $annual = @($files | Select-Object -First 1)
    }
}

$keep = @($recent + $monthly + $annual |
    Select-Object -ExpandProperty FullName -Unique)

# Always retain at least the newest file
if ($keep.Count -eq 0) {
    $keep = @($files[-1].FullName)
}

$generated = @()
if ($Compress) {
    foreach ($file in ($files | Where-Object {
        $_.FullName -in $keep -and $_.Extension -ne '.7z'
    })) {
        $dest = "$($file.FullName).7z"
        if ($WhatIf) {
            Write-Output "WhatIf: Compressing '$($file.FullName)' -> '$dest'"
            continue
        }

        $tmp = "$dest.$([guid]::NewGuid().ToString('N')).tmp.7z"
        try {
            & $SevenZipPath a -t7z -mx=7 -stl $tmp $file.FullName | Out-Null
            if ($LASTEXITCODE -ne 0) { throw "7-Zip create failed: $($file.FullName)" }

            & $SevenZipPath t $tmp | Out-Null
            if ($LASTEXITCODE -ne 0) { throw "7-Zip test failed: $tmp" }

            Move-Item -LiteralPath $tmp -Destination $dest -Force
            $generated += $dest
            Remove-Item -LiteralPath $file.FullName -Force
        }
        finally {
            if (Test-Path -LiteralPath $tmp) {
                Remove-Item -LiteralPath $tmp -Force
            }
        }
    }
}

$protected = @($keep) + @($generated)
$lengthDeleted = [long]0
$toDelete = @($files | Where-Object { $_.FullName -notin $protected })

foreach ($file in $toDelete) {
    $lengthDeleted += $file.Length
    if ($WhatIf) {
        Write-Output "WhatIf: Deleting '$($file.FullName)' [$($file.LastWriteTime)]"
    } else {
        Write-Output "Deleting '$($file.FullName)' [$($file.LastWriteTime)]"
        Remove-Item -LiteralPath $file.FullName -Force
    }
}

Write-Output "Operation complete."
if ($Summary) {
    $retained = if ($WhatIf) {
        @($files | Where-Object { $_.FullName -in $keep })
    } else {
        @($protected | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } |
            ForEach-Object { Get-Item -LiteralPath $_ } |
            Sort-Object LastWriteTime)
    }

    Write-Output "Retained files:"
    $retained | ForEach-Object { " [$($_.LastWriteTime)] $($_.FullName)" }

    $deletedMb = [math]::Round($lengthDeleted / 1MB, 3)
    $remainingBytes = [long](($retained | Measure-Object -Sum Length).Sum)
    $remainingMb = [math]::Round($remainingBytes / 1MB, 3)
    $totalBytes = $remainingBytes + $lengthDeleted
    $percentDeleted = if ($totalBytes -gt 0) {
        [math]::Round(($lengthDeleted / $totalBytes) * 100, 1)
    } else { 0 }

    Write-Output "Removed ${deletedMb} MiB (${percentDeleted}%), kept ${remainingMb} MiB"
}
```

## Usage

By default, the script keeps every backup from the last 30 days, one backup per month for the last 12 months, and one annual backup beyond that. You can test it against a folder with `-WhatIf` first:

```powershell
./Prune-Backups.ps1 -Path "C:\Backups" -Extensions .nps,.7z -RecentDays 30 -MonthlyCount 12 -AnnualCount 1 -WhatIf
```

It will report which files would be deleted, which would be kept, and how much space you'll save.

Add `-Compress` to archive kept files to `.7z` via 7-Zip. Each archive is written to a temporary file with `-stl` (preserving the original file's timestamp), verified with `7z t`, and only then moved into place before the uncompressed original is removed.

## Scheduling

To run it as a daily scheduled task, point it at your backup directory and drop `-WhatIf`:

> **Program/script**: `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe`  
> **Add arguments (optional)**: `-NoProfile -NonInteractive -ExecutionPolicy Bypass -File C:\Scripts\Prune-Backups.ps1 -Path "C:\Backups" -Extensions .nps,.7z -Compress`
