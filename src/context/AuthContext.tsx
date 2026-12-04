import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types/user';
import { localStore } from '../services/db/localStore';
import { calculatePersonalizedGoals } from '../services/nutrition/tdee';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, name?: string) => Promise<void>;
  register: (profileData: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const profile = await localStore.getUserProfile();
      setUser(profile);
    } catch (err) {
      console.error('Failed to load user profile', err);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, name?: string) => {
    setIsLoading(true);
    try {
      const existing = await localStore.getUserProfile();
      const updated: UserProfile = {
        ...existing,
        email,
        name: name || existing.name || 'Athlete',
      };
      await localStore.saveUserProfile(updated);
      setUser(updated);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (profileData: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>) => {
    setIsLoading(true);
    try {
      const id = `user-${Date.now()}`;
      const now = new Date().toISOString();
      const newProfile: UserProfile = {
        ...profileData,
        id,
        created_at: now,
        updated_at: now,
      };

      await localStore.saveUserProfile(newProfile);

      // Auto-compute baseline personalized goals
      const calculatedGoals = calculatePersonalizedGoals({
        userId: id,
        weightKg: newProfile.weight_kg,
        heightCm: newProfile.height_cm,
        age: newProfile.age,
        gender: newProfile.gender,
        activityLevel: newProfile.activity_level,
        fitnessObjective: newProfile.fitness_objective,
      });

      await localStore.saveGoals(calculatedGoals);
      setUser(newProfile);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    // Keep anonymous default guest profile so app remains 100% usable
    const guest: UserProfile = {
      id: 'guest-user',
      email: 'guest@nutrifit.ai',
      name: 'Guest Fitness Member',
      age: 25,
      height_cm: 175,
      weight_kg: 70,
      gender: 'male',
      activity_level: 'moderately_active',
      fitness_objective: 'general_fitness',
      is_onboarded: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    await localStore.saveUserProfile(guest);
    setUser(guest);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates, updated_at: new Date().toISOString() };
    await localStore.saveUserProfile(updated);
    setUser(updated);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
