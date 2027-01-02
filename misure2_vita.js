// Chi si siede sulle panchine delle cose rifatte nel secondo giro. po e lega sono quelli di vita.luoghi(), b porta dal lotto al mondo
export function postiGrandi2(o, b, po, lega) {
  const su = (x, z, sed, via, nome) => lega(...[.55, 1.65].map(a => po('parco', b, x + a, z + .34, { sed, ry: 0, panca: 1, via: via(x + a), nome })));
  if (o.t === 'concertig') for (const x of [4.9, 16.9]) su(x, 19.6, .8, a => [[12, 23.5], [12, 21.2], [a, 21.2]], 'ad aspettare il concerto');
  else if (o.t === 'museog') su(4.9, 12.7, .88, a => [[15, 17.5], [15, 13.2], [a, 13.5]], 'a guardare le sculture del museo');
  else if (o.t === 'acquariog') { su(12.8, 16.4, .8, a => [[9, 17.6], [a, 17.5]], 'su una panchina all’acquario'); for (const x of [21.6, 24.6]) su(x, 15.2, .8, a => [[9, 17.75], [18.6, 17.75], [20.4, 16.4], [a, 16.3]], 'vicino ai delfini'); }
}
