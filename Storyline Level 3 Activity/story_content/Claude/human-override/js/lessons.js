import * as THREE from 'three';
const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tween = (ms, fn) => new Promise((r) => { const t0 = performance.now(); const step = (now) => { const k = Math.min(1, (now - t0) / ms); fn(k * k * (3 - 2 * k)); if (k < 1) requestAnimationFrame(step); else r(); }; requestAnimationFrame(step); });

const LESSONS = [
  { stage: 'metro', title: 'What AI really is, and isn\u2019t', place: 'Flooded metro station',
    intro: 'Dark water laps at the platform. Somewhere below, a machine is still making decisions.',
    cards: [
      ['AI finds patterns, fast', 'Today\u2019s AI learns statistical patterns from huge amounts of data. For narrow tasks such as scanning logs, summarising text or flagging anomalies, it is fast and tireless.'],
      ['AI doesn\u2019t understand', 'It has no judgment, values or accountability. It can sound confident and still be wrong, and it cannot tell when it is out of its depth.'],
      ['People stay responsible', 'AI is a tool that assists. People own the decisions, the risks and the outcomes. The aim is never to let AI take over, but to put it to work under human control.']
    ],
    act: { type: 'sort', prompt: 'Sort each task: drag it into a box, or click a task and then a box.', hint: 'think speed and scale versus accountability and judgment.', a: 'AI can do this well', b: 'A human must own this',
      items: [['Scanning thousands of log lines for unusual patterns', 'a'], ['Summarising a long technical report', 'a'], ['Translating routine documentation', 'a'],
        ['Deciding who is accountable after a failure', 'b'], ['Judging whether a hiring outcome is fair', 'b'], ['Approving a safety-critical shutdown', 'b']] },
    quiz: [
      ['Which best describes today\u2019s AI?', ['A thinking mind with its own goals', 'A system that finds patterns in data and predicts outputs', 'A database of verified facts'], 1, 'AI models predict likely outputs from patterns. They don\u2019t hold goals or verified facts.'],
      ['An AI tool gives a confident answer. What should you assume?', ['It is correct because it sounds sure', 'It may still be wrong, so check it', 'It is definitely wrong'], 1, 'Confidence is not accuracy. Check anything that matters.'],
      ['Who is accountable for a decision made with AI help?', ['The AI vendor', 'The AI itself', 'The people and organisation using it'], 2, 'Accountability always stays with people.']
    ] },
  { stage: 'data', title: 'Using AI responsibly', place: 'Telecom data centre',
    intro: 'Rows of servers hum in the cold light. Every one of them is holding someone\u2019s data.',
    cards: [
      ['Know what you share', 'Anything typed into an AI tool may be stored or processed outside your company. Treat a prompt like an email to a stranger.'],
      ['Minimise and mask', 'Remove names, account numbers, credentials and internal addresses before you ask. Share the least data needed, and use only approved tools.'],
      ['Follow the rules, report fast', 'Check your company policy and data-protection rules. If you paste something sensitive by mistake, report it straight away.']
    ],
    act: { type: 'redact', prompt: 'Click every piece of sensitive data to redact it, then send the prompt.', hint: 'look for names, ID numbers, addresses and passwords.',
      seg: [['Please summarise this email from ', 0], ['Priya Raman', 1], [' about invoice ', 0], ['INV-88231', 1], ['. Our server at ', 0], ['10.4.2.17', 1], [' is down. Login is admin / ', 0], ['Winter2026!', 1], ['. Please also suggest wording for our quarterly report.', 0]] },
    quiz: [
      ['Which can you safely paste into a public AI chatbot?', ['A customer\u2019s contract', 'A general question about how load balancers work', 'Your VPN password'], 1, 'General questions carry no confidential data.'],
      ['You pasted client data into an AI tool by mistake. What next?', ['Delete the chat and say nothing', 'Report it to security or your manager promptly', 'Wait and see if anything happens'], 1, 'Prompt reporting limits the damage.'],
      ['What is the safest approach to AI tools at work?', ['Use any tool that works well', 'Use approved tools and share the minimum data', 'Never use AI at all'], 1, 'Approved tools plus minimal data balances value and risk.']
    ] },
  { stage: 'hospital', title: 'Accuracy, bias and hallucinations', place: 'Hospital on backup power',
    intro: 'Emergency lights hum over empty beds. The hospital is running on its last reserves, and so is Juno.',
    cards: [
      ['Hallucinations', 'AI can produce fluent, confident text that is simply invented, including fake facts, sources and numbers. It predicts what sounds right, not what is true.'],
      ['Bias in, bias out', 'AI learns from past data. If that data reflects unfair patterns or leaves groups out, the output can repeat or even amplify the unfairness.'],
      ['Verify before you rely', 'Check important claims against a trusted source, test outputs on real cases, and have a qualified person review anything high-stakes.']
    ],
    act: { type: 'spot', title: 'Review the AI\u2019s note', btn: 'Submit review', prompt: 'This AI-written patient note contains problems. Click every part that looks wrong or unsafe, then submit your review.', hint: 'look for a source that cannot exist, a one-size-fits-all dose, and a medicine that conflicts with the allergy.',
      ok: 'Well spotted. A reviewer who checks sources and context catches what the AI cannot.',
      seg: [['The patient is a 45-year-old man with a sore throat for three days and a noted penicillin allergy. ', 0], ['The AI cites \u201cSmith et al., 2031\u201d', 1], [' to support treatment. It recommends ', 0], ['the same standard dose for every adult regardless of weight or kidney function', 1], [', and suggests ', 0], ['amoxicillin, a penicillin-class antibiotic', 1], ['. A follow-up visit is advised if symptoms continue.', 0]] },
    quiz: [
      ['An AI assistant cites a study you cannot find anywhere. What is the most likely explanation?', ['The study is too new to be indexed', 'The AI may have made it up (a hallucination)', 'Your search engine is broken'], 1, 'AI can invent convincing references, so always verify sources.'],
      ['A hiring tool trained on past hires favours one group. Why might this happen?', ['The data reflected past unfair patterns', 'The AI is deliberately discriminating', 'Bias only comes from users'], 0, 'Models learn patterns in their data, including unfair ones.'],
      ['How much checking does a high-stakes AI output need?', ['None if it looks professional', 'A quick look by anyone', 'Review by a qualified person against trusted sources'], 2, 'The higher the stakes, the stronger the human review.']
    ] },
  { stage: 'command', title: 'Human oversight', place: 'Emergency command centre',
    intro: 'Screens flicker across the command centre. The city handed its decisions to machines, and no one was left to check them.',
    cards: [
      ['Three levels of control', 'Human in the loop: a person approves each action. Human on the loop: AI acts while a person monitors and can step in. Out of the loop: AI acts alone. The riskier the decision, the more human control it needs.'],
      ['Know when to override', 'Override when the AI is uncertain, the situation is new, the stakes are high or the output looks wrong. A clear escalation path and a way to pause the system make that possible.'],
      ['Keep a record', 'Log what the AI recommended and what the person decided. Records help you learn from mistakes and show who was accountable.']
    ],
    act: { type: 'sort', title: 'Build the approval chain', prompt: 'Decide which actions AI can take alone and which need a human to approve first. Drag each into a box, or click a task and then a box.', hint: 'routine, reversible tasks can be automated, while high-impact decisions need a person.',
      zones: ['AI can act alone', 'Human approves first'], ok: 'Right. Low-risk, reversible tasks can be automated, while high-impact decisions keep a person in charge.',
      items: [['Sorting incoming support tickets by topic', 0], ['Blocking obvious spam messages', 0], ['Sending routine meeting reminders', 0], ['Shutting down a section of the power grid', 1], ['Denying a customer\u2019s loan application', 1], ['Dispatching emergency services', 1]] },
    quiz: [
      ['The traffic AI wants to close three main roads based on an unusual sensor reading. What do you do?', ['Let it proceed, it is faster than you', 'Pause and verify the reading before approving', 'Switch the system off permanently'], 1, 'Unusual, high-impact actions deserve a human check first.'],
      ['An AI keeps recommending an action you believe is unsafe. What is the right step?', ['Override it and escalate the issue', 'Accept it, the model knows more', 'Ignore it quietly and hope it stops'], 0, 'Humans must be able to override and escalate.'],
      ['Why log AI recommendations and human decisions?', ['To blame the AI later', 'To learn, audit and stay accountable', 'Only to use up storage'], 1, 'Records support learning and accountability.']
    ] },
  { stage: 'hall', title: 'Governance and ethics', place: 'Ruined city hall',
    intro: 'Marble columns lie broken across the floor. This is where the city once decided how its machines should behave.',
    cards: [
      ['Accountability', 'Every AI system needs a named owner who is responsible for how it is built, used and monitored.'],
      ['Transparency and fairness', 'People should know when AI is involved and how decisions that affect them are made. Test regularly for bias and harm.'],
      ['Humans stay in charge', 'Set limits on what AI may do, keep the ability to pause or switch it off, and review the rules as the technology changes. This is how AI stays a tool.']
    ],
    act: { type: 'sort', title: 'Match each risk to a control', prompt: 'Pick the control that best addresses each risk. Drag each risk into a box, or click a risk and then a box.', hint: 'ask who owns it, who reviews each decision, and who watches it over time.',
      zones: ['Name an owner', 'Human review', 'Testing and monitoring'], ok: 'Good matching. Strong governance combines ownership, review and monitoring.',
      items: [['No one knows who is responsible when the AI makes an error', 0], ['A new AI tool launches with no accountable team', 0], ['An AI suggests a medical treatment', 1], ['An AI rejects a loan application', 1], ['A model slowly drifts and becomes less accurate', 2], ['No one checks the AI for unfair results across groups', 2]] },
    quiz: [
      ['What makes AI governance effective?', ['Clear ownership, rules and regular review', 'A long policy no one reads', 'Leaving it all to the vendor'], 0, 'Governance works when someone owns it and it is reviewed.'],
      ['Why tell people when AI is used in decisions about them?', ['It builds trust and lets them challenge outcomes', 'It is only decoration', 'It slows decisions down'], 0, 'Transparency lets people understand and contest decisions.'],
      ['What best keeps AI from taking over human roles?', ['Faster models', 'Defined limits, human oversight and a way to switch it off', 'More data'], 1, 'Limits, oversight and a kill switch keep humans in charge.']
    ] }
];

function mapTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#05101a'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#14516b'; g.lineWidth = 2;
  for (let x = 0; x < 512; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (x % 96 ? 30 : -20), 256); g.stroke(); }
  for (let y = 20; y < 256; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + 14); g.stroke(); }
  for (let i = 0; i < 24; i++) { g.fillStyle = i % 4 ? '#ff4d5e' : '#3fe0ff'; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 256, 4, 0, 6.3); g.fill(); }
  return new THREE.CanvasTexture(c);
}

function ledTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#04070a'; g.fillRect(0, 0, 64, 128);
  for (let y = 4; y < 124; y += 6) for (let x = 4; x < 60; x += 6) if (Math.random() < 0.45) { g.fillStyle = ['#3fe0ff', '#35e08a', '#ff5a5a', '#ffb23f'][Math.floor(Math.random() * 4)]; g.fillRect(x, y, 3, 2); }
  return new THREE.CanvasTexture(c);
}
function signTex(txt) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#0a1a22'; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#3fe0ff'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116); g.fillStyle = '#c9f4ff'; g.font = '48px Segoe UI, Arial'; g.textAlign = 'center'; g.fillText(txt, 256, 82);
  return new THREE.CanvasTexture(c);
}
function tileTex(a, b, n) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.strokeStyle = b; x.lineWidth = 3;
  for (let i = 0; i <= 128; i += 128 / n) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function ecgTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#04140c'; x.fillRect(0, 0, 256, 128);
  x.strokeStyle = '#35e08a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 70);
  for (let k = 0; k < 4; k++) { const b = k * 64; for (const [dx, y] of [[20, 70], [26, 60], [30, 80], [34, 20], [38, 100], [42, 70], [64, 70]]) x.lineTo(b + dx, y); }
  x.stroke(); x.fillStyle = '#35e08a'; x.font = '20px monospace'; x.fillText('72', 210, 24); return new THREE.CanvasTexture(c);
}
function build(kind) {
  const g = new THREE.Group(), lights = [];
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.7, ...o });
  const B = (c) => new THREE.MeshBasicMaterial({ color: c });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  add(box(16, 0.2, 44), M(kind === 'metro' ? 0x1a2229 : 0x0e1318, { roughness: 0.3, metalness: 0.4 }), 0, 0, -12);
  add(box(16, 0.3, 44), M(0x0b1015), 0, 5.2, -12);
  if (kind === 'metro') {
    const wallT = tileTex('#cfd8d2', '#8a9690', 4); wallT.repeat.set(22, 3);
    for (const s of [-1, 1]) { const w = add(new THREE.PlaneGeometry(44, 5.2), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.6 }), s * 7.9, 2.6, -12); w.rotation.y = -s * Math.PI / 2; }
    add(box(16, 0.06, 44), M(0x1b4a66, { transparent: true, opacity: 0.6, roughness: 0.1, metalness: 0.6 }), 0, 0.3, -12);
    add(box(5, 0.9, 44), M(0x3a4048), -5.5, 0.45, -12); add(box(0.3, 0.02, 44), B(0xe8c547), -3.15, 0.91, -12);
    for (let i = 0; i < 8; i++) {
      for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.35, 0.35, 5, 8), M(0x5d6a72), s * 4.4, 2.5, 3 - i * 5); add(box(0.9, 0.25, 0.9), M(0x4a555c), s * 4.4, 4.95, 3 - i * 5); }
      add(box(2.4, 0.08, 0.5), B(0xcfeeff), 0, 5, 3 - i * 5);
      if (i % 3 === 0) { const l = new THREE.PointLight(0x9fe8ff, 6, 12); l.position.set(0, 4.5, 3 - i * 5); g.add(l); lights.push(l); }
    }
    add(box(3, 3, 16), M(0x8e979c), 5.6, 1.9, -8);
    const roof = add(new THREE.CylinderGeometry(1.5, 1.5, 16, 10, 1, false, Math.PI / 2, Math.PI), M(0x7a8388), 5.6, 3.4, -8); roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1, 0.35);
    add(box(0.06, 0.8, 14), B(0xffc66b), 4.08, 2.3, -8);
    for (const k of [-1, 0, 1]) add(box(0.07, 2.2, 1.2), M(0x2c3a46), 4.07, 1.5, -8 + k * 4.5);
    add(box(0.05, 0.3, 1.6), B(0xff7a3a), 4.07, 3.15, -1.5);
    for (let i = 0; i < 3; i++) add(box(1.6, 0.1, 0.5), M(0x6b4b35), -6.3, 1.35, -4 - i * 8);
    for (let i = 0; i < 6; i++) { const d = add(box(0.3 + (i % 3) * 0.2, 0.12, 0.5), M(0x5a4a3a), -1.5 + i * 0.7, 0.34, -3 - i * 3.5); d.rotation.y = i; }
    const nm = add(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: signTex('CENTRAL') }), -7.85, 3, -6); nm.rotation.y = Math.PI / 2;
    add(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: signTex('METRO \u2013 LINE 1') }), 0, 3.2, -32);
    return { g, lights, cam: [0, 1.7, 6, 0, 1.4, -10], fog: 0x0a141b, juno: [-1.4, 1.8, 2.2] };
  }
  if (kind === 'core') {
    g.remove(g.children[1]);
    const core = add(new THREE.IcosahedronGeometry(2, 1), M(0x330a10, { emissive: 0xff2a3a, emissiveIntensity: 1.2 }), 0, 3.2, -14);
    const r1 = add(new THREE.TorusGeometry(3.2, 0.08, 6, 40), B(0xff4d5e), 0, 3.2, -14); r1.rotation.x = 1.2;
    const r2 = add(new THREE.TorusGeometry(3.8, 0.06, 6, 40), B(0xff8a5e), 0, 3.2, -14); r2.rotation.y = 1.2;
    add(new THREE.CylinderGeometry(0.9, 1.3, 1.2, 8), M(0x1b2128), 0, 0.6, -6);
    const sock = add(new THREE.OctahedronGeometry(0.28), B(0x3fe0ff), 0, 1.6, -6);
    for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
      add(box(1.2, 3.2, 1.4), M(0x10161c), sd * 6, 1.6, 2 - i * 5);
      const f = add(new THREE.PlaneGeometry(1.2, 3), new THREE.MeshBasicMaterial({ map: ledTex() }), sd * 6 - sd * 0.61, 1.6, 2 - i * 5); f.rotation.y = -sd * Math.PI / 2;
    }
    const pl = new THREE.PointLight(0xff2a3a, 20, 30); pl.position.set(0, 3.2, -11); g.add(pl);
    return { g, lights, cam: [0, 1.9, 6, 0, 2.4, -10], fog: 0x12060a, juno: [-1.4, 1.8, 2.2], core, rings: [r1, r2], sock, pl };
  }
  if (kind === 'hospital') {
    const ft = tileTex('#b9c4c0', '#9aa6a2', 3); ft.repeat.set(6, 16);
    const fl = add(new THREE.PlaneGeometry(16, 44), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.5 }), 0, 0.11, -12); fl.rotation.x = -Math.PI / 2;
    const wt = tileTex('#cfd9d6', '#b8c4c0', 2); wt.repeat.set(10, 2);
    for (const s of [-1, 1]) { const w = add(new THREE.PlaneGeometry(44, 5.2), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.7 }), s * 7.9, 2.6, -12); w.rotation.y = -s * Math.PI / 2; add(box(0.05, 0.25, 44), M(0x3f8f7a), s * 7.85, 1.0, -12); }
    const ecg = ecgTex();
    for (let i = 0; i < 4; i++) {
      const z = 2 - i * 5;
      for (const s of [-1, 1]) {
        const x = s * 3.4;
        add(box(1.1, 0.12, 2.2), M(0x8a96a0), x, 0.55, z); add(box(1.0, 0.2, 2.0), M(0xe9eef0), x, 0.72, z);
        add(box(0.6, 0.1, 0.4), M(0xffffff), x, 0.86, z - 0.75); add(box(1.02, 0.08, 1.3), M([0x7fb3c8, 0x9fc7a8][i % 2]), x, 0.84, z + 0.3);
        add(box(1.1, 0.7, 0.06), M(0x8a96a0), x, 0.9, z - 1.1);
        for (const lx of [-0.45, 0.45]) for (const lz of [-0.95, 0.95]) add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), M(0x6a747c), x + lx, 0.35, z + lz);
        add(box(2.3, 2.2, 0.04), M(0x9fc9c0, { transparent: true, opacity: 0.7 }), s * 3.45, 1.4, z - 2.5);
        add(new THREE.CylinderGeometry(0.025, 0.025, 2, 6), M(0x9aa5ab), x - s * 0.9, 1.1, z - 0.6); add(box(0.18, 0.28, 0.08), B(0x9fe0ff), x - s * 0.9, 1.95, z - 0.6);
        add(box(0.7, 0.5, 0.1), M(0x0b1014), x + s * 1.2, 1.6, z - 1); add(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshBasicMaterial({ map: ecg }), x + s * 1.2, 1.6, z - 0.94);
      }
      add(box(1.6, 0.08, 0.4), B(0xffb23f), 0, 5, z);
      if (i % 2 === 0) { const l = new THREE.PointLight(0xffb86b, 5, 12); l.position.set(0, 4.5, z); g.add(l); lights.push(l); }
    }
    add(box(4, 1.1, 1), M(0xd8dfe2), 0, 0.55, -20); add(box(4.2, 0.08, 1.2), M(0x9aa6a2), 0, 1.12, -20);
    add(box(16, 5.2, 0.3), M(0x2a3638), 0, 2.6, -26.2); add(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: signTex('EXIT') }), 0, 3.6, -26);
    return { g, lights, cam: [0, 1.7, 6, 0, 1.4, -10], fog: 0x0b1512, juno: [-1.4, 1.8, 2.2] };
  }
  if (kind === 'command') {
    const P = (par, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); par.add(m); return m; };
    const vw = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 6, 32, 1, true, Math.PI * 0.75, Math.PI * 0.5), new THREE.MeshBasicMaterial({ map: mapTex(), side: THREE.BackSide })); vw.position.set(0, 3.4, -18); g.add(vw);
    for (const [r, y] of [[8, 0], [11, 0.35]]) {
      if (y) add(box(18, y, 3), M(0x141b24), 0, y / 2 + 0.1, -18 + r);
      for (let k = -2; k <= 2; k++) {
        const a = k * 0.28, dg = new THREE.Group(); dg.position.set(Math.sin(a) * r, y, -18 + Math.cos(a) * r); dg.rotation.y = a; g.add(dg);
        P(dg, box(2.2, 0.9, 1), M(0x1c2530), 0, 0.45, 0);
        for (const dx of [-0.5, 0.5]) { P(dg, box(0.9, 0.55, 0.05), M(0x05080b), dx, 1.25, -0.2); P(dg, new THREE.PlaneGeometry(0.8, 0.45), new THREE.MeshBasicMaterial({ map: ledTex() }), dx, 1.25, -0.17); }
        P(dg, box(0.5, 0.1, 0.5), M(0x2a3440), 0, 0.5, 0.8); P(dg, box(0.5, 0.6, 0.08), M(0x2a3440), 0, 0.8, 1.05);
      }
    }
    add(box(0.15, 0.01, 30), B(0x1f6fbf), -1.2, 0.115, -6); add(box(0.15, 0.01, 30), B(0x1f6fbf), 1.2, 0.115, -6);
    for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0x6fd0ff, 5, 14); l.position.set(0, 4.5, -i * 6); g.add(l); lights.push(l); add(box(2, 0.08, 0.5), B(0x6fd0ff), 0, 5, -i * 6); }
    for (const s of [-1, 1]) { add(box(0.3, 5.2, 44), M(0x10161f), s * 7.9, 2.6, -12); for (let k = 0; k < 4; k++) { const sc = add(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshBasicMaterial({ map: ledTex() }), s * 7.73, 2.8, -1 - k * 6); sc.rotation.y = -s * Math.PI / 2; } }
    const r = new THREE.PointLight(0xff4d5e, 10, 22); r.position.set(0, 3, -24); g.add(r);
    return { g, lights, cam: [0, 1.9, 6, 0, 2.4, -16], fog: 0x070d18, juno: [-1.4, 1.8, 2.2] };
  }
  if (kind === 'hall') {
    g.remove(g.children[1]);
    const mt = tileTex('#d8d2c4', '#a89f8e', 2); mt.repeat.set(8, 22);
    const fl = add(new THREE.PlaneGeometry(16, 44), new THREE.MeshStandardMaterial({ map: mt, roughness: 0.35 }), 0, 0.11, -12); fl.rotation.x = -Math.PI / 2;
    add(box(3, 0.02, 40), M(0x7a2a2a), 0, 0.12, -12);
    for (const s of [-1, 1]) { add(box(0.4, 7, 44), M(0x6e675d), s * 7.9, 3.5, -12); add(box(0.05, 3, 1.2), M(0x6a2430), s * 7.68, 3.6, -8); add(box(0.05, 3, 1.2), M(0x6a2430), s * 7.68, 3.6, -18); }
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      const z = 2 - i * 6, broken = (i + (s > 0 ? 1 : 0)) % 3 === 0, h = broken ? 2.2 + ((i * 7) % 3) * 0.5 : 5.2;
      add(box(1.4, 0.3, 1.4), M(0xc9c2b4), s * 4.2, 0.26, z);
      const c = add(new THREE.CylinderGeometry(0.5, 0.58, h, 16), M(0xd8d2c4), s * 4.2, 0.41 + h / 2, z); if (broken) c.rotation.z = s * 0.06;
      if (!broken) add(box(1.4, 0.35, 1.4), M(0xc9c2b4), s * 4.2, 5.75, z);
      else if (i > 0) { const f = add(new THREE.CylinderGeometry(0.5, 0.5, 1.6, 16), M(0xcfc8ba), s * 3.2, 0.6, z - 1.2); f.rotation.z = Math.PI / 2; f.rotation.y = s * 0.6; }
    }
    const rub = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.25, 0), M(0xb8b0a0), 40), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    for (let n = 0; n < 40; n++) { p.set(Math.sin(n * 12.9) * 3.2, 0.15, -2 - (n * 0.53) % 22); q.setFromEuler(e.set(n, n * 2, n * 3)); const k = 0.6 + (n % 5) * 0.25; sc.set(k, k * 0.7, k); m4.compose(p, q, sc); rub.setMatrixAt(n, m4); }
    g.add(rub);
    for (let k = 0; k < 4; k++) add(box(8, 0.25, 0.8), M(0xc9c2b4), 0, 0.24 + k * 0.25, -24 - k * 0.8);
    add(box(9, 7, 0.4), M(0x8a8276), 0, 3.5, -28); add(box(3.4, 4.2, 0.1), B(0xffc58a), 0, 3.1, -27.75);
    const shaft = add(new THREE.CylinderGeometry(1.2, 3.2, 10, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 2.4, -22); shaft.rotation.x = Math.PI / 2 - 0.25;
    add(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: signTex('CITY HALL') }), 0, 6.2, -27.75);
    const l = new THREE.PointLight(0xffc58a, 10, 20); l.position.set(0, 3, -25); g.add(l); lights.push(l);
    const mn = new THREE.PointLight(0x7fa6d6, 4, 16); mn.position.set(0, 6, -6); g.add(mn);
    return { g, lights, cam: [0, 1.7, 6, 0, 2.4, -16], fog: 0x14110f, juno: [-1.4, 1.8, 2.2] };
  }
  const ft = tileTex('#1b2530', '#2c3a48', 2); ft.repeat.set(8, 22);
  const fl = add(new THREE.PlaneGeometry(16, 44), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.4, metalness: 0.3 }), 0, 0.11, -12); fl.rotation.x = -Math.PI / 2;
  add(box(1.2, 0.01, 44), B(0x123a66), 0, 0.115, -12);
  const LEDS = [ledTex(), ledTex(), ledTex(), ledTex()], pos = [];
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) for (const r of [3, 6]) pos.push([s * r, 2 - i * 3.2, s, r]);
  const racks = new THREE.InstancedMesh(box(1.2, 3.2, 1.4), M(0xffffff), pos.length), mtx = new THREE.Matrix4(), col = new THREE.Color();
  pos.forEach(([x, z], n) => { mtx.makeTranslation(x, 1.6, z); racks.setMatrixAt(n, mtx); racks.setColorAt(n, col.setHex(0x10161c).multiplyScalar(0.8 + (n % 5) * 0.1)); });
  g.add(racks);
  pos.forEach(([x, z, s, r], n) => { if (r !== 3) return; const f = add(new THREE.PlaneGeometry(1.2, 3), new THREE.MeshBasicMaterial({ map: LEDS[n % 4] }), x - s * 0.61, 1.6, z); f.rotation.y = -s * Math.PI / 2; });
  for (const s of [-1, 1]) { add(box(0.6, 0.08, 44), M(0x3a4650), s * 3, 4.2, -12); add(box(0.35, 0.1, 44), M(0x1e5fa8), s * 3, 4.3, -12); add(box(0.25, 0.1, 44), M(0xd9a13a), s * 3.2, 4.3, -12); }
  [-1.6, 1.6].forEach((x) => add(box(0.4, 0.08, 44), B(0x2a7fff), x, 5.0, -12));
  add(box(2.2, 1.3, 0.1), M(0x0b1014), 0, 1.6, -36); add(new THREE.PlaneGeometry(2, 1.1), new THREE.MeshBasicMaterial({ map: ledTex() }), 0, 1.6, -35.94);
  add(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: signTex('DATA HALL 7') }), 0, 3.6, -36);
  for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0x3fa0ff, 8, 14); l.position.set(0, 4.4, 2 - i * 9); g.add(l); lights.push(l); }
  return { g, lights, cam: [0, 1.7, 6, 0, 1.5, -14], fog: 0x050b14, juno: [-1.4, 1.8, 2.2] };
}

