/**
 * Mock AI-driven priority score for production orders.
 * Higher quantity and nearer due dates yield higher priority.
 *
 * Formula:
 *   quantityWeight = min(quantity / 10, 50)   // caps at 50
 *   urgencyWeight  = max(0, 50 - daysUntilDue) // closer due date → higher
 *   priorityScore  = quantityWeight + urgencyWeight  // 0–100 scale
 */
function computePriorityScore(quantity, dueDate) {
  const qty = Number(quantity);
  const due = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  const msPerDay = 24 * 60 * 60 * 1000;
  const daysUntilDue = Math.ceil((due - today) / msPerDay);

  const quantityWeight = Math.min(qty / 10, 50);
  const urgencyWeight = Math.max(0, 50 - daysUntilDue);

  return Math.round((quantityWeight + urgencyWeight) * 100) / 100;
}

module.exports = { computePriorityScore };
