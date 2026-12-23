+++
title = "Reading Seagate’s 48-bit SMART counters"
date = 2017-09-17
updated = 2026-12-19
subtitle = "how I accidentally became salesman of the month"
description = "Decode Seagate's 48-bit raw Read Error Rate and Seek Error Rate SMART counters into actual errors vs. total operations with an interactive browser calculator."
tags = ["hardware", "sysadmin", "web"]
+++

When I was 16, I worked at a computer shop. My standard diagnostics kit for slow computers included using a disk health utility based on `smartctl`, which very frequently identified Seagate hard drives as failing. I saw dozens of systems with seek error counts in the millions. On this basis, we sold quite a few SSD upgrades.

My coworkers soon adopted this practice as well. We joked about how awful these Seagate drives in particular were, that they were all on the verge of failure when a customer walked in.

Months into this job, I discovered that this basis was false[^1]. Seagate uses the read and seek error rate fields to store two separate values, and the tools had been reading them as a single decimal number.

## Interpreting raw read and seek error rates

Most Seagate drives pack the values as such: the upper (first) 16 bits of the field store the number of errors and the lower 32 bits store the number of events.

If you have a (misinterpreted) decimal value for one of these fields, you can paste it below to see its translation.

{{< smart >}}

Alternatively, you can read the values as hexadecimal and use only the first four digits to count the number of errors.

## Does it matter?

Probably not today. You're better off in most cases trusting the drive's overall self-reported SMART status rather than trying to interpret each parameter yourself. And if you're doing anything latency sensitive off of a mechanical drive... don't.

## Further reading

- [The explanation by fzabkar that helped me figure this out](https://web.archive.org/web/20211208195204/http://www.users.on.net/~fzabkar/HDD/Seagate_SER_RRER_HEC.html)
- [Stjepan Groš on Seagate SMART values](https://sgros.blogspot.com/2013/01/seagate-disk-smart-values.html)

[^1]: though I posit that the SSD upgrades were still warranted given that the initial complaint was poor performance
