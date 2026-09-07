const AB_QUESTIONS = [
  letterQuestion('Find capital A.', 'A', ['A', 'B'], '<span class="ab-cue__pair"><b>A</b><b>a</b></span>', 'That is capital A!'),
  letterQuestion('Find small a.', 'a', ['a', 'b'], '<span class="ab-cue__pair"><b>A</b><b>a</b></span>', 'That is small a!'),
  letterQuestion('Find capital B.', 'B', ['A', 'B'], '<span class="ab-cue__pair ab-cue__pair--b"><b>B</b><b>b</b></span>', 'That is capital B!'),
  letterQuestion('Find small b.', 'b', ['a', 'b'], '<span class="ab-cue__pair ab-cue__pair--b"><b>B</b><b>b</b></span>', 'That is small b!'),
  pairQuestion('Which pair shows capital A and small a?', 'Aa', 'A and a belong together!'),
  pairQuestion('Which pair shows capital B and small b?', 'Bb', 'B and b belong together!'),
  wordQuestion('Apple', '🍎', 'Aa'),
  wordQuestion('Axe', '🪓', 'Aa'),
  wordQuestion('Book', '📖', 'Bb'),
  wordQuestion('Bag', '🎒', 'Bb'),
  pictureQuestion('Which picture starts with A?', [['Apple', '🍎'], ['Book', '📖']], 'Apple', 'Apple starts with A!', 'Aa'),
  pictureQuestion('Which picture starts with B?', [['Axe', '🪓'], ['Bag', '🎒']], 'Bag', 'Bag starts with B!', 'Bb')
];

let abIndex = 0;
let abScore = 0;
let abMissed = false;
let abAnswered = false;

const abIntro = document.getElementById('ab-intro');
const abGame = document.getElementById('ab-game');
const abResult = document.getElementById('ab-result');
const abRound = document.getElementById('ab-round');
const abScoreText = document.getElementById('ab-score');
const abProgress = document.getElementById('ab-progress');
const abCue = document.getElementById('ab-cue');
const abQuestion = document.getElementById('ab-question');
const abChoices = document.getElementById('ab-choices');
const abFeedback = document.getElementById('ab-feedback');
const abHear = document.getElementById('ab-hear');
const abNext = document.getElementById('ab-next');

document.querySelectorAll('[data-ab-say]').forEach((button) => {
  button.addEventListener('click', () => abSpeak(button.dataset.abSay));
});
document.getElementById('ab-start').addEventListener('click', abStart);
abHear.addEventListener('click', abSpeakQuestion);
abNext.addEventListener('click', abNextQuestion);
document.addEventListener('keydown', abHandleKeydown);

function letterQuestion(prompt, answer, choices, cue, success) {
  return {
    prompt,
    speech: prompt,
    answer,
    cue,
    success,
    choices: choices.map((value) => ({
      value,
      html: value,
      className: 'ab-choice--letter',
      label: value === value.toUpperCase() ? `capital ${value}` : `small ${value}`
    }))
  };
}

function pairQuestion(prompt, answer, success) {
  return {
    prompt,
    speech: prompt,
    answer,
    cue: '<span class="ab-cue__label">Match the pair</span>',
    success,
    choices: ['Aa', 'Bb'].map((value) => ({ value, html: value, className: 'ab-choice--letter', label: `${value[0]} and ${value[1]}` }))
  };
}

function wordQuestion(word, emoji, answer) {
  return {
    prompt: `What letter does ${word.toLowerCase()} start with?`,
    speech: `What letter does ${word} start with?`,
    answer,
    cue: `<span class="ab-cue__word"><span>${emoji}</span><strong>${word}</strong></span>`,
    success: `${word} starts with ${answer[0]}!`,
    choices: ['Aa', 'Bb'].map((value) => ({ value, html: value, className: 'ab-choice--letter', label: `${value[0]} and ${value[1]}` }))
  };
}

function pictureQuestion(prompt, items, answer, success, cue) {
  return {
    prompt,
    speech: prompt,
    answer,
    cue: `<span class="ab-cue__pair${cue === 'Bb' ? ' ab-cue__pair--b' : ''}"><b>${cue[0]}</b><b>${cue[1]}</b></span>`,
    success,
    choices: items.map(([word, emoji]) => ({
      value: word,
      html: `<span class="ab-choice__emoji" aria-hidden="true">${emoji}</span><span>${word}</span>`,
      className: 'ab-choice--picture',
      label: word
    }))
  };
}

function abShuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function abStart() {
  abIndex = 0;
  abScore = 0;
  abIntro.hidden = true;
  abResult.hidden = true;
  abGame.hidden = false;
  abRenderQuestion();
  abSpeakQuestion();
}

