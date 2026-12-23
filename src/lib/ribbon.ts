// One contour in the poster. The two outer curves share the same knots.
// A travelling phase changes their separation without moving the type.
export const strands = 24;
export function strand(t: number, time = 0, dx = 0, dy = 0) {
  const mix = (a: number, b: number) => +(a + (b-a)*t).toFixed(1);
  const sway = Math.sin(time * .85) * Math.cos(t * 3.1 + time * .16);
  const turn = Math.sin(time * .65 + t * 2) - Math.sin(t*2);
  const neck = Math.round(sway * 17 + 42*dy);
  const end = Math.round(turn * 12 + 32*dx);
  return `M-1700 276
    C-957 635 -353 ${mix(531,575)-end} -110 ${mix(489,327)}
    C133 ${mix(447,79)+end} 289 ${mix(116,510)-neck} ${mix(543,563)+end} ${mix(238,237)+neck}
    C${mix(797,837)+end} ${mix(360,-36)+neck} ${mix(1177,1278)+end} ${mix(53,5)} ${mix(1240,1335)+end} ${mix(144,111)}
    C${mix(1330,1480)+end} ${mix(291,408)} ${mix(587,434)} ${mix(361,404)+neck*.5} ${mix(425,475)} ${mix(272,254)}
    S710 ${mix(-30,91)-neck} 968 ${mix(149,171)}
    S1318 ${mix(493,662)+end} 1540 ${mix(275,545)}
    S2350 ${mix(364,88)} 3210 424`;
}