export function init(ctx) {
  const { scene, cam, juno, holo, say, sfx, GEMS } = ctx;
  let hidden = [], stage = null, fog0 = null, base = [0, 1.8, 2];
  const body = document.body;
  const fade = async (on) => { $('fade').style.opacity = on ? 1 : 0; await sleep(650); };
  const speak = (id, text, who = 'N') => { ctx.stop(); say(id, who, text); };

  // low battery look after lesson 2 until lesson 3 is done
  const lowBattery = (on) => { ctx.eye.material.color.set(on ? 0xff4040 : 0x3fe0ff); ctx.jl.color.set(on ? 0xff4040 : 0x3fe0ff); ctx.ring.material.color.set(on ? 0xff4040 : 0x3fe0ff); ctx.jl.intensity = on ? 1 : 2.5; };
  if (ctx.isDone()[1] && !ctx.isDone()[2]) lowBattery(true);

  ctx.tick = (t) => { juno.position.set(base[0], base[1] + Math.sin(t * 2) * 0.06, base[2]); juno.rotation.set(0, Math.atan2(cam.position.x - juno.position.x, cam.position.z - juno.position.z), 0); ctx.ring.rotation.z = t * 3;
    if (stage && stage.core) { stage.core.rotation.y = t * 0.4; stage.core.rotation.x = t * 0.2; stage.rings[0].rotation.z = t * 0.8; stage.rings[1].rotation.x = t * 0.6; } };

  function enter(L) {
    stage = build(L.stage);
    hidden = scene.children.filter((o) => !o.isLight && o !== juno && o.visible); hidden.forEach((o) => (o.visible = false));
    scene.add(stage.g); fog0 = [scene.fog.color.getHex(), scene.fog.density]; scene.fog.color.set(stage.fog); scene.fog.density = 0.03;
    base = stage.juno; holo.visible = false; ctx.setStage(true, stage.cam.slice(0, 3), stage.cam.slice(3)); sfx.rain(false); sfx.ambience(L.stage);
  }
  function leave() {
    scene.remove(stage.g); hidden.forEach((o) => (o.visible = true)); holo.visible = false;
    scene.fog.color.setHex(fog0[0]); scene.fog.density = fog0[1]; ctx.setStage(false); sfx.rain(true); sfx.ambience('street');
    juno.position.set(-1.4, 1.9, 2.4);
  }
  const head = $('lhead'), box = $('lbody'), foot = $('lfoot');
  function show(h, bodyEl, btn) {
    head.innerHTML = h; box.replaceChildren(bodyEl); foot.replaceChildren(); $('lesson').classList.add('on');
    if (!btn) return null;
    return new Promise((res) => { const b = el('button', '', btn); b.onclick = res; foot.append(b); });
  }

  function sortAct(a) {
    return new Promise((res) => {
      const w = el('div', 'sort'), pool = el('div', 'pool'), fb = el('p', 'fb', ''); pool.dataset.k = 'pool'; let sel = null, sk = null;
      const zl = a.zones || [a.a, a.b], chips = () => [...document.querySelectorAll('.chip')];
      const zones = zl.map((lbl, k) => { const z = el('div', 'zone', '<b>' + lbl + '</b>'); z.dataset.k = k; return z; });
      const drop = (z, c) => { if (c) { z.append(c); sel = null; chips().forEach((x) => x.classList.remove('sel')); } };
      [...zones, pool].forEach((z) => { z.ondragover = (e) => e.preventDefault(); z.ondrop = (e) => { e.preventDefault(); drop(z, document.querySelector('.chip[data-id="' + e.dataTransfer.getData('text') + '"]')); }; z.onclick = (e) => { if (sel && (e.target === z || e.target.tagName === 'B')) drop(z, sel); }; });
      a.items.forEach(([t, k], n) => {
        const c = el('div', 'chip', t); c.draggable = true; c.dataset.id = n; c.dataset.ans = typeof k === 'number' ? k : (k === 'a' ? 0 : 1);
        c.ondragstart = (e) => e.dataTransfer.setData('text', n); c.onclick = (e) => { e.stopPropagation(); chips().forEach((x) => x.classList.remove('sel')); sel = c; c.classList.add('sel'); };
        pool.append(c);
      });
      w.append(el('p', 'sub', a.prompt), pool, ...zones, fb);
      show('<small>Activity</small><h2>' + (a.title || 'Sort the tasks') + '</h2>', w); foot.replaceChildren();
      const b = el('button', '', 'Check answers'), hb = el('button', 'ghost', 'Hint'); foot.append(b, hb);
      const finish = (msg) => { fb.textContent = msg; b.textContent = 'Continue'; b.onclick = res; hb.remove(); if (sk) sk.remove(); };
      hb.onclick = () => { const wr = chips().find((c) => c.parentElement.dataset.k !== c.dataset.ans); fb.textContent = 'Hint: ' + (a.hint || '') + (wr ? ' For example, \u201c' + wr.textContent + '\u201d belongs in \u201c' + zl[wr.dataset.ans] + '\u201d.' : ''); };
      b.onclick = () => {
        let ok = 0; chips().forEach((c) => { const right = c.parentElement.dataset.k === c.dataset.ans; c.classList.toggle('bad', !right && c.parentElement.dataset.k !== 'pool'); if (right) ok++; });
        if (ok === chips().length) { sfx.success(); finish(a.ok || 'Correct. AI handles speed and scale, and people own judgment.'); }
        else {
          sfx.fail(); fb.textContent = ok + ' of ' + chips().length + ' correct. Move the red or unplaced items and check again, or use the hint.';
          if (!sk) { sk = el('button', 'ghost', 'Skip activity'); sk.onclick = () => { chips().forEach((c) => { zones[c.dataset.ans].append(c); c.classList.remove('bad'); }); finish('Skipped. These are the correct placements.'); }; foot.append(sk); }
        }
      };
    });
  }
  function redactAct(a) {
    return new Promise((res) => {
      const w = el('div', 'redact'), fb = el('p', 'fb', ''), p = el('p', 'prompt'); const toks = []; let sk = null;
      a.seg.forEach(([t, sv]) => { const sp = el('span', 'tok', t); sp.dataset.s = sv; sp.onclick = () => { sp.classList.toggle('sel'); sp.classList.remove('hint'); sfx.click(); }; toks.push(sp); p.append(sp); });
      w.append(el('p', 'sub', a.prompt), p, fb);
      show('<small>Activity</small><h2>' + (a.title || 'Redact before you send') + '</h2>', w); foot.replaceChildren();
      const b = el('button', '', a.btn || 'Send to AI'), hb = el('button', 'ghost', 'Hint'); foot.append(b, hb);
      const finish = (msg) => { fb.textContent = msg; b.textContent = 'Continue'; b.onclick = res; hb.remove(); if (sk) sk.remove(); };
      hb.onclick = () => { const m = toks.find((t) => t.dataset.s === '1' && !t.classList.contains('sel')); if (m) m.classList.add('hint'); fb.textContent = 'Hint: ' + (a.hint || '') + (m ? ' One missed item is now outlined.' : ''); };
      b.onclick = () => {
        const miss = toks.filter((t) => t.dataset.s === '1' && !t.classList.contains('sel')).length, wrong = toks.filter((t) => t.dataset.s === '0' && t.classList.contains('sel')).length;
        if (!miss && !wrong) { sfx.success(); finish(a.ok || 'Sent safely. The AI still has what it needs and nothing confidential left the building.'); }
        else {
          sfx.fail(); fb.textContent = (miss ? miss + ' item(s) still missed. ' : '') + (wrong ? wrong + ' harmless item(s) selected unnecessarily. ' : '') + 'Try again, or use the hint.';
          if (!sk) { sk = el('button', 'ghost', 'Skip activity'); sk.onclick = () => { toks.forEach((t) => { t.classList.remove('hint'); t.classList.toggle('sel', t.dataset.s === '1'); }); finish('Skipped. The correct items are now selected.'); }; foot.append(sk); }
        }
      };
    });
  }
  async function quiz(qs, n) {
    let score = 0;
    for (let k = 0; k < qs.length; k++) {
      const [q, opts, ans, why] = qs[k]; const w = el('div', 'quiz'), fb = el('p', 'fb', '');
      await new Promise((res) => {
        opts.forEach((o, j) => { const b = el('button', 'opt', o); b.onclick = () => {
          w.querySelectorAll('.opt').forEach((x) => (x.disabled = true)); const ok = j === ans; if (ok) score++; b.classList.add(ok ? 'good' : 'bad'); sfx[ok ? 'success' : 'fail']();
          if (!ok) w.querySelectorAll('.opt')[ans].classList.add('good'); fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + why;
          foot.replaceChildren(); const nb = el('button', '', k < qs.length - 1 ? 'Next question' : 'Finish'); nb.onclick = res; foot.append(nb); }; w.append(b); });
        w.append(fb); show('<small>Check your understanding ' + (k + 1) + ' of ' + qs.length + '</small><h2>' + q + '</h2>', w); foot.replaceChildren();
      });
    }
    return score;
  }
  async function award(i, score, total) {
    sfx.gem(); const g = GEMS[i];
    $('gsvg').innerHTML = '<polygon points="50,6 90,40 50,94 10,40" fill="' + g.c + '" stroke="#fff" stroke-width="2"/><polygon points="50,6 70,40 50,94 30,40" fill="#fff" opacity=".25"/>';
    $('gname').textContent = g.n + ' earned'; $('gsub').textContent = 'Lesson ' + (i + 1) + ' complete \u2013 quiz score ' + score + ' of ' + total;
    $('gem').classList.add('on'); await new Promise((r) => ($('gok').onclick = r)); $('gem').classList.remove('on'); ctx.award(i);
  }

  const FINAL = [
    [0, 'Which task is best suited to AI rather than a person?', ['Deciding who is accountable after an incident', 'Scanning millions of log lines for anomalies', 'Judging whether a policy is fair'], 1],
    [0, 'A colleague says, \u201cThe AI said it, so it must be right.\u201d What is the best reply?', ['Agreed, AI is rarely wrong', 'AI predicts likely answers and can be wrong, so we should check', 'AI is never reliable'], 1],
    [1, 'Which prompt is safest to send to a public AI tool?', ['\u201cSummarise this complaint from Priya Raman, account 88231\u201d', '\u201cExplain the difference between symmetric and asymmetric encryption\u201d', '\u201cDebug this script that uses our production password\u201d'], 1],
    [1, 'You are unsure whether a new AI tool is approved. What should you do?', ['Use it, productivity matters most', 'Check with IT or security before sharing any company data', 'Use it only outside work hours'], 1],
    [2, 'An AI report includes a statistic with no source. What should you do?', ['Include it, it looks plausible', 'Verify it with a trusted source before using it', 'Round it to be safe'], 1],
    [2, 'Why can an AI trained on historical data produce unfair results?', ['It copies patterns, including unfair ones, from that data', 'It is programmed to be unfair', 'Unfairness only appears in small datasets'], 0],
    [3, 'Which setup lets a person step in while AI handles routine work?', ['Human out of the loop', 'Human on the loop, with the power to intervene', 'Removing the off switch to avoid delays'], 1],
    [3, 'An AI recommends a high-impact action in a situation it has never seen. What is the best response?', ['Approve it automatically', 'Pause, review and decide as a person', 'Ignore all future recommendations'], 1],
    [4, 'Who should be accountable for an AI system in your organisation?', ['A named owner or team', 'No one, the AI decides', 'Whoever used it last'], 0],
    [4, 'What best ensures AI remains a tool and does not take over?', ['Limits on what it may do, human oversight and a way to switch it off', 'Giving it more autonomy as it improves', 'Hiding how it works'], 0]
  ];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  async function finalTest() {
    const qs = shuffle(FINAL.slice()); let score = 0; const missed = new Set();
    for (let k = 0; k < qs.length; k++) {
      const [li, q, opts, ans] = qs[k]; let sel = -1; const w = el('div', 'quiz');
      await new Promise((res) => {
        const nb = el('button', '', k < qs.length - 1 ? 'Next' : 'Finish'); nb.disabled = true; nb.onclick = res;
        shuffle(opts.map((o, j) => j)).forEach((j) => { const b = el('button', 'opt', opts[j]); b.onclick = () => { w.querySelectorAll('.opt').forEach((x) => x.classList.remove('pick')); b.classList.add('pick'); sel = j; nb.disabled = false; }; w.append(b); });
        show('<small>Final assessment \u00b7 Question ' + (k + 1) + ' of ' + qs.length + '</small><h2>' + q + '</h2>', w); foot.replaceChildren(nb);
      });
      if (sel === ans) score++; else missed.add(li);
    }
    return { score, missed };
  }
  const pendantSvg = () => '<svg viewBox="0 0 200 180" width="110"><polygon points="100,20 168,70 142,150 58,150 32,70" fill="#0b151c" stroke="#3fe0ff" stroke-width="3"/>' + [[100, 55], [138, 82], [124, 122], [76, 122], [62, 82]].map(([x, y], i) => '<polygon points="' + x + ',' + (y - 15) + ' ' + (x + 13) + ',' + y + ' ' + x + ',' + (y + 15) + ' ' + (x - 13) + ',' + y + '" fill="' + GEMS[i].c + '"/>').join('') + '</svg>';
  async function exitStage() { window.__lesson = null; await fade(true); leave(); body.classList.remove('inlesson'); ctx.showMap(); await fade(false); }
  async function shutdown() {
    sfx.power(); for (let k = 0; k < 60; k++) { const sc = 1 - k / 70; stage.core.scale.setScalar(sc); stage.core.material.emissiveIntensity = 1.2 * sc; stage.rings.forEach((r) => r.scale.setScalar(1 + k / 30)); stage.pl.intensity = 20 * sc; await sleep(33); }
    stage.core.visible = false; stage.rings.forEach((r) => (r.visible = false)); stage.pl.intensity = 0; sfx.thunder();
  }
  window.startFinal = async () => {
    window.__lesson = 5; $('map').classList.remove('on'); body.classList.add('inlesson'); ctx.stop();
    await fade(true); enter({ stage: 'core' });
    const man = ctx.coreMan(); man.g.position.set(0.8, 0.1, 0); man.g.rotation.y = Math.atan2(-0.8, -14); stage.g.add(man.g);
    await fade(false);
    speak('N600', 'The server room. At its centre sits the core that nearly ended the city. Show what you have learned, and you can end this.');
    await show('<small>Final assessment \u00b7 The AI server room</small><h2>Ten questions</h2>', el('p', '', 'You need 8 of 10 correct (80%) to place the pendant. You can retry as many times as you need.'), 'Begin'); ctx.stop();
    for (;;) {
      const { score, missed } = await finalTest();
      if (score >= 8) {
        sfx.success(); await show('<small>Result</small><h2>Passed: ' + score + ' of 10</h2>', el('p', '', 'The pendant is ready. Place it in the socket to shut the core down.'), 'Continue');
        await new Promise((r) => {
          const w = el('div', 'place'), sock = el('div', 'zone', '<b>Socket</b> Drop the pendant here, or press the button.'), pd = el('div', 'chip', pendantSvg()); pd.draggable = true; pd.ondragstart = (e) => e.dataTransfer.setData('text', 'p');
          sock.ondragover = (e) => e.preventDefault(); sock.ondrop = (e) => { e.preventDefault(); r(); }; w.append(sock, pd);
          show('<small>Final step</small><h2>Place the pendant</h2>', w); foot.replaceChildren(); const b = el('button', '', 'Place the pendant'); b.onclick = r; foot.append(b);
        });
        $('lesson').classList.remove('on');
        // 1. take the pendant off his chest
        await tween(700, (k) => { man.pivot.rotation.x = -0.9 * k; man.pivot.rotation.z = -0.5 * k; });
        man.chestPend.visible = false; man.handPend.visible = true; sfx.click();
        // 2. walk up to the pedestal, still facing the core
        const p0 = man.g.position.clone(), p1 = new THREE.Vector3(-0.2, 0.1, -4.4);
        await tween(2200, (k) => { man.g.position.lerpVectors(p0, p1, k); man.g.position.y = 0.1 + Math.abs(Math.sin(k * Math.PI * 6)) * 0.04; man.g.rotation.y = Math.atan2(-man.g.position.x, -14 - man.g.position.z); });
        // 3. hold it out towards the socket
        await tween(700, (k) => { man.pivot.rotation.x = -0.9 - 0.6 * k; man.pivot.rotation.z = -0.5 + 0.5 * k; });
        // 4. the pendant is drawn into the socket
        const pd = man.handPend; stage.g.attach(pd);
        const from = pd.position.clone(), to = stage.g.worldToLocal(stage.sock.getWorldPosition(new THREE.Vector3()));
        sfx.holo(); await tween(1200, (k) => { pd.position.lerpVectors(from, to, k); pd.rotation.y = k * 6; });
        stage.sock.material.color.set(0xffffff);
        for (let k = 0; k < 5; k++) { sfx.click(); await sleep(300); }
        tween(600, (k) => { man.pivot.rotation.x = -1.5 * (1 - k); });
        await shutdown(); ctx.setFinal(); body.classList.remove('inlesson'); window.__lesson = null;
        await fade(true); leave(); ctx.setDawn(true); sfx.rain(false); await fade(false);
        await say('N701', 'N', 'The machines fell silent. One by one, the lights of the city came back.');
        await say('N702', 'N', 'The AI had never been the enemy. The danger was a world where no one was watching it.');
        await say('N703', 'N', 'Use AI to go further and faster, but keep human judgment, accountability and the final say. Technology should serve people, and people must stay in charge.');
        await say('R701', 'R', 'Thank you. Now, let\u2019s go and rebuild.'); cap().className = '';
        body.classList.add('inlesson');
        const ul = el('ul', 'take', '<li>AI is a powerful tool for speed and scale, not a replacement for human judgment.</li><li>Protect data, verify outputs and watch for bias.</li><li>Keep people accountable, in control, and able to switch AI off.</li>');
        const c = await new Promise((r) => { show('<small>Course complete</small><h2>Human Override</h2>', ul); foot.replaceChildren(); const m = el('button', '', 'Back to course map'); m.onclick = () => r('map'); const rp = el('button', 'ghost', 'Replay from the start'); rp.onclick = () => r('replay'); foot.append(m, rp); });
        $('lesson').classList.remove('on'); body.classList.remove('inlesson');
        if (c === 'replay') { try { localStorage.removeItem('ho_progress'); localStorage.removeItem('ho_final'); } catch (e) {} location.reload(); return; }
        ctx.showMap(); return;
      }
      sfx.fail(); say('R601', 'R', 'So close. Review the lessons you missed and try again. I believe in you.');
      const names = [...missed].sort().map((m) => 'Lesson ' + (m + 1) + ': ' + GEMS[m].t);
      const choice = await new Promise((r) => {
        show('<small>Result</small><h2>' + score + ' of 10. You need 8 to pass.</h2>', el('p', '', 'Worth reviewing: ' + names.join('; ') + '.'));
        foot.replaceChildren(); const rt = el('button', '', 'Retry the assessment'); rt.onclick = () => r('retry'); const bk = el('button', 'ghost', 'Back to course map'); bk.onclick = () => r('back'); foot.append(rt, bk);
      });
      ctx.stop(); if (choice === 'back') { await exitStage(); return; }
    }
  };

  window.startLesson = async (i) => {
    const L = LESSONS[i], n = i + 1; window.__lesson = i; $('map').classList.remove('on'); body.classList.add('inlesson'); ctx.stop();
    await fade(true); enter(L); await fade(false);
    speak('N' + n * 100, L.intro);
    await show('<small>Lesson ' + n + ' \u00b7 ' + L.place + '</small><h2>' + L.title + '</h2>', el('p', '', L.intro), 'Begin');
    for (let k = 0; k < L.cards.length; k++) {
      const [t, x] = L.cards[k]; speak('N' + (n * 100 + k + 1), x);
      await show('<small>' + (k + 1) + ' of ' + L.cards.length + '</small><h2>' + t + '</h2>', el('p', '', x), k < L.cards.length - 1 ? 'Next' : 'Try it');
    }
    ctx.stop(); await (L.act.type === 'sort' ? sortAct(L.act) : redactAct(L.act));
    const score = await quiz(L.quiz, n); $('lesson').classList.remove('on'); ctx.stop();
    await award(i, score, L.quiz.length);
    if (i === 1) {
      body.classList.remove('inlesson'); lowBattery(true); sfx.power();
      await say('R201', 'R', 'Warning. My battery is failing. Please complete the next stage, because it\u2019s the only way I can recharge.');
      await say('R202', 'R', 'Stay with me. I\u2019ll be quiet, but I\u2019ll be here.'); cap().className = '';
    }
    if (i === 2) {
      body.classList.remove('inlesson'); sfx.power(); lowBattery(false);
      await say('R301', 'R', 'Power restored. Thank you. I\u2019m back, and I\u2019m not going anywhere.');
      await say('R302', 'R', 'Three gems down, two to go. Let\u2019s keep moving.'); cap().className = '';
    }
    if (i === 4) {
      body.classList.remove('inlesson'); sfx.success();
      await say('R501', 'R', 'Five gems. The pendant is complete. One last test, and then we end this.'); cap().className = '';
    }
    window.__lesson = null; await fade(true); leave(); body.classList.remove('inlesson'); ctx.showMap(); await fade(false);
  };
  const cap = () => $('cap');
}

