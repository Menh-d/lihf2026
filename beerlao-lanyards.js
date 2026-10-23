/* The same finite opposing ribbon entrance used by the LIHF Home. */
(() => {
  const bands = document.querySelector('.beer-lanyards');
  if (!bands) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let animations = [];
  function play() {
    animations.forEach(animation => animation.cancel()); animations = [];
    if (reduced.matches) return;
    bands.querySelectorAll('.beer-lanyard').forEach((lane, index) => {
      animations.push(lane.animate(
        [{ transform: `translateX(${index ? 110 : -110}vw)` }, { transform: 'translateX(0)' }],
        { duration: 650, delay: 100 + index * 130, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
      ));
      lane.querySelectorAll('.beer-lanyard-unit').forEach((unit, i) => {
        animations.push(unit.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 230, delay: 300 + index * 160 + i * 50, easing: 'ease-out', fill: 'backwards' }
        ));
      });
    });
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      animations.forEach(animation => animation.cancel()); animations = [];
    }
  });
  play();
})();
