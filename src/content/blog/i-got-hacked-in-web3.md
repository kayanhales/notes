---
description: How I lost over $400 in a crypto hack, rescued my ENS name and POAPs, and rebuilt my wallet security.
pubDate: 2026-03-14
title: "I Got Hacked in Web3. Here's Exactly What Happened and How I Tried to Fix It."
updatedDate: 2026-12-10
tags:
  - technology
  - web3
  - cybersecurity
  - blockchain
  - crypto
  - wallet-security
category: technology
---

>How I saved my ENS and POAPs after getting hacked

I was minding my own business when my phone blew up with notifications.

MetaMask. Rainbow. One after another. By the time I unlocked my screen, over $400 was gone. 200 aBasUSDC I had quietly earning yield on AAVE, another 9 USDC, and most of my ETH... just GONE. Confirmed. Irreversible.

If you're new to Web3 like me, this post is for you. Not to scare you, but because I wish someone had explained this stuff to me before it happened (or at least I wish I'd done a little more research before throwing money into a hot wallet, haha). Let me walk you through exactly what went down, what I got wrong, and what I'm doing differently now.

## First, Some Context

I'm not a crypto expert. I'm someone who believes blockchain is the future and is trying to build a presence in Web3 while learning as I go. I had a MetaMask wallet, some ETH, some USDC earning yield on AAVE on Base, and a collection of POAPs I'd earned from events and communities I care about.

I thought I was being reasonably careful. I wasn't using sketchy sites. I wasn't clicking random links. I thought I was fine.

I was not fine.

## What I Did Wrong

A while back I wanted to try out a few different wallet apps — Rabby and Phantom. They're both legitimate, well known wallets. When I went to connect my existing MetaMask wallet, there was an option right there on the screen to enter my seed phrase. No warning. No explanation of what that actually meant. Just a field that said import your wallet and a place to type your words.

As a beginner I thought that was just how you connected wallets. It was literally right there in the UI. It looked normal. I didn't realize that entering your seed phrase into any app, even a completely legitimate one, is essentially handing over your master key to that software.

I really wish those apps didn't even put that option there. Or at the very least put a giant warning next to it explaining what you're actually doing. Because to a newcomer, "import wallet" sounds like "connect wallet." It does not sound like "give this app permanent access to everything you own."

I don't know for certain how my wallet was compromised. Both Rabby and Phantom are legitimate wallets with good reputations, and importing a seed phrase into either doesn't automatically mean it has been stolen. But typing those words into additional apps increased the number of places where my keys could potentially be exposed. That was a risk I didn't understand at the time.

## How the Hack Actually Worked

Here's the part that really got me. The day my funds were drained, I never clicked anything suspicious. I never visited a sketchy site. I was just going about my day when the notifications started.

My suspicion is that the attacker already had access to my wallet's keys. The timing of the wallet imports made me suspect a connection, but I can't prove that's how they got access.

When you type your seed phrase into software, you're not just "importing" your wallet. You're giving that software the information it needs to derive your private keys. Anyone who has your seed phrase can control your wallet completely. They don't need your phone. They don't need your password. They don't need your approval for anything. They can sign any transaction they want, from anywhere in the world, as if they were you.

It's possible a bot was monitoring my wallet, but I can't confirm that. Less than 24 hours after the suspected exposure, my funds were drained. Here's what I saw in the transaction history:

- Approved the aBasUSDC token, then swapped my **200 aBasUSDC** (my AAVE yield position on Base) into ETH
- Approved USDC, then swapped my **9 USDC** into ETH
- Sent **0.191 ETH (\~$401)** out to their wallet
- Sent a small amount of remaining ETH to clean up

The whole thing took seconds. The transactions were consistent with someone having unauthorized access to my wallet's signing keys, although the transaction history alone doesn't establish how that access was obtained. I didn't trigger anything. The notifications I got were just me watching it happen in real time, completely helpless.

That's the terrifying part about seed phrase exposure. It's not that someone gets into your wallet once. It's that they become you. Permanently. Until you abandon that wallet entirely.

There's definitely a feeling of vulnerability when you get hacked. You feel exposed, naked, silly, panicky. Immediately I'm thinking, oh my gosh what do I do? Can I get my money back? Why me? What did I do wrong? I still had access to the compromised wallet, so I'm looking for a reverse button or a report fraud button like you would with your bank account. Of course, there is no reverse button. A rabbit hole of googling basically told me there's not much I can do about the funds besides file a report, which I did. Then it mentioned to transfer any assets I still had access to, ASAP. The only assets I could think of, aside from the money that was wiped, were my two POAPs.

## First Things First: Saving My ENS Name

Before I even got to the POAPs, I had one more urgent problem. I remembered that I have an ENS name, a .eth domain that's basically my Web3 identity. With ENS, there are a few settings to pay attention to: ownership, management permissions, and the ETH address record (the wallet address people see when they look you up). Ownership and management can be separate. My compromised MetaMask wallet was associated with both ownership and the ETH address record.

That had to change immediately. If I left it, the attacker could point my ENS name to any wallet they wanted, impersonate me in Web3 spaces, or hold my identity hostage. Your ENS name is your reputation onchain. Losing control of it is not just an inconvenience, it's an identity theft problem.

I connected my Trezor to the ENS app and transferred everything to my Trezor address. Every step required a physical button press on the actual device, which is exactly how it should work. The compromised wallet can no longer touch my ENS name.

If you have an ENS name, go check right now which address is set as your owner. If it's a hot wallet, consider moving ownership and management permissions to a secure hardware-backed wallet, and check where your address records point.

