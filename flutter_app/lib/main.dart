// Flutter benchmark app — identical to RN counterpart.
// Renders 1000-item scrollable list with complex per-item layout.
// Tracks frame time via SchedulerBinding and displays a live FPS overlay.

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

void main() => runApp(const BenchmarkApp());

class BenchmarkApp extends StatelessWidget {
  const BenchmarkApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Flutter Benchmark',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
          useMaterial3: true,
        ),
        home: const BenchmarkHome(),
      );
}

class BenchmarkHome extends StatefulWidget {
  const BenchmarkHome({super.key});

  @override
  State<BenchmarkHome> createState() => _BenchmarkHomeState();
}

class _BenchmarkHomeState extends State<BenchmarkHome> {
  static const int itemCount = 1000;

  // Frame stats
  final List<double> _frameTimesMs = [];
  int _droppedFrames = 0;
  int _totalFrames = 0;

  @override
  void initState() {
    super.initState();
    SchedulerBinding.instance.addTimingsCallback(_onFrameTimings);
  }

  @override
  void dispose() {
    SchedulerBinding.instance.removeTimingsCallback(_onFrameTimings);
    super.dispose();
  }

  void _onFrameTimings(List<FrameTiming> timings) {
    for (final t in timings) {
      // total frame time = build + raster (microseconds)
      final ms = t.totalSpan.inMicroseconds / 1000.0;
      _frameTimesMs.add(ms);
      _totalFrames++;
      // Drop check: > 16.67ms at 60Hz target
      if (ms > 16.67) _droppedFrames++;
      if (_frameTimesMs.length > 600) _frameTimesMs.removeAt(0);
    }
    if (mounted) setState(() {});
  }

  double get _avgFrameMs {
    if (_frameTimesMs.isEmpty) return 0;
    final sum = _frameTimesMs.reduce((a, b) => a + b);
    return sum / _frameTimesMs.length;
  }

  double get _dropPct =>
      _totalFrames == 0 ? 0 : (_droppedFrames * 100.0 / _totalFrames);

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(
          title: const Text('Flutter Benchmark — 1000 items'),
          actions: [
            Center(
              child: Padding(
                padding: const EdgeInsets.only(right: 12),
                child: Text(
                  'avg ${_avgFrameMs.toStringAsFixed(2)}ms · drops ${_dropPct.toStringAsFixed(2)}%',
                  style: const TextStyle(fontSize: 12),
                ),
              ),
            ),
          ],
        ),
        body: ListView.builder(
          itemCount: itemCount,
          itemExtent: 96,
          itemBuilder: (context, i) => _Item(index: i),
        ),
      );
}

class _Item extends StatelessWidget {
  const _Item({required this.index});
  final int index;

  static const _palette = [
    [Color(0xFF6366F1), Color(0xFFA855F7)],
    [Color(0xFFEC4899), Color(0xFFF97316)],
    [Color(0xFF10B981), Color(0xFF06B6D4)],
    [Color(0xFFF59E0B), Color(0xFFEF4444)],
    [Color(0xFF3B82F6), Color(0xFF8B5CF6)],
  ];

  @override
  Widget build(BuildContext context) {
    final colors = _palette[index % _palette.length];
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [colors[0].withValues(alpha: 0.10), colors[1].withValues(alpha: 0.05)],
        ),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: colors[0].withValues(alpha: 0.20)),
      ),
      child: Row(
        children: [
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(
              gradient: LinearGradient(colors: colors),
              borderRadius: BorderRadius.circular(28),
              boxShadow: [
                BoxShadow(
                  color: colors[0].withValues(alpha: 0.30),
                  blurRadius: 8,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
            child: Center(
              child: Text(
                '#$index',
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                  fontSize: 12,
                ),
              ),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  'Item $index — Performance Benchmark',
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 4),
                Text(
                  'Subtitle line for entry $index with extra description text',
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.grey[700],
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 4),
                Row(
                  children: [
                    _Tag(text: 'tag-${index % 7}', color: colors[0]),
                    const SizedBox(width: 6),
                    _Tag(text: 'v${(index % 12) + 1}', color: colors[1]),
                  ],
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: colors[1].withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              '${(index * 13) % 1000}',
              style: TextStyle(
                color: colors[1],
                fontWeight: FontWeight.bold,
                fontSize: 12,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _Tag extends StatelessWidget {
  const _Tag({required this.text, required this.color});
  final String text;
  final Color color;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.10),
          borderRadius: BorderRadius.circular(4),
          border: Border.all(color: color.withValues(alpha: 0.30)),
        ),
        child: Text(
          text,
          style: TextStyle(color: color, fontSize: 10, fontWeight: FontWeight.w500),
        ),
      );
}
