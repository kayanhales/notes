---
description: How I recovered a broken Raspberry Pi installation using GNU ddrescue, Linux filesystem repair tools, and ChatGPT as a learning companion.
pubDate: 2026-12-05
title: "How I Recovered My Raspberry Pi Homelab Without Reinstalling Linux"
updatedDate: 2026-12-05
tags:
  - technology
  - linux
  - raspberry-pi
  - homelab
  - disaster-recovery
  - kubernetes
  - ai
  - fedora
category: technology
---

*An unexpected lesson in Linux administration, disaster recovery, and learning with AI.*

I recently made the switch to Linux as my personal daily driver. One of my goals is to become more comfortable with Linux administration, networking, Kubernetes, and self-hosting.

What I didn't anticipate was getting a hands-on lesson in disaster recovery within my first few days of using my new ThinkPad.

But here we are.

## It started with a simple upgrade

I have a Raspberry Pi 5 with 8GB of RAM that I'm using as a small homelab. It's running Raspberry Pi OS, with K3s, Docker, Grafana, Portainer, and Tailscale already installed.

It had been a while since I'd done any significant maintenance on it, so I decided to update everything.

```bash
sudo apt update
sudo apt full-upgrade
```

There were 396 packages to upgrade, including the Linux kernel, firmware, Docker, and several system components.

Unfortunately, my SSH session disconnected while the upgrade was waiting for input on a configuration file.

After reconnecting, I discovered that the original package management processes were still running. With some troubleshooting, I was able to recover the package manager, complete the upgrade, and verify that there were no outstanding dependency issues.

Then I rebooted.

And my Raspberry Pi disappeared.

## Where did my Raspberry Pi go?

I couldn't SSH into it. I couldn't ping it. Tailscale reported that it was offline.

I connected a monitor directly to the Pi, hoping to see something useful. Eventually, I was greeted with filesystem recovery messages followed by errors like these:

```text
rootfs: recovering journal
rootfs contains a file system with errors, check forced.

mmc0: Card stuck being busy!
I/O error, dev mmcblk0
```

Not exactly what I wanted to see.

At this point, I could have simply flashed a fresh Raspberry Pi OS image onto the microSD card and started over. There wasn't anything particularly mission-critical running on my Pi.

But where's the learning opportunity in that?

I wanted to see if I could recover the existing installation.

## A little help from ChatGPT

Before I get into the technical details, I want to be transparent about something: I worked through this recovery with ChatGPT.

I'm still learning Linux administration, and many of the commands I used throughout this process were completely new to me. Had I attempted this on my own, it would have taken me considerably longer to research the tools, understand their options, and determine which steps to take next.

Instead, I used ChatGPT as an interactive learning companion. I shared terminal outputs, asked questions, received explanations, and worked through the recovery one step at a time.

I didn't always know what the next command would be, but I was learning why we needed it.

That distinction matters to me. My goal isn't simply to get things working. I want to understand how they work.

## Step 1: Preserve the original storage

The first thing we decided to do was avoid making any further changes to the potentially damaged microSD card.

I removed it from the Raspberry Pi and connected it to my ThinkPad, which is running Fedora KDE Plasma.

Using `lsblk`, I identified the card and its two partitions.

```bash
lsblk -o NAME,SIZE,TYPE,FSTYPE,LABEL,RO,MOUNTPOINTS
```

The card appeared as `/dev/sda`, with a FAT boot partition and an EXT4 root partition.

I then set the device to read-only:

```bash
sudo blockdev --setro /dev/sda
```

This was an important precaution. Before attempting to repair anything, I wanted to preserve the original data.

**A word of caution:** Device names can vary between systems. Always verify which device you're working with before running commands that interact directly with storage.

## Step 2: Recover the disk with GNU ddrescue

This was my first introduction to GNU ddrescue, a data recovery tool designed to copy data from storage devices, including devices experiencing read errors.

I installed it on Fedora:

```bash
sudo dnf install ddrescue
```

Then I created a recovery directory and started imaging the entire microSD card.

```bash
mkdir -p ~/Backups/Homelab/Recovery

cd ~/Backups/Homelab/Recovery

sudo ddrescue -n /dev/sda \
    raspberrypi.img \
    raspberrypi.map
```

