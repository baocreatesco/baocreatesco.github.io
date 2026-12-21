// One layer is lifted at a time; tapping a layer in the picture or its name in the list does the same thing.
const gap = 46, lift = 34;
const order = ['domain', 'hosting', 'code', 'content', 'design'];
const slabs = [...document.querySelectorAll('.slab')];
const buttons = [...document.querySelectorAll('.row button')];

function pick(name) {
  const at = order.indexOf(name);
  slabs.forEach((slab) => {
    const i = order.indexOf(slab.dataset.l);
    // Everything above the chosen layer moves up, so the chosen one can be seen.
    const z = (i - 2) * gap + (i > at ? lift : 0) - (i < at ? lift / 3 : 0);
    slab.style.setProperty('--z', z);
    slab.classList.toggle('off', i > at);
  });
  buttons.forEach((button) => {
    const on = button.dataset.l === name;
    button.setAttribute('aria-expanded', on);
    button.closest('.row').classList.toggle('on', on);
  });
}

buttons.forEach((button) => button.addEventListener('click', () => {
  pick(button.dataset.l);
  // Keep the opened text clear of the picture, which sticks to the top on phones.
  setTimeout(() => button.closest('.row').scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 360);
}));
slabs.forEach((slab) => slab.addEventListener('click', () => pick(slab.dataset.l)));
pick('design');
