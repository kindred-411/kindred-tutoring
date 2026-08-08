const modal = document.querySelector('#tutor-modal');
const form = document.querySelector('#match-form');
const humanModal = document.querySelector('#human-modal');
const humanForm = document.querySelector('#human-form');

document.querySelectorAll('[data-open-modal]').forEach((button) => {
  button.addEventListener('click', () => {
    form.hidden = false;
    modal.showModal();
  });
});

document.querySelectorAll('[data-open-human]').forEach((button) => {
  button.addEventListener('click', () => {
    humanForm.hidden = false;
    humanModal.querySelector('.success-message').hidden = true;
    humanModal.showModal();
  });
});

document.querySelectorAll('.modal-close').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close());
});

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const subject = document.querySelector('#study-subject').value;
  window.location.href = `study.html?subject=${encodeURIComponent(subject)}`;
});

humanForm.addEventListener('submit', (event) => {
  event.preventDefault();
  humanForm.hidden = true;
  humanModal.querySelector('.success-message').hidden = false;
});
