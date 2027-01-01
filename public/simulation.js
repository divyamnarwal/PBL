import Chart from 'chart.js/auto';

const el = id => document.getElementById(id);
const write = (id, text) => { el(id).textContent = text; };

function line(id, mini = false) {
  return new Chart(el(id), {
    type: 'line',
    data: { labels: [], datasets: [{
      data: [], label: id === 'dashboard-forecast' ? 'kg CO₂e' : 'ppm',
      borderColor: '#059669', backgroundColor: '#10b98122', fill: true,
      tension: .35, pointRadius: mini ? 0 : 2, borderWidth: 2.5
    }] },
    options: {
      maintainAspectRatio: false, responsive: true,
      plugins: { legend: { display: false } },
      interaction: { intersect: false, mode: 'index' },
      scales: {
        x: { display: !mini, ticks: { maxTicksLimit: 6, maxRotation: 0 }, grid: { display: false } },
        y: { display: !mini, grace: '10%' }
      }
    }
  });
}

function draw(chart, labels, data) {
  chart.data.labels = labels;
  chart.data.datasets[0].data = data;
  chart.update();
}

export function startSimulation() {
  const mini = line('mini-forecast', true);
  const trend = line('co2-chart');
  let step = 49;
  let paused = false;
  function tick() {
    const values = Array.from({length: 50}, (_, i) => {
      const x = step - 49 + i;
      return Math.round(780 + 198 * Math.sin(x / 6) + 62 * Math.sin(x / 2));
    });
    const labels = values.map((_, i) => (i - 49) * 4 + 's');
    const current = values.at(-1);
    draw(mini, labels.slice(-24), values.slice(-24));
    draw(trend, labels, values);
    write('quick-co2-value', current + ' ppm');
    write('co2-value', current);
    write('co2-quality', current < 600 ? 'Excellent' : current < 1000 ? 'Good' : 'Moderate');
    write('last-update', new Date().toLocaleTimeString());
    write('min-value', Math.min(...values));
    write('max-value', Math.max(...values));
    write('avg-value', Math.round(values.reduce((a,b) => a+b, 0) / values.length));
    step++;
  }
  function status() {
    for (const id of ['status-text','sensor-status','quick-co2-status']) {
      write(id, paused ? 'Paused' : 'Simulated');
    }
    el('pause').textContent = paused ? 'Resume simulation' : 'Pause simulation';
  }
  el('pause').onclick = () => { paused = !paused; status(); };
  status();
  tick();
  setInterval(() => { if (!paused && !document.hidden) tick(); }, 4000);
}

let forecast;
export function project(totals, total) {
  forecast ??= line('dashboard-forecast');
  const tips = {
    car: ['Driving', 'Combine errands or replace one weekly drive with transit.'],
    flight: ['Flights', 'Compare a flight with a train journey in the travel planner.'],
    electricity: ['Electricity', 'Check cooling schedules and switch off unused equipment.'],
    shopping: ['Shopping', 'Repair or borrow an item before buying a replacement.'],
    diet: ['Food', 'Plan meals around what you already have to reduce waste.']
  };
  const top = Object.keys(totals).sort((a,b) => totals[b] - totals[a])[0];
  write('annual', total.toFixed(2) + ' t/yr');
  write('priority', tips[top][0] + ' accounts for ' + Math.round(totals[top] / total * 100) + '% of your estimate');
  write('advice', tips[top][1]);
  const now = new Date();
  const months = Array.from({length:6}, (_,i) =>
    new Date(now.getFullYear(), now.getMonth()+1+i, 1).toLocaleString('en', {month:'short'}));
  el('goal').oninput = () => {
    const goal = Number(el('goal').value);
    const baseline = total * 1000 / 12;
    const data = months.map((_,i) => baseline * (1 - goal / 100 * i / 5));
    draw(forecast, months, data.map(value => +value.toFixed(2)));
    write('goal-value', goal + '%');
    const savings = data.reduce((sum,v) => sum + baseline - v, 0);
    write('monthly', Math.round(baseline) + ' kg');
    write('target', goal + '%');
    write('saved', Math.round(savings) + ' kg');
    write('saving', 'Reaching a ' + goal + '% reduction gradually by month six would save about ' +
      Math.round(savings) + ' kg CO₂e over six months compared with a constant footprint.');
  };
  el('goal').oninput();
}
