// --- backend/routes/projectRoutes.js ---
// Defines API routes for project and task management.
const express = require('express');
const {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  createTask,
  updateTask,
  deleteTask,
  addTeamMember, // New: Import the new controller function
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Project routes (protected)
router.route('/')
  .get(protect, getProjects)
  .post(protect, createProject);

router.route('/:id')
  .get(protect, getProjectById)
  .put(protect, updateProject)
  .delete(protect, deleteProject);

// New: Route to add a new team member
router.route('/:id/team-member')
  .post(protect, addTeamMember);

// Task routes (nested under projects, protected)
router.route('/:projectId/tasks')
  .post(protect, createTask);

router.route('/:projectId/tasks/:taskId')
  .put(protect, updateTask)
  .delete(protect, deleteTask);

module.exports = router;