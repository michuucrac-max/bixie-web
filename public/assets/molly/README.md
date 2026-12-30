# Bixie sprite assets

Add the three transparent WebP sprite sheets in this folder:

- `idle-breathing.webp` — seven horizontal frames for idle breathing and blinking.
- `reactions.webp` — seven horizontal frames for reactions.
- `music-dance.webp` — seven horizontal frames for dancing.

All three sheets must contain seven equally sized frames arranged in one horizontal row. The current player uses `background-size: 700% 100%` and `steps(7)` in the Bixie home page.

The source package is `bixie-public-assets.zip`. Extract the three WebP files here to enable the animated character. Until they are present, the website displays Bixie's static illustration as a fallback.