## The POAP Rescue Mission

Okay this part is kind of chaotic but stick with me.

I have POAPs — those little NFT badges you collect from Web3 events and communities. Mine were from a Women in Web3 event and an ETH Global coworking event in Detroit. To me they're not just collectibles, they're my onchain resume. Proof that I showed up, participated, and have been building in this space. I wasn't going to leave them in a compromised wallet.

The first POAP was on Ethereum mainnet. I went to OpenSea, transferred it to my Trezor cold wallet. Easy.

The second POAP was on Gnosis Chain and was not easy at all. I tried calling the transfer method directly on the contract via Gnosisscan, but even after sourcing xDAI for gas, the transaction failed. I couldn't establish exactly why the transaction failed, so I had to find another way.

Then I found it. At the time, I found a transfer to mainnet option in the official POAP app. Once it's on Ethereum, OpenSea can see it and you can transfer it from there.

What followed was a cross-chain rescue operation across multiple chains, all while racing the clock from a wallet I knew was compromised. I had to source the right gas tokens on the right chains using Jumper, carefully manage how much ETH I had left after each fee, and make sure I didn't run out of gas halfway through.

It was a crash course in cross-chain transactions that I absolutely did not plan to take that day. It cost me in gas and took hours of figuring it out in real time.

Worth every confusing, expensive minute.

## What I Should Have Been Using All Along

After all this I did a lot of research and made some changes. Here's my new setup:

**A cold wallet for long term storage.** I had actually ordered a Trezor a few days before the hack, but wasn't using it as my primary wallet yet. A hardware wallet, whether that's a Trezor, Ledger, or another device, is designed to keep your private keys isolated from your computer and require confirmation when signing transactions. That's the whole point. But it can't protect you if someone gets your seed phrase, if you approve a malicious transaction, or if an existing token approval allows someone to move your funds. You still have to check what you're signing.

**A separate hardware wallet for everyday interactions.** I ordered a Tangem that same day, which is a card-style hardware wallet that's simpler for day to day use. The idea is to keep the bulk of my holdings on the Trezor and use a second, more accessible hardware wallet for smaller amounts when I need to interact with DeFi or other protocols. I like to think of it as a warm wallet.

**Hot wallets for testing only, never for holding value.** I'm not giving up hot wallets entirely, even though in the heat of the moment I verbally said "I'm done with hot wallets!" Ha. The problem wasn't the hot wallet itself, it was my lack of security. Hot wallets are genuinely useful for testing new protocols, exploring new chains, or interacting with things you're not sure about yet. Think of a hot wallet as a disposable tool. Use it, interact with whatever you need to interact with, then move on. Never keep meaningful funds in it. Never stake or yield from it.

**Revoke.cash on a regular basis.** [Revoke.cash](https://revoke.cash/) is a tool that helps you inspect and revoke supported token approvals. Checking is free, though revoking an approval generally costs gas. Think of it like going through your subscriptions and cancelling the ones you forgot about, except the stakes are much higher. You can paste your wallet address to see your approvals without even connecting anything. Go check yours right now. Just remember that revoking approvals won't make a wallet with compromised keys safe again.

**The seed phrase rule I'll never break again.** My hardware wallet's seed phrase lives offline, on paper or stamped into metal. It never gets typed into an everyday app, browser extension, or website. If I need to recover a hardware wallet, I'll follow the manufacturer's official recovery procedure. If anything asks for your seed phrase to "connect," it's either a scam or you're about to make the same mistake I made. Legitimate apps connect to hardware wallets by talking to the device directly. They never need your words.

I do plan to stamp mine into metal soon. Paper is vulnerable to fire, flood, and just natural deterioration over time. I just ordered a titanium card to stamp my seed phrase into. A well-designed metal backup, whether titanium or stainless steel, can offer better resistance to fire and water than paper.

## What I Learned

Losing over $400 was painful. And by the time I finished the ENS and POAP rescue operations, I'd spent another $15 to $20 in gas fees on top of that. The real cost of this hack was closer to $425. But honestly it could have been so much worse, and I got this lesson early before I had significantly more at stake.

Your seed phrase is your entire wallet, not just a password. Anyone who has those words can sign transactions as you, from anywhere, at any time, with no way to stop them. The "import seed phrase" field in a wallet app and the "connect wallet" button are not the same thing, even when they're sitting right next to each other on the screen. And some token approvals can remain active long after you've stopped using a protocol, unless they're revoked, used up, or expire under the applicable approval mechanism. None of this is obvious when you're new. That's exactly why I wrote this. Hardware wallets aren't a luxury for people with huge portfolios. If you have any crypto at all, or an ENS name, or POAPs you care about, they're worth protecting properly.

## One Last Thing

I'm still building. Still learning. Still showing up.

This didn't scare me away from Web3. If anything it made me more committed to understanding it properly. The technology is real, the community is real, and the opportunity is real. You just have to learn the rules of the road before you drive.

If this post helped you avoid the mistake I made, go check revoke.cash and keep your hardware wallet's seed phrase offline. That's all I ask.

Stay safe out there.

— Kayan

Cover photo credit: [Tima M on Pexels](https://www.pexels.com/photo/person-in-black-hoodie-hacking-a-computer-system-5380651/)

*Originally published on [Paragraph (formerly Mirror)](https://paragraph.com/@0x508c819335e51ca7dfdd8b42ded74c5ca3019337/i-got-hacked-in-web3-heres-exactly-what-happened-and-how-i-tried-to-fix-it) on March 14, 2026. Updated in December 2026 for technical accuracy. The wallet setup described reflects my plans at the time of the original post.*