One particularly useful feature of ddrescue is its mapfile. It records the progress of the recovery, allowing an interrupted operation to resume without starting from scratch.

I also ran this initial recovery inside a `tmux` session.

After approximately two hours, the results were in:

| Metric | Result |
| --- | --- |
| Data recovered | 128.18 GB |
| Recovery percentage | 100% |
| Read errors | 0 |
| Bad sectors reported | 0 |
| Duration | 2h 1m 57s |

I was genuinely surprised.

Despite the I/O errors reported by the Raspberry Pi, my ThinkPad had successfully read the entire microSD card.

That didn't necessarily mean the card was healthy, but it meant I had a complete disk image to work with.

## Step 3: Create a working copy

Rather than attempting repairs on my only recovery image, I created a separate working copy.

Since my Fedora installation uses Btrfs, I was able to take advantage of copy-on-write reflinks.

```bash
sudo chmod 444 raspberrypi.img

sudo cp --reflink=always \
    raspberrypi.img \
    raspberrypi-working.img

sudo chmod 600 raspberrypi-working.img
```

A reflink allows files to initially share underlying storage blocks. As changes are made, the modified blocks are stored separately.

This meant I could create a working copy without immediately consuming another 128GB of disk space.

Of course, both images were still on the same physical SSD, so this wasn't a substitute for an independent backup.

## Step 4: Investigate and repair the filesystems

This was probably one of the most interesting parts of the entire process.

I learned that Linux allows you to interact with a disk image as though it were a block device using loop devices.

```bash
sudo losetup --find --show \
    --partscan --read-only \
    raspberrypi-working.img
```

My image appeared as `/dev/loop0`, complete with its original partitions:

- `/dev/loop0p1` — FAT boot partition
- `/dev/loop0p2` — EXT4 root partition

I could now investigate the filesystems without touching the original microSD card.

I started with read-only filesystem checks:

```bash
sudo e2fsck -f -n /dev/loop0p2

sudo fsck.fat -n -v /dev/loop0p1
```

The boot partition had a dirty bit set, indicating that it hadn't been properly unmounted. The root filesystem also had a recorded error state.

After detaching the read-only loop device and reattaching the working image in writable mode, I attempted automatic repairs.

```bash
sudo e2fsck -f -p /dev/loop0p2

sudo fsck.fat -a -v /dev/loop0p1
```

The FAT filesystem was successfully repaired, but a subsequent verification revealed additional problems with the EXT4 orphaned inode list.

I ran an interactive repair:

```bash
sudo e2fsck -f /dev/loop0p2
```

Three affected inodes were repaired.

Finally, I ran another read-only verification:

```bash
sudo e2fsck -f -n /dev/loop0p2
echo $?
```

The exit code was `0`.

Both filesystems had now passed their respective checks.

## Step 5: Investigate what went wrong

Rather than immediately restoring the repaired image, I wanted to understand what might have caused the failure.

I reattached the working image in read-only mode and mounted its partitions.

```bash
sudo mkdir -p /mnt/pi-root /mnt/pi-boot

sudo mount -t ext4 -o ro,noload \
    /dev/loop0p2 /mnt/pi-root

sudo mount -t vfat -o ro \
    /dev/loop0p1 /mnt/pi-boot
```

I could now browse the Raspberry Pi's filesystem directly from my ThinkPad.

We investigated:

- APT upgrade history.
- System boot logs.
- Kernel images and modules.
- Initramfs files.
- Boot configuration.
- Partition identifiers.
- Kubernetes configuration and database files.

The upgrade had moved the system from Linux kernel `6.12.25` to `6.12.119`.

Fortunately, both kernel versions were still available, along with their corresponding modules and initramfs files. This gave us a potential rollback option if the new kernel turned out to be problematic.

I also verified that the new kernel and initramfs on the boot partition matched their corresponding files on the root filesystem.

Everything matched.

Even better, I discovered that my Kubernetes database was still present, along with a backup I'd created before starting the upgrade.

One limitation of the investigation was that persistent systemd journal logs weren't available. This made it difficult to establish exactly what had happened during the failed boot.

## Step 6: Restore the repaired image

The safer recommendation was to restore the repaired image onto a different storage device.

