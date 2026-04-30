# Flutter vs React Native — Mobile UI Performance Benchmark

A reproducible, open-source benchmark comparing **Flutter** and **React Native** on identical UI workloads. Built in response to Dmitry Nikishov's [LinkedIn pushback](https://www.linkedin.com/feed/update/urn:li:activity:7455565564766265345/) on a perf-comparison post — the repo he asked for.

> **Honest stance**: numbers in the original post were directional. This repo lets anyone reproduce a clean benchmark on their own hardware with full methodology transparency. Truth over PR.

---

## What this measures

Both apps render an **identical** UI:
- 1000-item scrollable list
- Each item: gradient avatar, title, subtitle, two tag pills, badge counter
- ~6 visual elements per item, gradient + shadow rendering
- `ListView.builder` (Flutter) vs `FlatList` with `getItemLayout` (RN) — both lazy-virtualized
- Live frame stats overlay in app bar showing average frame time + dropped %

This is a **steady-state scrolling benchmark**, not cold start. Cold start is RN's strength (see Dmitry's iOS benchmark for that lens).

---

## How to run

### Flutter app
```bash
cd flutter_app
flutter pub get

# Real device (recommended for accurate numbers)
flutter run --release -d <your-device-id>

# iOS Simulator (Flutter only supports debug mode on simulator,
# numbers will be slower than reality — see Caveats)
flutter run -d "iPhone 16 Plus"
```

### React Native app
```bash
cd RNApp
npm install
cd ios && bundle install && bundle exec pod install && cd ..

# Release build on simulator
npx react-native run-ios --simulator="iPhone 16 Plus" --mode Release

# Debug build (slower, dev experience only)
npx react-native run-ios --simulator="iPhone 16 Plus"
```

---

## Methodology

### Frame time measurement

**Flutter side** uses `SchedulerBinding.addTimingsCallback`, which gives `FrameTiming` objects with build phase + raster phase microsecond precision. Drop is counted when `totalSpan > 16.67ms` (60Hz target).

**RN side** uses `requestAnimationFrame` deltas. JS-thread delta between rAF callbacks. Drop counted when `delta > 16.67ms`.

Both measurements are an **approximation of frame production time**, not display refresh interval. See "Frame time vs vsync interval" in [Caveats](#caveats).

### Identical UI verification

Both apps build the exact same visual elements:
- 5-color palette cycled per index
- 56×56 gradient circle avatar with shadow
- Title (font 14, weight 600), subtitle (font 12, grey), two tag pills (font 10)
- Right badge with rounded pill, color-tinted background
- Item height: 96px

Item geometry, padding, margins, border radii, font sizes — all identical.

### Test workflow

1. Launch app
2. Wait for list to render
3. Continuously scroll the list (manual or via UIDeviceCommander)
4. Read average frame time + drop % from the app bar overlay after ~30 seconds of scrolling

For automated runs, use Xcode Instruments → Time Profiler (RN) and Flutter DevTools → Performance (Flutter).

---

## Caveats (READ THIS BEFORE QUOTING NUMBERS)

### 1. Simulator vs real device
**Simulator runs natively on Mac CPU/GPU** (M1/M2/M3 etc), NOT the iPhone's A18 chip. Flutter and RN behave differently because:
- Flutter on simulator runs in **debug mode only** (no AOT compile, slower than reality)
- RN can run in release mode on simulator (closer to real perf)
- Mac silicon is faster than iPhone silicon

→ **Real-device numbers are the only ones worth quoting publicly.**

### 2. Frame time vs vsync interval
"Frame time" in this benchmark = **how long renderer takes to produce one frame**.
NOT the same as **vsync interval** (how often display refreshes — 16.67ms at 60Hz, 8.33ms at 120Hz).

Render time UNDER vsync interval = smooth.
Render time NEAR/OVER vsync interval = dropped frames.

iPhone 16 Plus is **60Hz** (ProMotion is Pro-only), so frame budget = 16.67ms.

### 3. Scrolling vs static
This benchmark stresses **scroll-driven rendering** (worst-case redraw). Static UI rendering would show a much smaller gap between frameworks.

### 4. RN architecture matters
This template uses RN 0.85 with the **new architecture** (Fabric + JSI) by default. Old-architecture RN (bridge-based) would be significantly slower — don't conflate the two.

---

## Results — community contributions welcome

Add your runs as a PR to `RESULTS.md`. Template:

```
### Run by [your name] — [date]
- Device: iPhone 16 Plus (A18 chip)
- iOS: 18.5
- Flutter: 3.43, release mode, ARM64
- RN: 0.85, release mode, new architecture (Fabric/JSI)
- Test: 60-second scroll across full 1000-item list

Flutter: avg X.XXms · drops X.XX%
RN:      avg X.XXms · drops X.XX%
```

**Currently seeking**: real iPhone 16 Plus numbers, real Pixel 8/9 numbers, side-by-side video.

---

## Why this exists

A LinkedIn post claimed Flutter beats RN at frame time on iPhone 16 Plus. A senior engineer ([Dmitry Nikishov](https://www.linkedin.com/in/dmitry-nikishov/)) called for transparency: where's the repo? Fair ask. This is the repo.

Whatever numbers come out of running this honestly are the right numbers to quote. If RN turns out closer than the original claim implied, that's useful information. If Flutter's lead is bigger than claimed, also useful. The point is reproducibility, not winning.

> **The mark of a senior engineer is updating their priors with better data, not defending stale claims.**

---

## License

MIT. Fork, run, contribute results, share.

---

## Maintainer

[Ishaq Hassan](https://ishaqhassan.dev) — Flutter framework contributor (6 merged PRs into `flutter/flutter`), Engineering Manager.
