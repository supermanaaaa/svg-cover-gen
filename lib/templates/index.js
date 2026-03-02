/**
 * Template registry. Maps template names to their render modules.
 */

const cover = require('./cover');
const checklist = require('./checklist');
const comparison = require('./comparison');
const steps = require('./steps');
const quote = require('./quote');
const knowledge = require('./knowledge');

const templates = {
  cover,
  checklist,
  comparison,
  steps,
  quote,
  knowledge,
};

/** Get a template by name. */
function getTemplate(name) {
  const key = (name || '').toLowerCase().trim();
  if (!templates[key]) {
    throw new Error(`未知模板 "${name}"，可选: ${Object.keys(templates).join(', ')}`);
  }
  return templates[key];
}

/** List all available template names. */
function listTemplates() {
  return Object.keys(templates);
}

/** Get template info (name, default dimensions). */
function templateInfo() {
  return Object.entries(templates).map(([name, mod]) => ({
    name,
    defaultWidth: mod.defaultWidth,
    defaultHeight: mod.defaultHeight,
  }));
}

module.exports = { templates, getTemplate, listTemplates, templateInfo };
