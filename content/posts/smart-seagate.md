+++
title = "Reading Seagate’s 48-bit SMART counters"
date = 2017-09-17
subtitle = "From the sdx1.net archive, with a working decoder"
+++

I once pronounced a string of hard drives defective at the computer shop where I worked. The disk utility said one of them had logged **13,219,996,990** seek errors. Business was good for SSD upgrades.

The number was right. I’d read it wrong.

## One number, two counters

On the Seagate drives I was looking at, the raw value for attribute 7 packed two numbers into 48 bits. The upper 16 bits counted seek errors. The lower 32 counted seeks. The same trick worked for the raw read error rate in attribute 1.

Try the two numbers from my original article, or paste a decimal or hexadecimal value.

{{< smart >}}

## Why hexadecimal helps

Each hexadecimal digit represents four bits. Write the number with leading zeroes until you have twelve digits. Split after the fourth.

For my drive, that gave me `0003` and `13F9253E`. Three errors in 335,095,102 seeks. Quite a difference.

This decoding depends on the drive’s firmware. Check how your model encodes the attribute before using the result. A single counter can’t tell you whether a disk is healthy.

## Further reading

- [The explanation by fzabkar that helped me figure this out](https://web.archive.org/web/20211208195204/http://www.users.on.net/~fzabkar/HDD/Seagate_SER_RRER_HEC.html)
- [Stjepan Groš on Seagate SMART values](https://sgros.blogspot.com/2013/01/seagate-disk-smart-values.html)