function abRenderQuestion() {
  const current = AB_QUESTIONS[abIndex];
  abMissed = false;
  abAnswered = false;
  abRound.textContent = `Round ${abIndex + 1} of ${AB_QUESTIONS.length}`;
  abScoreText.textContent = `Stars: ${abScore}`;
  abProgress.style.width = `${(abIndex / AB_QUESTIONS.length) * 100}%`;
  abCue.innerHTML = current.cue;
  abQuestion.textContent = current.prompt;
  abFeedback.textContent = '';
  abNext.hidden = true;
  abNext.textContent = abIndex === AB_QUESTIONS.length - 1 ? 'See my result →' : 'Next round →';
  abChoices.replaceChildren();

  abShuffle(current.choices).forEach((choice, choiceIndex) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `ab-choice ${choice.className}`;
    button.dataset.value = choice.value;
    button.setAttribute('aria-label', `Answer ${choiceIndex + 1}: ${choice.label}`);
    button.innerHTML = choice.html;
    button.addEventListener('click', () => abChoose(choice.value, button));
    abChoices.append(button);
  });
}

function abChoose(value, button) {
  if (abAnswered) return;
  const current = AB_QUESTIONS[abIndex];
  if (value !== current.answer) {
    abMissed = true;
    button.classList.add('is-wrong');
    button.disabled = true;
    abFeedback.textContent = 'Good try. Look carefully and choose again.';
    abSpeak('Good try. Look carefully and choose again.');
    return;
  }

  abAnswered = true;
  if (!abMissed) abScore += 1;
  abProgress.style.width = `${((abIndex + 1) / AB_QUESTIONS.length) * 100}%`;
  abScoreText.textContent = `Stars: ${abScore}`;
  abChoices.querySelectorAll('button').forEach((item) => { item.disabled = true; });
  button.classList.add('is-correct');
  abFeedback.textContent = current.success;
  abNext.hidden = false;
  abSpeak(current.success);
  abNext.focus();
}

function abNextQuestion() {
  abIndex += 1;
  if (abIndex < AB_QUESTIONS.length) {
    abRenderQuestion();
    abSpeakQuestion();
    return;
  }
  abShowResult();
}

function abShowResult() {
  const percentage = Math.round((abScore / AB_QUESTIONS.length) * 100);
  abGame.hidden = true;
  abResult.hidden = false;
  abResult.innerHTML = `
    <span class="eyebrow">Twelve rounds complete</span>
    <h2>${percentage >= 80 ? 'Brilliant letter work!' : 'A great first step!'}</h2>
    <p>You earned <strong>${abScore} of ${AB_QUESTIONS.length}</strong> stars on your first try.</p>
    <div class="ab-recap" aria-label="Letters and words practised">
      <article><span class="ab-recap__pair">Aa</span><strong>Apple · Axe</strong><span aria-hidden="true">🍎 🪓</span></article>
      <article><span class="ab-recap__pair ab-recap__pair--b">Bb</span><strong>Book · Bag</strong><span aria-hidden="true">📖 🎒</span></article>
    </div>
    <div class="control-row">
      <button class="button button--coral" id="ab-play-again" type="button">Play again</button>
      <button class="button button--light" id="ab-review" type="button">Review A and B</button>
      <a class="button button--light" href="/games.html">All games</a>
    </div>`;
  document.getElementById('ab-play-again').addEventListener('click', abStart);
  document.getElementById('ab-review').addEventListener('click', abShowIntro);
}

function abShowIntro() {
  abResult.hidden = true;
  abGame.hidden = true;
  abIntro.hidden = false;
  document.getElementById('ab-start').focus();
}

function abSpeakQuestion() {
  abSpeak(AB_QUESTIONS[abIndex].speech);
}

function abSpeak(text) {
  if (!('speechSynthesis' in window)) {
    abHear.disabled = true;
    abHear.title = 'Audio is not available in this browser';
    return;
  }
  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = 'en-GB';
  speech.rate = 0.78;
  speech.pitch = 1.04;
  speechSynthesis.speak(speech);
}

function abHandleKeydown(event) {
  if (abGame.hidden) return;
  if ((event.key === '1' || event.key === '2') && !abAnswered) {
    const button = abChoices.querySelectorAll('button')[Number(event.key) - 1];
    if (button && !button.disabled) {
      event.preventDefault();
      button.click();
    }
  }
  if (event.key === 'Enter' && abAnswered && !abNext.hidden) {
    event.preventDefault();
    abNext.click();
  }
}
