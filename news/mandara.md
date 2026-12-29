---
title: "con is now Mandara’s Terminal app"
canonical: "https://con.nowledge.co/news/mandara/"
date: 2026-12-29
---

Change your desktop colors in [Mandara](https://mandara.sh/) and watch every open con window change with them. Your shell keeps running.

Mandara is a Linux desktop built for Wayland. Like con, it’s written in Rust and draws its interface with GPUI. When Ahmad Hamdi, Mandara’s creator, [asked if con could be its Terminal app](https://github.com/nowledge-co/con-terminal/issues/664), we were thrilled.

## A terminal that feels at home

Mandara opens con straight to a shell, with the AI panel tucked away. If you have CaskaydiaCove Nerd Font Mono installed, Mandara suggests it at launch. A font you’ve picked in con always wins.

Ahmad tested color sync with two windows open and three theme changes. Both windows followed along. He also upgraded con through Studio and checked that his configuration stayed exactly as he left it.

## Try it on Mandara

1.  In [Mandara 0.71.0](https://github.com/theHamdiz/mandara/releases/tag/v0.71.0) or later, open **Studio → Applications → Mandara apps**. Choose **Install** next to con.
2.  Want con to open by default? Choose **Use as my terminal**. Otherwise, keep your current default.
3.  To follow your desktop colors, enable color sync in Mandara and select the **mandara** theme once in con’s settings.

Studio handles updates on x86_64 and ARM64. Linux support in con is still in preview. We’d love to hear [how it works on your desktop](https://github.com/nowledge-co/con-terminal/issues/664).

Thank you, [Ahmad](https://github.com/theHamdiz), for the patches, the careful testing, and the invitation to build this together. Shukran!
