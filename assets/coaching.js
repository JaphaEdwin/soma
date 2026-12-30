'use strict';

const CoachingScene = {
  portrait(id, className = '') {
    const portraits = {
      assistant: '125 8 180 215',
      'scout-a': '465 8 180 215',
      'scout-b': '800 15 180 215',
      'player-x': '1170 10 180 215',
      'player-y': '1520 10 180 215'
    };
    const figures = {
      assistant: '0 0 400 600',
      'scout-a': '395 0 350 600',
      'scout-b': '745 0 320 600'
    };
    const box = className === 'coach-figure' ? figures[id] : portraits[id];
    return `<svg class="coach-portrait ${className}" viewBox="${box}" preserveAspectRatio="${className === 'coach-figure' ? 'xMidYMin meet' : 'xMidYMin slice'}" aria-hidden="true"><image href="assets/coaching-cast.webp" width="1774" height="887"/></svg>`;
  },

  arrow(direction = 'right') {
    const path = direction === 'left' ? 'm14 6-6 6 6 6M8 12h12' : 'm10 6 6 6-6 6M16 12H4';
    return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${path}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  },

  clearStatus() {
    const toast = document.querySelector('#toast');
    if (toast) { toast.classList.remove('show'); toast.textContent = ''; }
  },

  header(cash, current, total) {
    return `<div class="coach-toolbar">
      <button class="coach-back" data-act="home">${CoachingScene.arrow('left')}<span>Hive</span></button>
      <div class="coach-mission"><span>CLUB MANAGER</span><strong>Challenge ${current} of ${total}</strong></div>
      <div class="coach-wallet"><span>Club budget</span><strong>UGX ${fmt(cash)}</strong></div>
    </div>`;
  },

  render({ c, cash, current, total }) {
    CoachingScene.clearStatus();
    return `<div class="coach-game">
      ${CoachingScene.header(cash, current, total)}
      <div class="coach-title-row"><h1>Build your midfield.</h1><span>Lugogo · Before the tournament</span></div>
      <div class="coach-workspace">
        <section class="coach-stage" aria-label="At the football ground">
          <div class="coach-world">
            <div id="coachSpeakerArt">${CoachingScene.portrait(c.dialogue[0].portrait, 'coach-figure')}</div>
            <div class="coach-conversation">
              <div class="coach-speaker-row"><h2 id="coachSpeaker">${esc(c.dialogue[0].speaker)}</h2><button class="coach-read" id="coachRead" type="button" aria-label="Read this briefing aloud"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m11 5-6 4H2v6h3l6 4V5Zm4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Listen</span></button></div>
              <p id="coachDialogue" aria-live="polite" aria-atomic="true">${esc(c.dialogue[0].text)}</p>
            </div>
          </div>
          <div class="coach-dialogue-controls">
            <div class="coach-chapters" role="group" aria-label="Conversation">${c.dialogue.map((line, i) => `<button type="button" data-coach-line="${i}" aria-pressed="${i === 0}">${esc(line.short)}</button>`).join('')}</div>
            <div class="coach-dialogue-arrows"><button id="coachPrevious" class="coach-arrow" type="button" aria-label="Previous dialogue" disabled>${CoachingScene.arrow('left')}</button><button id="coachNext" class="coach-next" type="button">Next ${CoachingScene.arrow()}</button></div>
          </div>
        </section>
        <section class="coach-decision" aria-labelledby="coachDecisionTitle">
          <div class="coach-section-heading"><h2 id="coachDecisionTitle">Who will you sign?</h2><span>Choose a player</span></div>
          <fieldset class="coach-players"><legend class="coach-sr-only">Choose your midfielder</legend>
            <table class="coach-comparison">
              <caption class="coach-sr-only">Compare the two midfielders before choosing who to sign.</caption>
              <colgroup><col class="coach-label-column"><col><col></colgroup>
              <thead><tr><td><span class="coach-board-label">Midfielders</span></td>${c.opts.map((player, i) => `<th scope="col"><label class="coach-player">
                <input class="coach-player-radio" type="radio" name="mopt" value="${i}" aria-describedby="coachPlayerStats${i}">
                ${CoachingScene.portrait(player.portrait)}<span class="coach-select-label"><span class="coach-player-name">${esc(player.label)}</span><span class="coach-radio-mark" aria-hidden="true"></span></span>
                <span class="coach-sr-only" id="coachPlayerStats${i}">${player.passes}% of passes completed; ${player.goals} goal every ${player.games} games; signing cost ${fmt(player.cost)} Ugandan shillings.</span>
              </label></th>`).join('')}</tr></thead>
              <tbody>
                <tr class="coach-passing-row"><th scope="row">Passes<small>completed</small></th>${c.opts.map(player => `<td><strong>${player.passes}%</strong><span class="coach-pass-bar" aria-hidden="true"><span style="width:${player.passes}%"></span></span></td>`).join('')}</tr>
                <tr><th scope="row">Goals</th>${c.opts.map(player => `<td><strong class="coach-goal-rate">${player.goals} in ${player.games}</strong><small>games</small></td>`).join('')}</tr>
                <tr class="coach-cost-row"><th scope="row">Cost<small>UGX</small></th>${c.opts.map(player => `<td><strong>${fmt(player.cost)}</strong></td>`).join('')}</tr>
              </tbody>
            </table>
          </fieldset>
          <div id="coachChoiceAction" class="coach-choice-action" hidden><button id="coachExplain" class="btn primary" type="button">Explain your choice ${CoachingScene.arrow()}</button></div>
          <details class="coach-definition"><summary>What does “passes completed” mean?</summary><p>It’s how often a pass reaches a teammate. 88% means 88 out of every 100 passes reach a teammate.</p></details>
          <dialog id="coachDecisionDialog" class="coach-decision-dialog" aria-labelledby="coachReasonTitle">
            <div class="coach-dialog-shell">
              <button id="coachReasonClose" class="coach-dialog-close" type="button">${CoachingScene.arrow('left')}<span>Back to players</span></button>
              <div id="coachReason" class="coach-reason" hidden>
                <div class="coach-reason-title"><span class="coach-small-check" aria-hidden="true">✓</span><h3 id="coachSelected"></h3></div>
                <label id="coachReasonTitle" for="mText">What helped you decide?</label>
                <p id="coachReasonHelp">Tell your grown-up first. Then write a short reason.</p>
                <textarea id="mText" rows="3" maxlength="2000" aria-describedby="coachReasonHelp"></textarea>
                <div id="mSubmitRow"><button class="btn primary" id="mSubmit" data-act="mgSubmit">Check my decision ${CoachingScene.arrow()}</button></div>
              </div>
              <div id="mRes" tabindex="-1" aria-live="polite"></div>
            </div>
          </dialog>
        </section>
      </div>
    </div>`;
  },

  bind(root, c, { read, stopReading }) {
    let lineIndex = 0;
    let explaining = false;
    const lineButtons = [...root.querySelectorAll('[data-coach-line]')];
    const previous = root.querySelector('#coachPrevious');
    const next = root.querySelector('#coachNext');
    const dialog = root.querySelector('#coachDecisionDialog');
    const reason = root.querySelector('#coachReason');
    const choiceAction = root.querySelector('#coachChoiceAction');
    const closeReasonButton = root.querySelector('#coachReasonClose');
    const setLine = index => {
      stopReading();
      lineIndex = Math.max(0, Math.min(c.dialogue.length - 1, index));
      const line = c.dialogue[lineIndex];
      root.querySelector('#coachSpeakerArt').innerHTML = CoachingScene.portrait(line.portrait, 'coach-figure');
      root.querySelector('#coachSpeaker').textContent = line.speaker;
      root.querySelector('#coachRead').setAttribute('aria-label', lineIndex === 0 ? 'Read this briefing aloud' : `Read ${line.speaker}’s report aloud`);
      root.querySelector('#coachDialogue').textContent = line.text;
      lineButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === lineIndex)));
      previous.disabled = lineIndex === 0;
      next.innerHTML = `${lineIndex === c.dialogue.length - 1 ? 'Choose' : 'Next'} ${CoachingScene.arrow()}`;
    };
    const closeReason = () => {
      if (root.querySelector('.coach-result')) return;
      explaining = false;
      dialog.close();
      reason.hidden = true;
      choiceAction.hidden = false;
      root.querySelector('#coachExplain').focus({ preventScroll: true });
    };
    const openReason = () => {
      CoachingScene.clearStatus();
      explaining = true;
      choiceAction.hidden = true;
      reason.hidden = false;
      closeReasonButton.hidden = false;
      dialog.classList.remove('has-result');
      dialog.setAttribute('aria-labelledby', 'coachReasonTitle');
      if (!dialog.open) dialog.showModal();
      root.querySelector('#mText').focus({ preventScroll: true });
    };
    lineButtons.forEach(button => button.addEventListener('click', () => setLine(Number(button.dataset.coachLine))));
    previous.addEventListener('click', () => setLine(lineIndex - 1));
    next.addEventListener('click', () => {
      if (lineIndex < c.dialogue.length - 1) setLine(lineIndex + 1);
      else (root.querySelector('input[name="mopt"]:checked') || root.querySelector('input[name="mopt"]')).focus();
    });
    root.querySelector('#coachRead').addEventListener('click', () => {
      const player = c.opts[lineIndex - 1];
      const cost = player ? ` His signing costs ${fmt(player.cost)} Ugandan shillings.` : '';
      read(c.dialogue[lineIndex].text + cost);
    });
    root.querySelectorAll('input[name="mopt"]').forEach(radio => radio.addEventListener('change', () => {
      const player = c.opts[Number(radio.value)];
      reason.hidden = !explaining;
      choiceAction.hidden = explaining;
      root.querySelector('#coachExplain').innerHTML = `Continue with ${esc(player.label)} ${CoachingScene.arrow()}`;
      root.querySelector('#coachSelected').textContent = `You picked ${player.label}.`;
      root.querySelectorAll('.coach-radio-mark').forEach((mark, i) => { mark.textContent = i === Number(radio.value) ? '✓' : ''; });
    }));
    root.querySelector('#coachExplain').addEventListener('click', openReason);
    root.querySelector('#mText').addEventListener('input', () => CoachingScene.clearStatus());
    closeReasonButton.addEventListener('click', closeReason);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (!root.querySelector('.coach-result')) closeReason();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog && !root.querySelector('.coach-result')) closeReason();
    });
  },

  setLocked(root, locked) {
    root.querySelectorAll('input[name="mopt"]').forEach(input => { input.disabled = locked; });
    root.querySelector('#mText').readOnly = locked;
    root.querySelector('#mSubmit').disabled = locked;
  },

  renderResult(root, { c, res, cash }) {
    const selected = c.opts[Number(root.querySelector('input[name="mopt"]:checked').value)];
    const dialog = root.querySelector('#coachDecisionDialog');
    CoachingScene.clearStatus();
    CoachingScene.setLocked(root, true);
    root.querySelector('#mSubmitRow').classList.add('hidden');
    root.querySelector('#coachReason').hidden = true;
    root.querySelector('#coachReasonClose').hidden = true;
    dialog.classList.add('has-result');
    dialog.setAttribute('aria-labelledby', 'coachResultTitle');
    if (!dialog.open) dialog.showModal();
    const result = root.querySelector('#mRes');
    result.innerHTML = `<section class="coach-result" aria-labelledby="coachResultTitle">
      <div class="coach-result-heading"><div><p class="coach-kicker">YOUR DECISION</p><h2 id="coachResultTitle">Let’s talk it through.</h2></div><div class="coach-score">${res.score}<span>/ 10 points</span></div></div>
      <p class="coach-feedback">${esc(res.praise)}</p><p class="coach-tip">${esc(res.tip)}</p>
      <div class="coach-signing-preview"><span>${esc(selected.label)}’s signing cost <strong>UGX ${fmt(selected.cost)}</strong></span><span>Budget after signing <strong>UGX ${fmt(cash - selected.cost)}</strong></span></div>
      <button class="btn primary coach-sign-button" data-act="mgConfirm">Sign ${esc(selected.label)} & continue ${CoachingScene.arrow()}</button>
      <details class="coach-marking-details"><summary>For grown-ups: scoring & feedback</summary>
        <p class="small muted">${res.ai ? 'Marked by Brainy (AI)' : 'Marked by offline Brainy'}. Keep the points or adjust them below.</p>
        <table class="sumtable"><caption class="coach-sr-only">Score breakdown</caption>${res.parts.map(part => `<tr><th scope="row">${esc(part[0])}</th><td>${part[1]} / ${part[2]}</td></tr>`).join('')}</table>
        <p class="coach-model-answer">${esc(c.ideal)}</p>
        <div class="scores" id="mScores" role="group" aria-label="Adjust points">${Array.from({ length: 11 }, (_, n) => `<button class="${n === res.score ? 'on' : ''}" data-act="mgPick" data-v="${n}" aria-pressed="${n === res.score}">${n}</button>`).join('')}</div>
        <p class="coach-adjusted-score" id="coachAdjustedScore" aria-live="polite">Awarding ${res.score} out of 10 points.</p>
      </details>
    </section>`;
    dialog.scrollTop = 0;
    result.focus({ preventScroll: true });
  },

  renderSigning({ c, res, cash, current, total }) {
    CoachingScene.clearStatus();
    const selected = c.opts[res.choice];
    return `<div class="coach-game">
      ${CoachingScene.header(cash, current, total)}
      <section class="coach-signing" aria-labelledby="coachSigningTitle">
        <p class="coach-kicker">SIGNING COMPLETE</p>
        <div class="coach-signed-portrait">${CoachingScene.portrait(selected.portrait)}<span aria-hidden="true">✓</span></div>
        <h1 id="coachSigningTitle" tabindex="-1">${esc(selected.label)} joins your team.</h1>
        <p>The signing is complete. Your club budget is updated.</p>
        <dl class="coach-receipt"><div><dt>Signing cost</dt><dd>− UGX ${fmt(selected.cost)}</dd></div><div><dt>Club budget left</dt><dd>UGX ${fmt(cash)}</dd></div></dl>
        <button class="btn primary" data-act="mgContinueStory">Go to halftime ${CoachingScene.arrow()}</button>
      </section>
    </div>`;
  }
};
