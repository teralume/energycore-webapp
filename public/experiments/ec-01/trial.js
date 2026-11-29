'use strict';
// Static fixture from the report's energy-power-smoke.json, snapshot 0 (September 6).
const devices = [
  {
    "id": 3,
    "name": "Climatización",
    "watts": 900
  },
  {
    "id": 2,
    "name": "Estación de trabajo",
    "watts": 350
  },
  {
    "id": 1,
    "name": "Iluminación LED",
    "watts": 120
  }
];
const deadlineMs = 600000;
const byId = id => document.getElementById(id);
const rowHost = byId('rows');
const target = devices.reduce((top, d) => d.watts > top.watts ? d : top);
let trace = null;
let started = 0;
let timer;
let selected = null;
let wrong = 0;
let phase = 'intro';

function log(event, details = {}) {
  trace.events.push({event, event_id: crypto.randomUUID(), utc: new Date().toISOString(), ...details});
}
function finish(reason) {
  if (phase !== 'task') return;
  const elapsed = Math.max(0, Math.round(performance.now() - started));
  if (elapsed >= deadlineMs) reason = 'timeout';
  phase = 'end';
  clearTimeout(timer);
  const success = reason === 'success';
  log('task_finished', {termination_reason: reason, completion_observed: success,
    task_success: Number(success), elapsed_ms: elapsed, time_to_correct_action_ms: success ? elapsed : null,
    analysis_time_ms: success ? elapsed : deadlineMs, wrong_action_count: wrong});
  byId('task').hidden = true;
  byId('end').hidden = false;
  byId('result').textContent = {success: 'Pausa confirmada en el simulador.', timeout: 'Terminó el plazo.',
    help: 'Se registró la solicitud de ayuda.', abandoned: 'Tarea abandonada.'}[reason];
  byId('download').hidden = false;
}
function active() {
  if (phase !== 'task') return false;
  if (performance.now() - started >= deadlineMs) { finish('timeout'); return false; }
  return true;
}
function clearTrial() {
  clearTimeout(timer);
  trace = null;
  phase = 'end';
  byId('intro').hidden = byId('task').hidden = byId('withdraw').hidden = byId('download').hidden = true;
  byId('end').hidden = false;
  byId('result').textContent = 'Sesión cerrada. No se conserva la traza.';
}
byId('decline').onclick = byId('withdraw').onclick = clearTrial;
byId('start').onclick = () => {
  if (phase !== 'intro') return;
  const variant = byId('condition').value;
  trace = {kind:'technical_rehearsal', protocol:'EC-01-v1', confirmation:'local_simulator',
    dataset:'energy-power-smoke/snapshot-0', variant, session_id:crypto.randomUUID(), events:[]};
  log('experiment_consent_recorded',{accepted:true});
  log('experiment_variant_assigned',{variant});
  byId('intro').hidden = true;
  byId('task').hidden = byId('withdraw').hidden = false;
  if (variant === 'treatment') {
    byId('advice').hidden = false;
    byId('advice').textContent = target.name + ' aporta ' + target.watts + ' W de ' +
      devices.reduce((w,d) => w + d.watts,0) + ' W. Recomendación: pausa solo este equipo.';
  }
  for (const d of devices) {
    const row = rowHost.insertRow();
    row.insertCell().textContent = d.name; row.insertCell().textContent = d.watts + ' W';
    const button = document.createElement('button'); button.textContent = 'Elegir';
    button.setAttribute('aria-label', 'Elegir ' + d.name);
    button.onclick = () => {
      if (!active()) return;
      selected = d; if (d.id !== target.id) wrong++;
      log('energy_issue_identified',{device_id:d.id,correct:d.id === target.id});
      byId('message').textContent = 'Equipo seleccionado: ' + d.name;
      byId('confirm').hidden = false;
    };
    row.insertCell().append(button);
  }
  started = performance.now(); phase = 'task';
  log('task_presented',{task_id:'pause_one_device',deadline_ms:deadlineMs});
  timer = setTimeout(() => finish('timeout'), deadlineMs);
};
byId('confirm').onclick = () => {
  if (!active() || !selected) return;
  if (selected.id !== target.id) {
    byId('message').textContent = 'El equipo elegido no es el de mayor potencia. Revisa las lecturas.';
    selected = null; byId('confirm').hidden = true; return;
  }
  const op = {operation_id:crypto.randomUUID(), device_id:selected.id, scope_size:1};
  log('device_action_started',op); log('device_action_completed',op); finish('success');
};
byId('help').onclick = () => {if (active()) {log('task_help_requested');finish('help');}};
byId('stop').onclick = () => {if (active()) finish('abandoned');};
byId('download').onclick = () => {
  if (!trace || phase !== 'end') return;
  const url = URL.createObjectURL(new Blob([JSON.stringify(trace,null,2)],{type:'application/json'}));
  const a = document.createElement('a'); a.href=url; a.download='ec01-'+trace.session_id+'.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
};