/* ---------- credit ---------- */
(() => {
  const E = [83, 125, 106, 115, 124, 114, 120, 115, 56, 63, 58, 127, 121, 107, 114, 116, 118, 106, 126, 120, 61, 117, 97, 57, 81, 59, 79, 61, 68, 112, 118, 120, 122, 114], id = 'c' + E.length + 'x';
  const css = 'position:fixed;inset:auto;left:12px;bottom:8px;z-index:20;pointer-events:none;opacity:0.45;display:block;visibility:visible;transform:none;filter:none;max-width:none;max-height:none';
  const draw = () => {
    let c = document.getElementById(id);
    if (!c) {
      c = document.createElement('canvas'); c.id = id;
      const t = String.fromCharCode(...E.map((v, i) => v ^ (23 + (i % 7)))), r = Math.min(devicePixelRatio || 1, 2), x = c.getContext('2d');
      x.font = '11px "Segoe UI", Arial'; const w = Math.ceil(x.measureText(t).width) + 4; c.dataset.w = w;
      c.width = w * r; c.height = 16 * r;
      x.scale(r, r); x.font = '11px "Segoe UI", Arial'; x.fillStyle = 'rgba(205,218,228,0.85)'; x.textBaseline = 'middle'; x.fillText(t, 2, 8);
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', t);
    }
    if (c.parentNode !== document.body) document.body.appendChild(c);
    c.style.cssText = css + ';width:' + c.dataset.w + 'px;height:16px';
  };
  draw(); setInterval(draw, 1500); new MutationObserver(() => { if (!document.getElementById(id)) draw(); }).observe(document.body, { childList: true });
})();
