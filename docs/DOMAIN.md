# Portfolio address

The public homepage is [vai.is-a.dev](https://vai.is-a.dev/). GitHub Pages serves this repository. Its custom domain is independent of the three project demo URLs.

The page generator reads `SITE_URL` for canonical and Open Graph URLs, the sitemap and the robots file. It defaults to the public HTTPS address. Set `BASE_PATH` independently for the asset and navigation prefix. A local build under `/portfolio/` can exercise subdirectory delivery without changing canonical URLs.

Pull requests verify the built pages. The workflow deploys on a push to `main` or a manual workflow dispatch. Do not use a manual dispatch for a preview.
