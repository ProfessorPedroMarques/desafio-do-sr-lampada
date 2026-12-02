// Converte a fonte Fredoka (instalada com o jogo, sem internet) para o
// formato que o Three.js usa nas letras 3D. Mesma lógica do TTFLoader do
// Three.js, sem depender de bibliotecas carregadas da internet.
import opentype from 'opentype.js';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import urlFredoka from '@fontsource/fredoka/files/fredoka-latin-600-normal.woff?url';

function converter(fonte) {
  const escala = 100000 / ((fonte.unitsPerEm || 2048) * 72);
  const r = Math.round;
  const glyphs = {};
  const mapa = fonte.encoding.cmap.glyphIndexMap;
  Object.keys(mapa).forEach((unicode) => {
    const g = fonte.glyphs.get(mapa[unicode]);
    if (!g) return;
    const token = { ha: r(g.advanceWidth * escala), x_min: r((g.xMin || 0) * escala), x_max: r((g.xMax || 0) * escala), o: '' };
    g.path.commands.forEach((c) => {
      token.o += (c.type.toLowerCase() === 'c' ? 'b' : c.type.toLowerCase()) + ' ';
      if (c.x !== undefined) token.o += r(c.x * escala) + ' ' + r(c.y * escala) + ' ';
      if (c.x1 !== undefined) token.o += r(c.x1 * escala) + ' ' + r(c.y1 * escala) + ' ';
      if (c.x2 !== undefined) token.o += r(c.x2 * escala) + ' ' + r(c.y2 * escala) + ' ';
    });
    glyphs[String.fromCodePoint(Number(unicode))] = token;
  });
  return {
    glyphs,
    familyName: 'Fredoka',
    ascender: r(fonte.ascender * escala),
    descender: r(fonte.descender * escala),
    underlinePosition: fonte.tables.post.underlinePosition,
    underlineThickness: fonte.tables.post.underlineThickness,
    boundingBox: {
      xMin: fonte.tables.head.xMin, xMax: fonte.tables.head.xMax,
      yMin: fonte.tables.head.yMin, yMax: fonte.tables.head.yMax,
    },
    resolution: 1000,
    original_font_information: {},
  };
}

let promessa = null;
export function carregarFonte3D() {
  promessa ??= fetch(urlFredoka)
    .then((r) => r.arrayBuffer())
    .then((buf) => new Font(converter(opentype.parse(buf))))
    .catch((e) => {
      promessa = null;
      throw e;
    });
  return promessa;
}
