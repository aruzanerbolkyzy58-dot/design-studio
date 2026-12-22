const asyncHandler = require('../utils/asyncHandler');
const projectService = require('../services/projectService');

const getProjects = asyncHandler(async (req, res) => {
  const result = await projectService.listProjects(req.query);
  res.json(result);
});

const getProjectBySlug = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectBySlug(req.params.slug);
  res.json(project);
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await projectService.getCategoriesWithCounts();
  res.json(categories);
});

const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.body || {});
  res.status(201).json(project);
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.body || {});
  res.json(project);
});

const deleteProject = asyncHandler(async (req, res) => {
  const result = await projectService.deleteProject(req.params.id);
  res.json(result);
});

module.exports = {
  getProjects,
  getProjectBySlug,
  getCategories,
  createProject,
  updateProject,
  deleteProject,
};
