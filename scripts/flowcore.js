// Replay the booking locally. Selecting an earlier event never changes its history.
const events = [...document.querySelectorAll('.replay button')];
events.forEach((button, index) => {
  button.addEventListener('click', () => {
    const seats = events.slice(0, index + 1).reduce((total, event) => total + Number(event.dataset.change), 0);
    events.forEach(event => event.setAttribute('aria-pressed', String(event === button)));
    const time = button.querySelector('time').textContent;
    document.querySelector('.replay output').value = 'At ' + time + ' · ' + seats + (seats === 1 ? ' seat' : ' seats') + ' reserved';
  });
});
