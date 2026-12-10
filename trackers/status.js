// Shared tracker outcome presentation and sorting.
function trackerOutcome(row) {
  return ['complete', 'failed'].includes(row.last_check_status) ? row.last_check_status : 'unknown';
}
function trackerStatusRank(row) {
  return {failed: 0, unknown: 1, complete: 2}[trackerOutcome(row)];
}
function renderTrackerStatus(td, row) {
  const outcome = trackerOutcome(row);
  const label = document.createElement('span');
  label.className = 'check-status ' + outcome;
  label.textContent = outcome[0].toUpperCase() + outcome.slice(1);
  td.append(label);
  if (row.last_check_reason) {
    const reason = document.createElement('div');
    reason.className = 'check-reason';
    reason.textContent = row.last_check_reason;
    td.append(reason);
  }
}
if (typeof module !== 'undefined') module.exports = {trackerOutcome, trackerStatusRank, renderTrackerStatus};
