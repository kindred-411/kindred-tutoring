const params = new URLSearchParams(window.location.search);
const subject = params.get('subject') || 'Math';
const profiles = {
  Math: ['Newton', 'Mathematics guide', '∑'],
  Humanities: ['Quill', 'Humanities guide', '✎'],
  Science: ['Nova', 'Science guide', '⌘'],
  'Test prep': ['Pace', 'Test-prep guide', '✦'],
  'Something else': ['Scout', 'Learning guide', '✦']
};
const [name, role, icon] = profiles[subject] || profiles.Math;
document.querySelector('#bot-name').textContent = name;
document.querySelector('#bot-subject').textContent = role;
document.querySelectorAll('.bot-mark, .mini-bot').forEach((mark) => mark.textContent = icon);

document.querySelectorAll('[data-answer]').forEach((button) => button.addEventListener('click', () => {
  document.querySelector('.answer-feedback').textContent = button.dataset.answer;
}));
document.querySelector('#hint-button').addEventListener('click', () => {
  document.querySelector('#explanation-steps').insertAdjacentHTML('beforeend', '<div class="explanation-step"><b>✦</b><p><strong>Hint:</strong> Look for the operation closest to the variable. Undo that operation first.</p></div>');
});
const randomProblem = () => {
  const multiplier = Math.floor(Math.random() * 7) + 2;
  const addend = Math.floor(Math.random() * 15) + 2;
  const solution = Math.floor(Math.random() * 10) + 2;
  const total = multiplier * solution + addend;
  const choices = [addend, multiplier, total].sort(() => Math.random() - 0.5);
  document.querySelector('#problem-text').innerHTML = `Solve for <em>x</em>: &nbsp; ${multiplier}<em>x</em> + ${addend} = ${total}`;
  document.querySelector('#bot-prompt').innerHTML = `Let’s take it one step at a time. What number is being added to ${multiplier}<em>x</em>?`;
  document.querySelector('#answers').innerHTML = choices.map((choice) => `<button data-answer="${choice === addend ? `Exactly. Subtract ${addend} from both sides to begin.` : 'Not quite — focus on the number being added to the variable term.'}">${choice}</button>`).join('');
  document.querySelector('.answer-feedback').textContent = '';
  document.querySelectorAll('[data-answer]').forEach((button) => button.addEventListener('click', () => {
    document.querySelector('.answer-feedback').textContent = button.dataset.answer;
  }));
};
document.querySelector('#new-problem').addEventListener('click', randomProblem);
const explainQuestion = () => {
  const input = document.querySelector('#question-input');
  const question = input.value.trim();
  if (!question) return;
  const equation = question.match(/(\d+)\s*x\s*([+-])\s*(\d+)\s*=\s*(\d+)/i);
  const arithmetic = question.toLowerCase().replace(/divided by/g, '/').match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
  const steps = arithmetic
    ? (() => {
        const [, first, dividend, divisor] = arithmetic;
        const divided = Number(dividend) / Number(divisor);
        const answer = Number(first) + divided;
        return [
          { title: 'Look for division first', text: `The expression is ${first} + ${dividend} ÷ ${divisor}. Division comes before addition in the order of operations, so do ${dividend} ÷ ${divisor} before adding anything.`, change: `Keep the ${first} the same and solve ${dividend} ÷ ${divisor} first.` },
          { title: 'Divide', text: `${dividend} ÷ ${divisor} = ${divided}. Replace only that part of the expression with ${divided}.`, change: `${first} + ${dividend} ÷ ${divisor}  →  ${first} + ${divided}` },
          { title: 'Add the remaining numbers', text: `Now there is only addition left: ${first} + ${divided}. Add these two numbers together.`, change: `${first} + ${divided}  →  ${answer}` }
        ];
      })()
    : equation
    ? (() => {
        const [, coefficient, operation, constant, total] = equation;
        const inverse = operation === '+' ? 'subtract' : 'add';
        const changedTotal = operation === '+' ? Number(total) - Number(constant) : Number(total) + Number(constant);
        return [
          { title: 'Find the extra number', text: `The variable term is ${coefficient}x. The ${operation === '+' ? '+' : '−'} ${constant} is the extra part we need to remove before x can be alone.`, change: `Nothing changes yet — we are choosing the first move.` },
          { title: `Undo the ${operation === '+' ? 'addition' : 'subtraction'}`, text: `Use the opposite operation: ${inverse} ${constant}. To keep the equation balanced, do this to both sides, not just one side.`, change: `${coefficient}x ${operation} ${constant} = ${total}  →  ${coefficient}x = ${changedTotal}` },
          { title: 'Isolate x', text: `x is still being multiplied by ${coefficient}. Undo multiplication by dividing both sides by ${coefficient}.`, change: `${coefficient}x = ${changedTotal}  →  x = ${changedTotal} ÷ ${coefficient}` },
          { title: 'Check your answer', text: `Calculate ${changedTotal} ÷ ${coefficient}, then substitute that value back into the original equation. If both sides match, your answer works.`, change: `You now have x by itself — the equation is solved.` }
        ];
      })()
    : [
        { title: 'Name the goal', text: 'First, identify exactly what the problem is asking you to find, explain, or compare. This tells us where the answer needs to end up.', change: 'Turn the question into one clear goal before doing any work.' },
        { title: 'Pull out the important information', text: 'Underline the facts, values, or key terms that directly connect to the goal. Leave out details that do not affect the next move.', change: 'Organize the information into only what you need.' },
        { title: 'Choose one small first move', text: 'Use the rule, definition, or method that fits the information you selected. Do only that first move, then pause to see what changed.', change: 'The original problem becomes a smaller, more manageable problem.' },
        { title: 'Check the result', text: 'Ask whether your result makes sense in the context of the question. If it does, explain why; if not, revisit the first move.', change: 'Confirm that your answer actually addresses the original goal.' }
      ];
  const finalAnswer = arithmetic
    ? (() => {
        const [, first, dividend, divisor] = arithmetic;
        const answer = Number(first) + Number(dividend) / Number(divisor);
        return `Final answer: ${Number.isInteger(answer) ? answer : answer.toFixed(2)}`;
      })()
    : equation
    ? (() => {
        const [, coefficient, operation, constant, total] = equation;
        const changedTotal = operation === '+' ? Number(total) - Number(constant) : Number(total) + Number(constant);
        const value = changedTotal / Number(coefficient);
        return `Final answer: x = ${Number.isInteger(value) ? value : value.toFixed(2)}`;
      })()
    : 'Final answer: use the final check to state your result in a complete sentence.';
  document.querySelector('#student-question').textContent = `“${question}”`;
  document.querySelector('#explanation-steps').innerHTML = steps.map((step, index) => `<div class="explanation-step"><b>${index + 1}</b><div><strong>Step ${index + 1}: ${step.title}</strong><p>${step.text}</p><code>What changes: ${step.change}</code></div></div>`).join('');
  document.querySelector('#explanation-steps').insertAdjacentHTML('beforeend', `<div class="final-answer">✓ <strong>${finalAnswer}</strong><span>Check it by substituting the value back into the original problem.</span></div>`);
  document.querySelector('#explanation-card').hidden = false;
  document.querySelector('.question-response').textContent = 'I’ve broken this into a few manageable steps below.';
  input.value = '';
  document.querySelector('#explanation-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};
document.querySelector('#ask-button').addEventListener('click', explainQuestion);
document.querySelector('#question-input').addEventListener('keydown', (event) => { if (event.key === 'Enter') explainQuestion(); });
document.querySelectorAll('[data-question]').forEach((button) => button.addEventListener('click', () => {
  document.querySelector('#question-input').value = button.dataset.question;
  explainQuestion();
}));
document.querySelector('#continue-button').addEventListener('click', () => {
  document.querySelector('#explanation-steps').insertAdjacentHTML('beforeend', '<div class="explanation-step"><b>✓</b><p><strong>Nice work.</strong> Try saying the next operation out loud before you do it — this helps the method stick.</p></div>');
});
const modal = document.querySelector('#human-modal');
document.querySelector('#open-human').addEventListener('click', () => modal.showModal());
document.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', (event) => { if (event.target === modal) modal.close(); });
document.querySelector('#human-form').addEventListener('submit', (event) => { event.preventDefault(); event.currentTarget.hidden = true; modal.querySelector('.success-message').hidden = false; });