I decided to take a calculated risk and reuse the original microSD card. This is a personal learning environment, and I already had the original and repaired disk images preserved on my ThinkPad.

After unmounting the filesystems, detaching the loop device, verifying the target device, and removing its read-only protection, I used ddrescue again.

This time, I reversed the direction of the operation.

```bash
sudo ddrescue -f -n \
    raspberrypi-working.img \
    /dev/sda \
    raspberrypi-restore.map
```

**Warning:** This command overwrites the entire target device. Selecting the wrong device could destroy unrelated data.

Approximately one hour and twenty minutes later, the restoration completed.

```text
pct rescued: 100.00%
bad-sector: 0 B
read errors: 0
Finished
```

I flushed the pending writes, eventually returned the microSD card to the Raspberry Pi, and powered it on.

## Step 7: The moment of truth

It booted!

I was able to SSH into the Raspberry Pi from my ThinkPad again.

But successfully booting was only part of the story. I also wanted to verify that the existing services and applications had survived.

I checked the kernel, memory, storage, system services, hardware status, package dependencies, networking, and Kubernetes cluster.

```bash
uname -r
free -h
df -h
systemctl --failed

vcgencmd get_throttled
vcgencmd measure_temp

sudo dpkg --audit
sudo apt-get check

sudo k3s kubectl get nodes
sudo k3s kubectl get pods -A
sudo docker ps -a
```

The results were encouraging.

| Component | Result |
| --- | --- |
| New Linux kernel | Running |
| Failed system services | 0 |
| CPU temperature | 37.8°C |
| Undervoltage or throttling flags | None |
| Storage I/O errors since boot | None observed |
| SSH | Working |
| Tailscale | Connected |
| Kubernetes node | Ready |
| Kubernetes system pods | Running |
| Grafana container | Running |
| Portainer container | Running |

Even my original Kubernetes cluster, which was over 500 days old, had survived.

I also confirmed that the system clock was synchronized and that the Kubernetes metrics API was responding.

No fresh OS installation. No rebuilding the cluster. No kernel rollback.

## So, what actually caused the problem?

I wish I could provide a definitive answer, but I can't.

The evidence points toward filesystem corruption and storage communication errors around the time of the interrupted upgrade and subsequent reboot.

However, the original cause of those storage errors remains uncertain.

The microSD card could still have an intermittent hardware problem. The fact that it successfully completed the recovery and restoration doesn't guarantee its long-term reliability.

For now, I'm leaving the Raspberry Pi running and observing its stability before making any further significant changes.

Eventually, I'd like to migrate it to SSD storage and establish a more sustainable backup strategy.

## What I learned

Going into this experience, I wasn't familiar with many of the tools and concepts I ended up using.

Coming out of it, I have practical exposure to:

- Linux package management recovery.
- Block devices and partitions.
- GNU ddrescue and recovery mapfiles.
- Btrfs copy-on-write reflinks.
- Loop devices.
- Offline filesystem mounting.
- EXT4 and FAT filesystem repair.
- Kernel and initramfs verification.
- Disk image restoration.
- Post-recovery system validation.

I also learned some important operational lessons.

**Use `tmux` when performing lengthy maintenance operations over SSH.** Create backups before making significant changes. Preserve the original data before attempting repairs. Verify your assumptions before making destructive changes.

And perhaps most importantly, don't confuse a successful recovery with a confirmed root cause.

## Learning Linux in the age of AI

I've been thinking about what it means to learn technical skills now that we have access to tools like ChatGPT.

There was a time when troubleshooting something like this would have meant spending hours searching through documentation, forum posts, and Stack Overflow threads.

Those resources are still incredibly valuable. AI can also be wrong, and its suggestions need to be evaluated carefully, especially when working with commands that can destroy data.

But having an interactive assistant that could help me interpret the output of each command made this experience much more approachable.

I wasn't just following a static tutorial. I was working through an actual problem on my own hardware, with real consequences and unexpected results.

I certainly wouldn't claim that I could reproduce this entire recovery from memory tomorrow. But I now know that these tools exist, what problems they solve, and how they can work together.

That's progress.

I'm looking forward to continuing my Linux and homelab journey. Hopefully, my next lesson will be a little less dramatic.

Although, knowing me, probably not.
