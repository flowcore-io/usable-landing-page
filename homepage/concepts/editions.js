const languages = document.querySelector('.locales');
document.addEventListener('click', event => {
  if (!languages.contains(event.target)) languages.open = false;
  const trigger = event.target.closest('[data-open]');
  if (trigger) {
    const target = document.getElementById(trigger.dataset.open);
    if (trigger.closest('dialog')) trigger.closest('dialog').close();
    target.showModal();
    target.scrollTop = 0;
  }
  if (event.target.closest('[data-dismiss]')) event.target.closest('dialog').close();
  if (event.target.matches('dialog')) {
    const box = event.target.getBoundingClientRect();
    if(event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) event.target.close();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languages.open) {
    languages.open = false;
    languages.querySelector('summary').focus();
  }
});
