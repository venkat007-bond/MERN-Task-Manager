// --- frontend/src/App.jsx ---
import React, { useState, useEffect, createContext, useContext } from 'react';
import axios from 'axios';


// --- Context for global state (Auth and Project Data) ---
const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  const API_URL = 'http://localhost:5000/api';
  const authAxios = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' },
  });

  useEffect(() => {
    authAxios.defaults.headers.Authorization = token ? `Bearer ${token}` : '';
  }, [token]);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (token) {
        try {
          setLoading(true);
          const res = await authAxios.get('/users/profile');
          setUser(res.data);
        } catch (error) {
          logout();
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    fetchUserProfile();
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/users/login`, { email, password });
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data);
      return true;
    } catch (error) {
      console.error('Login error:', error.response?.data?.message || error.message);
      return false;
    }
  };

  const register = async (name, email, password) => {
    try {
      const res = await axios.post(`${API_URL}/users/register`, { name, email, password });
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data);
      return true;
    } catch (error) {
      console.error('Registration error:', error.response?.data?.message || error.message);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, authAxios, API_URL }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Components ---

const Header = ({ navigate }) => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="bg-gray-800 text-white p-4 shadow-md rounded-b-lg">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold cursor-pointer" onClick={() => navigate('home')}>
          TaskMaster
        </h1>
        <nav className="flex items-center space-x-4">
          {user ? (
            <>
              <button onClick={() => navigate('dashboard')} className="px-3 py-2 rounded-md hover:bg-gray-700 transition duration-300"> Dashboard </button>
              <button onClick={() => navigate('projects')} className="px-3 py-2 rounded-md hover:bg-gray-700 transition duration-300"> My Projects </button>
              <button onClick={logout} className="bg-red-500 px-4 py-2 rounded-md hover:bg-red-600 transition duration-300"> Logout ({user.name}) </button>
            </>
          ) : (
            <>
              <button onClick={() => navigate('login')} className="px-3 py-2 rounded-md hover:bg-gray-700 transition duration-300"> Login </button>
              <button onClick={() => navigate('register')} className="bg-blue-500 px-4 py-2 rounded-md hover:bg-blue-600 transition duration-300"> Register </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white p-4 mt-8 shadow-md rounded-t-lg">
      <div className="container mx-auto text-center">
        &copy; {new Date().getFullYear()} TaskMaster. All rights reserved.
      </div>
    </footer>
  );
};

// --- Pages ---

const HomePage = ({ navigate }) => {
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) navigate('dashboard');
  }, [user, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-160px)] p-4 text-center">
      <h1 className="text-5xl font-extrabold text-gray-800 mb-6"> Welcome to TaskMaster! </h1>
      <p className="text-xl text-gray-600 mb-8 max-w-2xl"> Organize your projects and tasks efficiently. </p>
      <button
        onClick={() => navigate('register')}
        className="bg-green-500 text-white px-8 py-4 text-lg font-semibold rounded-lg shadow-lg hover:bg-green-600 transition duration-300 transform hover:scale-105"
      > Get Started </button>
    </div>
  );
};

const LoginPage = ({ navigate }) => {
  const { login, user } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('dashboard');
  }, [user, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const success = await login(email, password);
    setLoading(false);
    if (!success) setError('Invalid email or password.');
  };

  return (
    <div className="flex items-center justify-center p-4 min-h-[calc(100vh-160px)]">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Login</h2>
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form onSubmit={submitHandler} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email"> Email Address </label>
            <input type="email" id="email" className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password"> Password </label>
            <input type="password" id="password" className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg w-full transition duration-300 transform hover:scale-105" disabled={loading}>
            {loading ? 'Logging In...' : 'Login'}
          </button>
        </form>
        <p className="text-center text-gray-600 text-sm mt-6"> Don't have an account?{' '}
          <button onClick={() => navigate('register')} className="text-blue-600 hover:underline font-semibold"> Register here </button>
        </p>
      </div>
    </div>
  );
};

const RegisterPage = ({ navigate }) => {
  const { register, user } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('dashboard');
  }, [user, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const success = await register(name, email, password);
    setLoading(false);
    if (!success) setError('User with this email already exists or registration failed.');
  };

  return (
    <div className="flex items-center justify-center p-4 min-h-[calc(100vh-160px)]">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Register</h2>
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        <form onSubmit={submitHandler} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name"> Name </label>
            <input type="text" id="name" className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email"> Email Address </label>
            <input type="email" id="email" className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password"> Password </label>
            <input type="password" id="password" className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg w-full transition duration-300 transform hover:scale-105" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="text-center text-gray-600 text-sm mt-6"> Already have an account?{' '}
          <button onClick={() => navigate('login')} className="text-green-600 hover:underline font-semibold"> Login here </button>
        </p>
      </div>
    </div>
  );
};

const Dashboard = ({ navigate }) => {
  const { user, loading, authAxios } = useContext(AuthContext);
  const [projectCount, setProjectCount] = useState(0);

  useEffect(() => {
    if (user) {
      const fetchProjectCount = async () => {
        try {
          const res = await authAxios.get('/projects');
          setProjectCount(res.data.length);
        } catch (error) {
          console.error('Error fetching project count:', error);
        }
      };
      fetchProjectCount();
    }
  }, [user, authAxios]);

  if (loading) return <div className="text-center p-8">Loading...</div>;
  if (!user) {
    useEffect(() => { navigate('login'); }, [navigate]);
    return null;
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-160px)] p-8">
      <div className="bg-white p-8 rounded-lg shadow-xl text-center w-full max-w-xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Welcome, {user.name}!</h2>
        <p className="text-lg text-gray-600 mb-4">This is your personalized dashboard.</p>
        <div className="mt-8">
          <p className="text-5xl font-extrabold text-blue-600">{projectCount}</p>
          <p className="text-gray-500 text-sm mt-2">Total Projects</p>
        </div>
        <div className="mt-8 flex justify-center space-x-4">
          <button onClick={() => navigate('projects')} className="bg-blue-500 text-white px-5 py-2 rounded-md hover:bg-blue-600 transition duration-300">
            View All Projects
          </button>
          <button onClick={() => navigate('create-project')} className="bg-purple-500 text-white px-5 py-2 rounded-md hover:bg-purple-600 transition duration-300">
            Create New Project
          </button>
        </div>
      </div>
    </div>
  );
};


const ProjectCard = ({ project, navigate }) => {
    return (
        <div onClick={() => navigate('project', project._id)} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition duration-300 cursor-pointer">
            <h3 className="text-xl font-semibold text-gray-800">{project.name}</h3>
            <p className="text-gray-600 mt-2 line-clamp-2">{project.description}</p>
            <p className="text-sm text-gray-400 mt-4">Tasks: {project.tasks.length}</p>
        </div>
    );
};

const ProjectList = ({ navigate }) => {
  const { user, loading, authAxios } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);

  const fetchProjects = async () => {
    if (user) {
      try {
        setProjectsLoading(true);
        const res = await authAxios.get('/projects');
        setProjects(res.data);
      } catch (error) {
        console.error('Failed to fetch projects', error);
      } finally {
        setProjectsLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [user, authAxios]);

  if (loading || projectsLoading) return <div className="text-center p-8">Loading...</div>;
  if (!user) {
    useEffect(() => { navigate('login'); }, [navigate]);
    return null;
  }

  return (
    <div className="container mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">My Projects</h2>
        <button
          onClick={() => navigate('create-project')}
          className="bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 transition duration-300"
        >
          Create New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="text-center text-gray-600 text-xl mt-10">You have no projects. Click "Create New Project" to get started!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(project => (
            <ProjectCard key={project._id} project={project} navigate={navigate} />
          ))}
        </div>
      )}
    </div>
  );
};


const CreateProjectPage = ({ navigate }) => {
    const { user, loading, authAxios } = useContext(AuthContext);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [createLoading, setCreateLoading] = useState(false);

    const handleCreateProject = async (e) => {
      e.preventDefault();
      setError('');
      setCreateLoading(true);
      try {
        await authAxios.post('/projects', { name, description });
        navigate('projects');
      } catch (error) {
        setError('Failed to create project. Please try again.');
        console.error('Create project error:', error);
      } finally {
        setCreateLoading(false);
      }
    };

    if (loading) return <div className="text-center p-8">Loading...</div>;
    if (!user) {
      useEffect(() => { navigate('login'); }, [navigate]);
      return null;
    }

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-160px)] p-4">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg">
                <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Create New Project</h2>
                {error && <p className="text-red-500 text-center mb-4">{error}</p>}
                <form onSubmit={handleCreateProject} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="projectName">Project Name</label>
                        <input
                            type="text"
                            id="projectName"
                            className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-purple-500"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="projectDescription">Description (Optional)</label>
                        <textarea
                            id="projectDescription"
                            rows="4"
                            className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-purple-500"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        ></textarea>
                    </div>
                    <button
                        type="submit"
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg w-full transition duration-300"
                        disabled={createLoading}
                    >
                        {createLoading ? 'Creating...' : 'Create Project'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('projects')}
                        className="bg-gray-400 hover:bg-gray-500 text-white font-bold py-3 px-6 rounded-lg w-full transition duration-300 mt-2"
                    >
                        Cancel
                    </button>
                </form>
            </div>
        </div>
    );
};

const TeamPage = ({ navigate, projectId }) => {
    const { user, loading, authAxios } = useContext(AuthContext);
    const [project, setProject] = useState(null);
    const [projectLoading, setProjectLoading] = useState(true);
    const [tasksByMember, setTasksByMember] = useState({});
    const [newMemberEmail, setNewMemberEmail] = useState('');
    const [addMemberLoading, setAddMemberLoading] = useState(false);
    const [addMemberError, setAddMemberError] = useState('');
    const [addMemberSuccess, setAddMemberSuccess] = useState('');

    const fetchProjectDetails = async () => {
        if (user && projectId) {
            try {
                setProjectLoading(true);
                const res = await authAxios.get(`/projects/${projectId}`);
                setProject(res.data);

                // Group tasks by assigned member
                const tasksGrouped = {};
                res.data.teamMembers.forEach(member => {
                    const assignedTasks = res.data.tasks.filter(task => task.assignedTo && task.assignedTo._id === member._id);
                    tasksGrouped[member._id] = {
                        member,
                        tasks: assignedTasks,
                    };
                });
                
                // Handle unassigned tasks
                const unassignedTasks = res.data.tasks.filter(task => !task.assignedTo);
                tasksGrouped['unassigned'] = {
                    member: { name: 'Unassigned', email: 'N/A' },
                    tasks: unassignedTasks,
                };
                
                setTasksByMember(tasksGrouped);
            } catch (error) {
                console.error('Failed to fetch project details:', error);
            } finally {
                setProjectLoading(false);
            }
        }
    };

    useEffect(() => {
        fetchProjectDetails();
    }, [user, projectId]);
    
    const handleAddMember = async (e) => {
        e.preventDefault();
        setAddMemberError('');
        setAddMemberSuccess('');
        setAddMemberLoading(true);
        try {
            await authAxios.post(`/projects/${projectId}/team-member`, { email: newMemberEmail });
            setAddMemberSuccess(`Member with email "${newMemberEmail}" added successfully!`);
            setNewMemberEmail('');
            fetchProjectDetails(); // Refresh the page to show the new member
        } catch (error) {
            setAddMemberError(error.response?.data?.message || 'Failed to add member.');
            console.error('Add member error:', error);
        } finally {
            setAddMemberLoading(false);
        }
    };

    if (loading || projectLoading) return <div className="text-center p-8">Loading...</div>;
    if (!user || !project) {
        useEffect(() => { navigate('login'); }, [navigate]);
        return null;
    }

    return (
        <div className="container mx-auto p-8">
            <button onClick={() => navigate('project', project._id)} className="text-blue-600 mb-6 flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Back to Project</span>
            </button>
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Team for {project.name}</h2>
            <p className="text-gray-600 text-lg mb-8">View and manage tasks assigned to each team member.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.values(tasksByMember).map(item => (
                    <div key={item.member._id || 'unassigned'} className="bg-white p-6 rounded-lg shadow-md">
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">{item.member.name}</h3>
                        <p className="text-sm text-gray-500">{item.member.email}</p>
                        <p className="mt-4 text-gray-700 font-bold">Total Tasks: {item.tasks.length}</p>
                        <ul className="mt-4 space-y-2">
                            {item.tasks.map(task => (
                                <li key={task._id} className="bg-gray-100 p-3 rounded-md text-sm">
                                    <span className="font-semibold">{task.title}</span> - <span className={`font-bold ${task.status === 'Done' ? 'text-green-600' : 'text-yellow-600'}`}>{task.status}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="mt-8 bg-white p-6 rounded-lg shadow-md w-full max-w-lg">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Add a New Team Member</h3>
                {addMemberError && <p className="text-red-500 mb-4 text-center">{addMemberError}</p>}
                {addMemberSuccess && <p className="text-green-500 mb-4 text-center">{addMemberSuccess}</p>}
                <form onSubmit={handleAddMember} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="memberEmail">Member Email</label>
                        <input
                            type="email"
                            id="memberEmail"
                            className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={newMemberEmail}
                            onChange={(e) => setNewMemberEmail(e.target.value)}
                            placeholder="team.member@example.com"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg w-full transition duration-300"
                        disabled={addMemberLoading}
                    >
                        {addMemberLoading ? 'Adding...' : 'Add Member'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const ProjectDetailsPage = ({ navigate, projectId }) => {
    const { user, loading, authAxios } = useContext(AuthContext);
    const [project, setProject] = useState(null);
    const [projectLoading, setProjectLoading] = useState(true);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [createTaskLoading, setCreateTaskLoading] = useState(false);
    const [createTaskError, setCreateTaskError] = useState('');

    const fetchProjectDetails = async () => {
        if (user && projectId) {
            try {
                setProjectLoading(true);
                const res = await authAxios.get(`/projects/${projectId}`);
                setProject(res.data);
            } catch (error) {
                console.error('Failed to fetch project details:', error);
            } finally {
                setProjectLoading(false);
            }
        }
    };

    useEffect(() => {
        fetchProjectDetails();
    }, [user, projectId]);

    const handleCreateTask = async (e) => {
      e.preventDefault();
      setCreateTaskError('');
      setCreateTaskLoading(true);
      try {
        await authAxios.post(`/projects/${projectId}/tasks`, { title: newTaskTitle });
        setNewTaskTitle('');
        fetchProjectDetails(); // Refresh the project details to show the new task
      } catch (error) {
        setCreateTaskError('Failed to create task.');
        console.error('Create task error:', error);
      } finally {
        setCreateTaskLoading(false);
      }
    };

    const handleUpdateTaskStatus = async (taskId, newStatus) => {
      try {
        await authAxios.put(`/projects/${projectId}/tasks/${taskId}`, { status: newStatus });
        fetchProjectDetails();
      } catch (error) {
        console.error('Failed to update task status:', error);
      }
    };
    
    // Calculate project completion percentage
    const completedTasks = project ? project.tasks.filter(t => t.status === 'Done').length : 0;
    const totalTasks = project ? project.tasks.length : 0;
    const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const progressStrokeDashoffset = 283 - (283 * completionPercentage) / 100;
    
    if (loading || projectLoading) return <div className="text-center p-8">Loading...</div>;
    if (!user || !project) {
        useEffect(() => { navigate('login'); }, [navigate]);
        return null;
    }

    return (
        <div className="container mx-auto p-8">
            <button onClick={() => navigate('projects')} className="text-blue-600 mb-6 flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Back to Projects</span>
            </button>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-4xl font-bold text-gray-800">{project.name}</h2>
                <button onClick={() => navigate('team', project._id)} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition duration-300">
                    View Team
                </button>
            </div>
            <p className="text-gray-600 text-lg mb-8">{project.description}</p>
            
            <div className="flex items-center justify-between mb-8 p-6 bg-white rounded-lg shadow-md">
                <div className="relative w-28 h-28">
                    <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle className="text-gray-200 stroke-current" strokeWidth="10" cx="50" cy="50" r="45" fill="transparent"></circle>
                        <circle
                            className="text-green-500 progress-ring__circle stroke-current"
                            strokeWidth="10"
                            strokeLinecap="round"
                            cx="50"
                            cy="50"
                            r="45"
                            fill="transparent"
                            strokeDasharray="283"
                            strokeDashoffset={progressStrokeDashoffset}
                            style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
                        ></circle>
                        <text x="50" y="50" textAnchor="middle" dominantBaseline="central" className="text-2xl font-bold text-gray-800">{completionPercentage}%</text>
                    </svg>
                </div>
                <div className="flex-grow ml-8">
                    <p className="text-lg text-gray-600">You've completed <span className="font-bold text-green-500">{completedTasks}</span> of your <span className="font-bold">{totalTasks}</span> tasks.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-100 p-6 rounded-lg shadow-md">
                    <h3 className="text-2xl font-bold mb-4 text-gray-700">To Do</h3>
                    {project.tasks.filter(t => t.status === 'To Do').map(task => (
                        <div key={task._id} className="bg-white p-4 rounded-lg shadow-sm mb-3">
                            <h4 className="font-semibold">{task.title}</h4>
                            <p className="text-sm text-gray-500 line-clamp-2 mt-1">{task.description}</p>
                            <button onClick={() => handleUpdateTaskStatus(task._id, 'In Progress')} className="mt-2 text-blue-500 text-sm">Move to In Progress</button>
                        </div>
                    ))}
                </div>
                <div className="bg-gray-100 p-6 rounded-lg shadow-md">
                    <h3 className="text-2xl font-bold mb-4 text-gray-700">In Progress</h3>
                    {project.tasks.filter(t => t.status === 'In Progress').map(task => (
                        <div key={task._id} className="bg-white p-4 rounded-lg shadow-sm mb-3">
                             <h4 className="font-semibold">{task.title}</h4>
                            <p className="text-sm text-gray-500 line-clamp-2 mt-1">{task.description}</p>
                            <button onClick={() => handleUpdateTaskStatus(task._id, 'Done')} className="mt-2 text-green-500 text-sm">Move to Done</button>
                        </div>
                    ))}
                </div>
                <div className="bg-gray-100 p-6 rounded-lg shadow-md">
                    <h3 className="text-2xl font-bold mb-4 text-gray-700">Done</h3>
                    {project.tasks.filter(t => t.status === 'Done').map(task => (
                        <div key={task._id} className="bg-white p-4 rounded-lg shadow-sm mb-3">
                            <h4 className="font-semibold">{task.title}</h4>
                            <p className="text-sm text-gray-500 line-clamp-2 mt-1">{task.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Add a New Task</h3>
                {createTaskError && <p className="text-red-500 mb-4">{createTaskError}</p>}
                <form onSubmit={handleCreateTask} className="flex space-x-4">
                    <input
                        type="text"
                        placeholder="New task title"
                        className="flex-grow shadow appearance-none border rounded-lg py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        required
                    />
                    <button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300"
                        disabled={createTaskLoading}
                    >
                        {createTaskLoading ? 'Adding...' : 'Add Task'}
                    </button>
                </form>
            </div>
        </div>
    );
};

// --- Main App Component ---
const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [currentProjectId, setCurrentProjectId] = useState(null);

  const navigate = (page, projectId = null) => {
    setCurrentPage(page);
    setCurrentProjectId(projectId);
  };

  const { user, loading } = useContext(AuthContext);

  const renderPage = () => {
    if (loading) return <div className="text-center p-8">Loading...</div>;

    switch (currentPage) {
      case 'home': return <HomePage navigate={navigate} />;
      case 'login': return <LoginPage navigate={navigate} />;
      case 'register': return <RegisterPage navigate={navigate} />;
      case 'dashboard': return user ? <Dashboard navigate={navigate} /> : <LoginPage navigate={navigate} />;
      case 'projects': return user ? <ProjectList navigate={navigate} /> : <LoginPage navigate={navigate} />;
      case 'create-project': return user ? <CreateProjectPage navigate={navigate} /> : <LoginPage navigate={navigate} />;
      case 'project': return user && currentProjectId ? <ProjectDetailsPage navigate={navigate} projectId={currentProjectId} /> : <LoginPage navigate={navigate} />;
      case 'team': return user && currentProjectId ? <TeamPage navigate={navigate} projectId={currentProjectId} /> : <LoginPage navigate={navigate} />;
      default: return <HomePage navigate={navigate} />;
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        body { font-family: 'Inter', sans-serif; background-color: #f3f4f6; }
      `}</style>
      <div className="flex flex-col min-h-screen">
        <Header navigate={navigate} />
        <main className="flex-grow">
          {renderPage()}
        </main>
        <Footer />
      </div>
    </>
  );
};

export default function AppWrapper() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}