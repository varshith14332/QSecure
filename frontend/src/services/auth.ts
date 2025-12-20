import { signInWithPopup, signOut, onAuthStateChanged, type User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';

/**
 * Initiates Google Sign-In popup.
 * Returns the signed-in user or throws an error.
 */
export const loginWithGoogle = async (): Promise<User> => {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        return result.user;
    } catch (error: any) {
        console.error("Auth Error:", error);
        throw error;
    }
};

/**
 * Signs out the current user.
 */
export const logout = async (): Promise<void> => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Logout Error:", error);
        throw error;
    }
};

/**
 * Subscribes to auth state changes.
 * @param callback Function to call when user state changes
 * @returns Unsubscribe function
 */
export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
};

/**
 * Gets the current synchronous user (if initialized).
 */
export const getCurrentUser = (): User | null => {
    return auth.currentUser;
};
