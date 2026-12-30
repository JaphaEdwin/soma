'use strict';

const CoachingScene = {
  portrait(id, className = '') {
    return `<svg class="coach-portrait ${className}" viewBox="0 0 160 160" aria-hidden="true"><use href="assets/coaching-art.svg#${esc(id)}"></use></svg>`;
  },

  arrow(direction = 'right') {
    const path = direction === 'left' ? 'm14 6-6 6 6 6M8 12h12' : 'm10 6 6 6-6 6M16 12H4';
    return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${path}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  },

  header(cash, current, total) {
    return `<div class="coach-toolbar">
      <button class="coach-back" data-act="home">${CoachingScene.arrow('left')}<span>Hive</span></button>
      <div class="coach-mission"><span>CLUB MANAGER</span><strong>Challenge ${current} of ${total}</strong></div>
      <div class="coach-wallet"><span>Club budget</span><strong>UGX ${fmt(cash)}</strong></div>
    </div>`;
  },

  render({ c, cash, current, total }) {
    return `<div class="coach-game">
      ${CoachingScene.header(cash, current, total)}
      <section class="coach-stage" aria-label="At the football ground">
        <div class="coach-location"><span class="coach-location-dot"></span>LUGOGO <span>/</span> BEFORE THE TOURNAMENT</div>
        <svg class="coach-pitch" viewBox="0 0 960 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="assets/coaching-art.svg#pitch"></use></svg>
        <div class="coach-scene-title"><h1>Build your midfield.</h1></div>
        <div class="coach-conversation">
          <div id="coachSpeakerArt">${CoachingScene.portrait(c.dialogue[0].portrait)}</div>
          <div class="coach-dialogue-content">
            <div class="coach-speaker-row"><h2 id="coachSpeaker">${esc(c.dialogue[0].speaker)}</h2><button class="coach-read" id="coachRead" type="button" aria-label="Read this briefing aloud"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m11 5-6 4H2v6h3l6 4V5Zm4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Listen</span></button></div>
            <p id="coachDialogue" aria-live="polite" aria-atomic="true">${esc(c.dialogue[0].text)}</p>
          </div>
          <div class="coach-dialogue-controls">
            <div class="coach-chapters" role="group" aria-label="Conversation">${c.dialogue.map((line, i) => `<button type="button" data-coach-line="${i}" aria-pressed="${i === 0}">${esc(line.short)}</button>`).join('')}</div>
            <div class="coach-dialogue-arrows"><button id="coachPrevious" class="coach-arrow" type="button" aria-label="Previous dialogue" disabled>${CoachingScene.arrow('left')}</button><button id="coachNext" class="coach-next" type="button">Next ${CoachingScene.arrow()}</button></div>
          </div>
        </div>
      </section>
      <section class="coach-decision" aria-labelledby="coachDecisionTitle">
        <div class="coach-section-heading"><div><p class="coach-kicker">THE SCOUTING REPORT</p><h2 id="coachDecisionTitle">Who will you sign?</h2></div><p>Compare both players.<br> Then pick your midfielder.</p></div>
        <fieldset class="coach-players"><legend class="coach-sr-only">Choose your midfielder</legend>
          ${c.opts.map((player, i) => `<label class="coach-player">
            <input class="coach-player-radio" type="radio" name="mopt" value="${i}">
            <span class="coach-player-top"><span class="coach-player-identity">${CoachingScene.portrait(player.portrait)}<span><span class="coach-player-role">MIDFIELDER</span><strong>${esc(player.label)}</strong></span></span><span class="coach-radio-mark" aria-hidden="true"></span></span>
            <span class="coach-stat"><span class="coach-stat-label">Passes completed</span><strong>${player.passes}%</strong><span class="coach-pass-bar" aria-hidden="true"><span style="width:${player.passes}%"></span></span></span>
            <span class="coach-goals"><span class="coach-stat-label">Goals scored</span><strong>${player.goals} goal <span>every ${player.games} games</span></strong></span>
            <span class="coach-price"><span class="coach-stat-label">Signing cost</span><strong><span>UGX</span> ${fmt(player.cost)}</strong></span>
            <span class="coach-select-label" aria-hidden="true">Choose ${esc(player.label)} ${CoachingScene.arrow()}</span>
          </label>`).join('')}
        </fieldset>
        <details class="coach-definition"><summary>What does “passes completed” mean?</summary><p>It’s how often a pass reaches a teammate. 88% means 88 out of every 100 passes reach a teammate.</p></details>
        <div id="coachReason" class="coach-reason" hidden>
          <div class="coach-reason-title"><span class="coach-small-check" aria-hidden="true">✓</span><h3 id="coachSelected"></h3></div>
          <label for="mText">What helped you decide?</label>
          <p id="coachReasonHelp">Tell your grown-up first. Then write a short reason.</p>
          <textarea id="mText" rows="2" maxlength="2000" aria-describedby="coachReasonHelp"></textarea>
          <div id="mSubmitRow"><button class="btn primary" id="mSubmit" data-act="mgSubmit">Check my decision ${CoachingScene.arrow()}</button></div>
        </div>
        <div id="mRes" tabindex="-1" aria-live="polite"></div>
      </section>
    </div>`;
  },

  bind(root, c, { read, stopReading }) {
    let lineIndex = 0;
    const lineButtons = [...root.querySelectorAll('[data-coach-line]')];
    const previous = root.querySelector('#coachPrevious');
    const next = root.querySelector('#coachNext');
    const setLine = index => {
      stopReading();
      lineIndex = Math.max(0, Math.min(c.dialogue.length - 1, index));
      const line = c.dialogue[lineIndex];
      root.querySelector('#coachSpeakerArt').innerHTML = CoachingScene.portrait(line.portrait);
      root.querySelector('#coachSpeaker').textContent = line.speaker;
      root.querySelector('#coachRead').setAttribute('aria-label', lineIndex === 0 ? 'Read this briefing aloud' : `Read ${line.speaker}’s report aloud`);
      root.querySelector('#coachDialogue').textContent = line.text;
      lineButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === lineIndex)));
      previous.disabled = lineIndex === 0;
      next.innerHTML = `${lineIndex === c.dialogue.length - 1 ? 'Choose' : 'Next'} ${CoachingScene.arrow()}`;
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
      root.querySelector('#coachReason').hidden = false;
      root.querySelector('#coachSelected').textContent = `You picked ${player.label}.`;
      root.querySelectorAll('.coach-select-label').forEach((label, i) => {
        label.innerHTML = i === Number(radio.value) ? 'Selected <span aria-hidden="true">✓</span>' : `Choose ${esc(c.opts[i].label)} ${CoachingScene.arrow()}`;
      });
    }));
  },

  setLocked(root, locked) {
    root.querySelectorAll('input[name="mopt"]').forEach(input => { input.disabled = locked; });
    root.querySelector('#mText').readOnly = locked;
    root.querySelector('#mSubmit').disabled = locked;
  },

  renderResult(root, { c, res, cash }) {
    const selected = c.opts[Number(root.querySelector('input[name="mopt"]:checked').value)];
    CoachingScene.setLocked(root, true);
    root.querySelector('#mSubmitRow').classList.add('hidden');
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
    result.focus({ preventScroll: true });
    result.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  },

  renderSigning({ c, res, cash, current, total }) {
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
