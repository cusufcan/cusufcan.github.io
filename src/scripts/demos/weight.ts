type Reading = { day: number; kg: number };

// The Today capture supplies the last reading and rounded trend. Earlier
// readings are sample points reconstructed from its seven-day chart.
export const sampleWeights: Reading[] = [
  { day: 16, kg: 78 }, { day: 17, kg: 78.4 }, { day: 18, kg: 78 },
  { day: 20, kg: 78 }, { day: 21, kg: 77.6 }, { day: 22, kg: 77.3 },
];
const demoDay = 23;

export function weightChart(readings: Reading[]) {
  let previous = readings[0];
  let trend = previous.kg;
  const daily = readings.map(reading => {
    // WeightTrend.kt / ADR-0038: each calendar day gives the new reading more weight.
    const days = Math.max(1, reading.day - previous.day);
    trend += (reading.kg - trend) * (1 - .75 ** days);
    previous = reading;
    return { ...reading, trend };
  });
  const min = Math.min(...daily.map(({ kg }) => kg)) - .2;
  const max = Math.max(...daily.map(({ kg }) => kg)) + .2;
  const x = (day: number) => 8 + (day - readings[0].day) / (demoDay - readings[0].day) * 244;
  const y = (kg: number) => 5 + (max - kg) / (max - min) * 61;
  return {
    trend, latest: previous,
    points: daily.map(({ day, kg }) => ({ x: x(day), y: y(kg) })),
    line: daily.map(({ day, trend }) => `${x(day)},${y(trend)}`).join(' '),
  };
}

export function setupWeight(root: HTMLElement) {
  const form = root.querySelector('form')!;
  const input = form.querySelector('input')!;
  const number = new Intl.NumberFormat(root.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const trend = root.querySelector('[data-trend]')!;
  const latest = root.querySelector('[data-latest]')!;
  const label = root.querySelector('[data-latest-label]')!;
  const chart = root.querySelector('svg')!;
  const line = chart.querySelector('polyline')!;
  const dots = [...chart.querySelectorAll('circle')];

  function draw(kg?: number) {
    const state = weightChart(kg === undefined ? sampleWeights : [...sampleWeights, { day: demoDay, kg }]);
    trend.textContent = number.format(state.trend);
    latest.textContent = `${number.format(state.latest.kg)} kg`;
    label.textContent = kg === undefined ? root.dataset.latest! : root.dataset.todayWeight!;
    line.setAttribute('points', state.line);
    dots.forEach((dot, index) => {
      const point = state.points[index];
      dot.setAttribute('visibility', point ? 'visible' : 'hidden');
      if (!point) return;
      dot.setAttribute('cx', String(point.x));
      dot.setAttribute('cy', String(point.y));
    });
  }

  input.addEventListener('input', () => input.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value.trim();
    const kg = Number(value.replace(',', '.'));
    const valid = /^\d{1,3}(?:[.,]\d)?$/.test(value) && kg >= 1 && kg <= 500;
    if (valid) draw(kg);
    else {
      input.setCustomValidity(root.dataset.error!);
      input.reportValidity();
    }
  });
  root.querySelector('[data-reset]')!.addEventListener('click', () => {
    form.reset();
    input.setCustomValidity('');
    draw();
  });
}
