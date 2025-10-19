import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";

// The Sign-In Button Component
export const SignIn = () => {
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // This creates a 'users' document in Firestore if it doesn't exist
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        points: 0,
      }, { merge: true });

    } catch (error) {
      console.error("Error signing in with Google: ", error);
    }
  };

  return <button onClick={signInWithGoogle}>Sign in with Google</button>;
};

// The Sign-Out Button Component
export const SignOut = () => {
  return auth.currentUser && (
    <button onClick={() => signOut(auth)}>Sign Out</button>
  );
};