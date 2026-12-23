# Live analytics refinement: where it stopped (23 December 2026)

Work in progress, not reviewed. Only the QYLAT Analytics display changed.

Done: donut, shares and five-week totals follow the bars; navigation icons; percentages beside their names;
phone label kept readable; numbers tick together every 80 ms. In 620 frames all values agreed with the bars.

To fix:
1. The raised "Five-week total" heading is drawn twice, slightly offset. Leave it out of the raised copy.
2. The raised donut is duller than the flat one since its colour filter was removed. Match the colours without a filter.

To do: rerun controls, full cycle and benchmark after those fixes; record; preview; propose one capability and one
signature motion for each of the other four displays (proposal only).

Analytics hold on a machine without a graphics chip, average of three runs: baseline 28.5 fps, motion B 24.5,
this version 21.8. Not measured on the Lenovo or Samsung.
