const { CATEGORIES, BUDGET_OPTIONS, SERVICES, TEAM, STUDIO_INFO } = require('../db/studioData');

function getStudioInfo(req, res) {
  res.json({
    categories: CATEGORIES,
    budgetOptions: BUDGET_OPTIONS,
    services: SERVICES,
    team: TEAM,
    studio: STUDIO_INFO,
  });
}

module.exports = { getStudioInfo };
