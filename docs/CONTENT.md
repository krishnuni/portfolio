# Content provenance

This release describes five working applications. Each case study draws on the corresponding project documentation.

- [Hush](https://github.com/krishnuni/hush/blob/main/README.md), including its [3 November 2026 verification record](https://github.com/krishnuni/hush/blob/main/docs/STATUS.md).
- [Gateway](https://github.com/krishnuni/gateway/blob/main/README.md), including its [22 October validation record](https://github.com/krishnuni/gateway/blob/main/docs/VALIDATION.md).
- [Search Atlas](https://github.com/krishnuni/search-atlas/blob/main/README.md), including its [22 October verification record](https://github.com/krishnuni/search-atlas/blob/main/docs/VERIFICATION.md).
- [Fold](https://github.com/krishnuni/Fold/tree/9a293205b2e9d6625c39f07cb68b12ee9cb1675c) and its [verification record](https://github.com/krishnuni/Fold/blob/9a293205b2e9d6625c39f07cb68b12ee9cb1675c/docs/VERIFICATION.md).
- [Needle](https://github.com/krishnuni/Needle) and its [ranking and sync logic](https://github.com/krishnuni/Needle/blob/611c8c612f1cc9c5e09b3b58c207d3c56e6800cc/core.mjs). The four tracks on the interactive sleeve are fictional. The demonstration uses no listener account, API key or personal archive.

Images are actual project captures: Hush's `docs/images/library-desktop.png` and `reader-mobile.png`; Gateway's `docs/screenshots/manifolds.png`; Search Atlas's `docs/screenshots/laboratory.png` and `comparison.png`. They are encoded as WebP for delivery, not replaced by planning artwork.

Education, internship, employment, availability and contact use the supplied **Vai Krishnan CV 1.pdf**, dated October 2026. The downloadable document is unchanged. Expected graduation is 2026; completion is not claimed. No LinkedIn address, employment metrics or testimonials were invented.

Project test counts belong to their linked, dated reports and are not a fresh audit of those apps. Keep the CV, time-sensitive profile and curated manifest in step when updating the portfolio.

## Fold

The [studio revision used for the example](https://github.com/krishnuni/Fold/tree/9a293205b2e9d6625c39f07cb68b12ee9cb1675c) supplies the wordmark, the camera mesh and the pattern. The static fallback is a WebP of `docs/camera.png`. The transparent camera is an orthographic render of that object at the [replay](ARCHITECTURE.md#fold-assembly) viewing angles of 0.58 radians azimuth and 0.93 radians elevation. The rails are separate polygons animated from the solved blank. The motion conveys the assembly order. It makes no prediction of physical fit or strength.

## Bluff Knoll

Watershed uses [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) accessed on 29 December 2026. SRTM data courtesy of the U.S. Geological Survey. See [dataset credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

To reproduce the 72,450-byte elevation file, download [S35E118.hgt.gz](https://s3.amazonaws.com/elevation-tiles-prod/skadi/S35/S35E118.hgt.gz) and run the following from the repository root.

```sh
node scripts/bluff-knoll.mjs S35E118.hgt.gz
```

The script verifies the uncompressed tile and extracts columns 800–1024 and rows 1278–1438 inclusive, indexed from zero in the north-west corner. It preserves the original big-endian signed metre samples. Each arc second spans about 25.55 m east and 30.82 m south at this latitude.

The displayed mesh exaggerates height by 1.85× and traces contours at 40 m intervals. The routing model uses the original elevations, conditioning small depressions and flats for drainage. The lengths are horizontal distances along the resulting eight-neighbour paths. The model stops at the boundary and does not predict actual streamflow.
