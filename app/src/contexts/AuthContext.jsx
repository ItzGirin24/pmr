import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useToast } from '../hooks/useToast';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  async function signup(email, password, displayName) {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with display name
      await updateProfile(result.user, {
        displayName: displayName
      });

      // Create user document in Firestore
      await setDoc(doc(db, 'users', result.user.uid), {
        email: email,
        displayName: displayName,
        role: 'voter',
        hasVoted: false,
        createdAt: serverTimestamp(),
        isGoogleUser: false
      });

      showToast('Akun berhasil dibuat!', 'success');
      return result;
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  }

  async function login(email, password) {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      showToast('Berhasil masuk!', 'success');
      return result;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async function logout() {
    try {
      await signOut(auth);
      showToast('Berhasil keluar', 'success');
    } catch (error) {
      console.error('Logout error:', error);
      showToast('Gagal keluar: ' + error.message, 'error');
    }
  }

  useEffect(() => {
    console.log("AuthContext: Setting up auth state listener");

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log("AuthContext: Auth state changed, user:", user);

      if (user) {
        // Check if user is admin
        if (user.email === 'redcross@admin.app') {
          console.log("AuthContext: User is admin");
          setUserRole('admin');
        } else {
          console.log("AuthContext: Fetching user role from Firestore");
          // Get user role from Firestore
          try {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
              const role = userDoc.data().role || 'voter';
              console.log("AuthContext: User role from Firestore:", role);
              setUserRole(role);
            } else {
              console.log("AuthContext: User document not found, setting role to voter");
              setUserRole('voter');
            }
          } catch (error) {
            console.error('AuthContext: Error fetching user role:', error);
            setUserRole('voter');
          }
        }
        setCurrentUser(user);
      } else {
        console.log("AuthContext: No user found");
        setCurrentUser(null);
        setUserRole(null);
      }
      console.log("AuthContext: Setting loading to false");
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    login,
    signup,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}