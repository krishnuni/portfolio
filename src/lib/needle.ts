// Fictional listening runs, grouped by whole days before the end of the sample.
type Track = {
  title: string;
  runs: [daysAgo: number, plays: number][];
};
const sample: Track[] = [
  {
    title: 'Static Bloom',
    runs: [
      [81, 14],
      [64, 10],
      [28, 4],
    ],
  },
  {
    title: 'Night Ferry',
    runs: [
      [45, 7],
      [35, 8],
      [17, 6],
    ],
  },
  {
    title: 'After Rain',
    runs: [
      [37, 4],
      [21, 5],
      [7, 5],
      [3, 2],
    ],
  },
  {
    title: 'Sea Glass',
    runs: [
      [6, 3],
      [2, 5],
      [0, 4],
    ],
  },
];

export function rankTracks(recent: boolean, tracks: Track[] = sample) {
  return tracks
    .map(({ title, runs }) => ({
      title,
      score: runs.reduce(
        (total, [age, count]) => total + count * (recent ? 2 ** (-age / 21) : 1),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
}

export function sleeveRows(recent: boolean) {
  return rankTracks(recent).map(({ title, score }) => ({
    title,
    value: recent ? score.toFixed(2) : String(score),
  }));
}

export const captions = [
  'Each play counts once, however long ago it was.',
  'A play from three weeks ago carries half the weight of one today.',
];
