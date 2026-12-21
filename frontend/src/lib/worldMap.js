// Lógica del mapa pastel. Está en un .js aparte para que el componente
// solo tenga HTML y estilos, y para que el editor no lo revise como TypeScript.

import { geoNaturalEarth1, geoPath, geoGraticule10, geoInterpolate, select, zoom, timer } from 'd3';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { getMe, getPenpals } from './api.js';
import { STATUS, lastLetterNote } from './status.js';

const WIDTH = 960;
const HEIGHT = 500;
const COUNTRY_COLORS = ['#f9dde6', '#dcefe3', '#e8def6', '#fde6d3', '#fdf1c9', '#dbeaf6'];
const ANTARCTICA = '010';

// Crea un elemento con texto (sin innerHTML, así nada del usuario se interpreta como HTML)
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function showPostcard(frame, postcard, event, person, status, note) {
  postcard.replaceChildren(
    el('div', status === 'home' ? '♥' : '✿', 'stamp'),
    el('h3', person.name),
    el('p', [person.city, person.country].filter(Boolean).join(', ')),
    el('p', STATUS[status].label, 'status'),
    ...(note ? [el('p', note)] : [])
  );
  const rect = frame.getBoundingClientRect();
  postcard.style.left = `${event.clientX - rect.left}px`;
  postcard.style.top = `${event.clientY - rect.top}px`;
  postcard.hidden = false;
}

function hasCoords(place) {
  return place && place.lat != null && place.lng != null;
}

// Dibuja el mapa dentro de los elementos que le pasa WorldMap.astro
export async function drawMap({ frame, svgElement, postcard, message }) {
  const svg = select(svgElement);

  let me, penpals;
  try {
    [me, penpals] = await Promise.all([getMe(), getPenpals()]);
  } catch (err) {
    message.textContent = '😢 No puedo conectar con la API. ¿Está arrancado el backend?';
    console.error(err);
    return;
  }
  message.textContent = '';

  const onMap = penpals.filter(hasCoords);
  const penpalCountries = new Set([me.country_code, ...onMap.map(p => p.country_code)]);

  const countries = feature(world, world.objects.countries).features
    .filter(f => f.id !== ANTARCTICA);

  const projection = geoNaturalEarth1().fitExtent([[10, 10], [WIDTH - 10, HEIGHT - 10]], { type: 'Sphere' });
  const path = geoPath(projection);

  // Textura de papel
  const filter = svg.append('defs').append('filter').attr('id', 'paper');
  filter.append('feTurbulence').attr('type', 'fractalNoise').attr('baseFrequency', 0.9).attr('numOctaves', 2);
  filter.append('feColorMatrix').attr('type', 'matrix')
    .attr('values', '0 0 0 0 0.42  0 0 0 0 0.29  0 0 0 0 0.37  0 0 0 0.06 0');
  filter.append('feComposite').attr('in2', 'SourceGraphic').attr('operator', 'in');

  const g = svg.append('g');

  // Mar, cuadrícula y países
  g.append('path').datum({ type: 'Sphere' }).attr('d', path).attr('fill', '#e3f0f7');
  g.append('path').datum(geoGraticule10()).attr('class', 'graticule').attr('d', path);
  g.append('g').selectAll('path')
    .data(countries)
    .join('path')
    .attr('class', d => 'country' + (penpalCountries.has(d.id) ? ' has-penpal' : ''))
    .attr('d', path)
    .attr('fill', (d, i) => penpalCountries.has(d.id) ? '#f6c6d6' : COUNTRY_COLORS[i % COUNTRY_COLORS.length]);
  g.append('path').datum({ type: 'Sphere' }).attr('d', path)
    .attr('fill', '#fff').attr('filter', 'url(#paper)').attr('pointer-events', 'none');

  // Rutas par avion (solo con quien ya os habéis escrito)
  const home = hasCoords(me) ? [me.lng, me.lat] : null;
  const routes = home
    ? onMap
        .filter(p => p.status !== 'no_letters')
        .map(p => ({
          penpal: p,
          line: { type: 'LineString', coordinates: [home, [p.lng, p.lat]] },
          interp: geoInterpolate(home, [p.lng, p.lat])
        }))
    : [];

  const routeLayer = g.append('g');
  routeLayer.selectAll('.route-blue').data(routes).join('path').attr('class', 'route-blue').attr('d', r => path(r.line));
  routeLayer.selectAll('.route-red').data(routes).join('path').attr('class', 'route-red').attr('d', r => path(r.line));

  // Sobres viajando (cartas en camino)
  const travelers = g.append('g').selectAll('text')
    .data(routes.filter(r => r.penpal.status === 'in_transit'))
    .join('text')
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'central')
    .attr('font-size', 14)
    .attr('pointer-events', 'none')
    .text('✉️');

  // Marcadores
  const pinsData = [
    ...onMap.map(p => ({ person: p, status: p.status, note: lastLetterNote(p) })),
    ...(home ? [{ person: me, status: 'home', note: '' }] : [])
  ];

  let scale = 1;
  const pins = g.append('g').selectAll('g')
    .data(pinsData)
    .join('g')
    .attr('class', 'pin')
    .on('click', (event, d) => {
      event.stopPropagation();
      showPostcard(frame, postcard, event, d.person, d.status, d.note);
    });

  pins.append('circle').attr('r', 10).attr('fill', d => STATUS[d.status].color);
  pins.append('text')
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'central')
    .attr('font-size', 10)
    .attr('fill', '#6b4a5e')
    .text(d => d.status === 'home' ? '♥' : '✉');

  // Los marcadores mantienen su tamaño aunque hagas zoom
  function placePins() {
    pins.attr('transform', d => {
      const [x, y] = projection([d.person.lng, d.person.lat]);
      return `translate(${x},${y}) scale(${1 / scale})`;
    });
  }
  placePins();

  svg.on('click', () => { postcard.hidden = true; });

  svg.call(zoom()
    .scaleExtent([1, 6])
    .translateExtent([[0, 0], [WIDTH, HEIGHT]])
    .on('zoom', (event) => {
      scale = event.transform.k;
      g.attr('transform', event.transform);
      placePins();
      travelers.attr('font-size', 14 / scale);
      postcard.hidden = true;
    }));

  timer(elapsed => {
    travelers.each(function (r, i) {
      const t = ((elapsed / 7000) + i * 0.4) % 1;
      const [x, y] = projection(r.interp(t));
      select(this).attr('x', x).attr('y', y);
    });
  });

  const withoutPlace = penpals.length - onMap.length;
  if (withoutPlace > 0) {
    message.textContent = `${withoutPlace} penpal(s) sin ubicación no aparecen en el mapa`;
  }
}