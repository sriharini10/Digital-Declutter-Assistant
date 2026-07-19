import { sampleFiles } from '../data/sampleFiles';

// Helper to initialize LocalStorage database
const initializeDB = () => {
  if (!localStorage.getItem('declutter_files')) {
    localStorage.setItem('declutter_files', JSON.stringify(sampleFiles));
  }
  
  if (!localStorage.getItem('declutter_users')) {
    const defaultUser = {
      email: 'admin@declutter.ai',
      password: 'password',
      name: 'Sriharsha R',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    };
    localStorage.setItem('declutter_users', JSON.stringify([defaultUser]));
  }

  if (!localStorage.getItem('declutter_settings')) {
    const defaultSettings = {
      autoScan: true,
      excludeSystem: true,
      maxFileLimit: 500, // MB
      notifyOnLarge: true,
    };
    localStorage.setItem('declutter_settings', JSON.stringify(defaultSettings));
  }
};

// Initialize DB immediately
initializeDB();

export const api = {
  // --- AUTHENTICATION MOCK ---
  auth: {
    login: async (email, password) => {
      // Simulate network latency
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const users = JSON.parse(localStorage.getItem('declutter_users') || '[]');
      const user = users.find(u => u.email === email && u.password === password);
      
      if (!user) {
        throw new Error('Invalid email or password credential.');
      }
      
      localStorage.setItem('declutter_session', JSON.stringify({
        email: user.email,
        name: user.name,
        avatar: user.avatar
      }));
      
      return { email: user.email, name: user.name, avatar: user.avatar };
    },

    register: async (name, email, password) => {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const users = JSON.parse(localStorage.getItem('declutter_users') || '[]');
      if (users.some(u => u.email === email)) {
        throw new Error('Email is already registered.');
      }
      
      const newUser = {
        name,
        email,
        password,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
      };
      
      users.push(newUser);
      localStorage.setItem('declutter_users', JSON.stringify(users));
      
      // Auto-login after register
      localStorage.setItem('declutter_session', JSON.stringify({
        email: newUser.email,
        name: newUser.name,
        avatar: newUser.avatar
      }));
      
      return { email: newUser.email, name: newUser.name, avatar: newUser.avatar };
    },

    logout: async () => {
      localStorage.removeItem('declutter_session');
      return true;
    },

    getCurrentUser: () => {
      const session = localStorage.getItem('declutter_session');
      return session ? JSON.parse(session) : null;
    },

    updateProfile: async (name, avatar) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const session = JSON.parse(localStorage.getItem('declutter_session') || '{}');
      if (!session.email) throw new Error('Not authenticated.');
      
      // Update session
      session.name = name;
      if (avatar) session.avatar = avatar;
      localStorage.setItem('declutter_session', JSON.stringify(session));

      // Update in users registry
      const users = JSON.parse(localStorage.getItem('declutter_users') || '[]');
      const updatedUsers = users.map(u => {
        if (u.email === session.email) {
          return { ...u, name, avatar: avatar || u.avatar };
        }
        return u;
      });
      localStorage.setItem('declutter_users', JSON.stringify(updatedUsers));
      
      return session;
    }
  },

  // --- FILES DATABASE CRUD ---
  files: {
    getAll: async () => {
      await new Promise(resolve => setTimeout(resolve, 400));
      return JSON.parse(localStorage.getItem('declutter_files') || '[]');
    },

    saveAll: (filesList) => {
      localStorage.setItem('declutter_files', JSON.stringify(filesList));
    },

    deleteMany: async (fileIds) => {
      await new Promise(resolve => setTimeout(resolve, 600));
      const files = JSON.parse(localStorage.getItem('declutter_files') || '[]');
      const filtered = files.filter(f => !fileIds.includes(f.id));
      localStorage.setItem('declutter_files', JSON.stringify(filtered));
      return true;
    },

    updateCategory: async (fileId, newCategory) => {
      const files = JSON.parse(localStorage.getItem('declutter_files') || '[]');
      const updated = files.map(f => {
        if (f.id === fileId) {
          return { 
            ...f, 
            category: newCategory,
            aiReason: `Manually re-organized to ${newCategory.charAt(0).toUpperCase() + newCategory.slice(1)}.`
          };
        }
        return f;
      });
      localStorage.setItem('declutter_files', JSON.stringify(updated));
      return true;
    },

    resetDatabase: () => {
      localStorage.setItem('declutter_files', JSON.stringify(sampleFiles));
      return sampleFiles;
    }
  },

  // --- USER SETTINGS PREFERENCES ---
  settings: {
    get: () => {
      return JSON.parse(localStorage.getItem('declutter_settings') || '{}');
    },
    update: (newSettings) => {
      const current = JSON.parse(localStorage.getItem('declutter_settings') || '{}');
      const updated = { ...current, ...newSettings };
      localStorage.setItem('declutter_settings', JSON.stringify(updated));
      return updated;
    }
  }
};
