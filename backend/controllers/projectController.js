// --- backend/controllers/projectController.js ---
// Contains the logic for project and task management.
const Project = require('../models/Project');
const User = require('../models/User'); // New: Import User model

// @desc    Get all projects for the authenticated user
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id }).populate('user', 'name');
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
exports.createProject = async (req, res) => {
  const { name, description } = req.body;

  try {
    const project = new Project({
      name,
      description,
      user: req.user._id, // Assign the project to the authenticated user
      tasks: [],
      teamMembers: [req.user._id], // The creator is a team member by default
    });

    const createdProject = await project.save();
    res.status(201).json(createdProject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get a single project by ID (with tasks and members)
// @route   GET /api/projects/:id
// @access  Private
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('user', 'name')
      .populate('tasks.assignedTo', 'name')
      .populate('teamMembers', 'name email');

    if (project && project.user._id.toString() === req.user._id.toString()) {
      res.json(project);
    } else {
      res.status(404).json({ message: 'Project not found or unauthorized' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private
exports.updateProject = async (req, res) => {
  const { name, description } = req.body;

  try {
    const project = await Project.findById(req.params.id);

    if (project && project.user._id.toString() === req.user._id.toString()) {
      project.name = name || project.name;
      project.description = description || project.description;

      const updatedProject = await project.save();
      res.json(updatedProject);
    } else {
      res.status(404).json({ message: 'Project not found or unauthorized' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (project && project.user._id.toString() === req.user._id.toString()) {
      await Project.deleteOne({ _id: project._id });
      res.json({ message: 'Project removed' });
    } else {
      res.status(404).json({ message: 'Project not found or unauthorized' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a new task within a project
// @route   POST /api/projects/:projectId/tasks
// @access  Private
exports.createTask = async (req, res) => {
  const { title, description, status, dueDate, assignedTo } = req.body;

  try {
    const project = await Project.findById(req.params.projectId);

    if (project && project.user._id.toString() === req.user._id.toString()) {
      const newTask = {
        title,
        description,
        status,
        dueDate,
        assignedTo,
      };
      project.tasks.push(newTask);
      await project.save();
      res.status(201).json(project.tasks[project.tasks.length - 1]);
    } else {
      res.status(404).json({ message: 'Project not found or unauthorized' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a task within a project
// @route   PUT /api/projects/:projectId/tasks/:taskId
// @access  Private
exports.updateTask = async (req, res) => {
  const { title, description, status, dueDate, assignedTo } = req.body;

  try {
    const project = await Project.findById(req.params.projectId);

    if (project && project.user._id.toString() === req.user._id.toString()) {
      const task = project.tasks.id(req.params.taskId);

      if (task) {
        task.title = title || task.title;
        task.description = description || task.description;
        task.status = status || task.status;
        task.dueDate = dueDate || task.dueDate;
        task.assignedTo = assignedTo || task.assignedTo;

        await project.save();
        res.json(task);
      } else {
        res.status(404).json({ message: 'Task not found' });
      }
    } else {
      res.status(404).json({ message: 'Project not found or unauthorized' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a task within a project
// @route   DELETE /api/projects/:projectId/tasks/:taskId
// @access  Private
exports.deleteTask = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (project && project.user._id.toString() === req.user._id.toString()) {
      project.tasks = project.tasks.filter(
        (task) => task._id.toString() !== req.params.taskId.toString()
      );
      await project.save();
      res.json({ message: 'Task removed' });
    } else {
      res.status(404).json({ message: 'Project not found or unauthorized' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// New: @desc    Add a team member to a project
// @route   POST /api/projects/:id/team-member
// @access  Private
exports.addTeamMember = async (req, res) => {
  const { email } = req.body;

  try {
    const project = await Project.findById(req.params.id);

    if (!project || project.user._id.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Project not found or unauthorized' });
    }

    const newMember = await User.findOne({ email });

    if (!newMember) {
      return res.status(404).json({ message: 'User with that email not found' });
    }

    // Check if user is already a member
    if (project.teamMembers.includes(newMember._id)) {
      return res.status(400).json({ message: 'User is already a team member' });
    }

    project.teamMembers.push(newMember._id);
    await project.save();
    res.status(200).json({ message: `${newMember.name} added to the team successfully` });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
