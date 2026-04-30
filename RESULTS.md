# Benchmark Results

Community-contributed runs. PR your numbers in this format:

```
### Run by [name / GitHub handle] — YYYY-MM-DD
- Device: <model> (<chip>)
- OS: <version>
- Flutter: <version>, <mode> (debug/profile/release), <arch>
- RN: <version>, <mode>, <architecture: old/new (Fabric+JSI)>
- Test: <description, e.g. "60-second scroll across full 1000-item list">

Flutter: avg X.XXms · drops X.XX%
RN:      avg X.XXms · drops X.XX%

Notes: <optional context>
```

---

## Run by Ishaq Hassan (@ishaquehassan) — 2026-05-01

- Device: **Pixel 8 (Tensor G3, Mali-G715 Immortalis 7-core)**
- OS: Android 17 (build BD1A.250905.005)
- Display: 60Hz active during run (Pixel 8 supports 60–120Hz, system held 60Hz this session)
- Flutter: 3.43, **profile mode**, ARM64
- RN: 0.85, **release mode**, new architecture (Fabric + JSI), Hermes
- Test: cold launch → ~25 scroll swipes across 1000-item list → read steady-state stats from in-app overlay

```
Flutter: avg 9.84ms · drops 27.18%
RN:      avg 11.86ms · drops 41.30%
```

**Notes:**
- Drop threshold in code is hardcoded to 16.67ms (60Hz frame budget). On 120Hz displays this number under-counts drops.
- Flutter wins steady-state frame time by ~17% (≈2ms per frame on this workload), drops by ~14 percentage points.
- Both are well under the 16.67ms budget on average — neither framework looks "janky" to the human eye on this device.
- This is much closer than the original "3× faster" framing on iPhone 16 Plus implied. iPhone A18 vs Pixel Tensor G3 is a separate axis (A18 is meaningfully faster CPU/GPU per-thread), so iOS numbers may diverge from these.
- RN cold-start frames inflate the early average heavily (drops ~79% in the first second). Flutter's first-second drops were ~59%. Steady-state numbers above are post-warmup.
- This is **scroll-driven rendering**, the worst case for redraw. Static UI, navigation, form input would show a much smaller gap.

---

## Pending — iOS / iPhone real-device runs

No iPhone numbers yet. Seeking contributors with:
- iPhone 16 Plus (60Hz)
- iPhone 16 Pro / Pro Max (120Hz ProMotion)
- Side-by-side video showing both apps scrolling

Open a PR with your run.
