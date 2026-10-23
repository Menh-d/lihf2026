/* Fullscreen sheets belong above the page, outside section stacking contexts. */
document.addEventListener('DOMContentLoaded', () => {
  for (const id of ['activity-detail-modal', 'benefits-matrix-modal', 'floorplan-fullscreen-modal']) {
    const modal = document.getElementById(id);
    if (modal) document.body.append(modal);
  }
});
