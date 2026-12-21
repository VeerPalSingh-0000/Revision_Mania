// src/App.jsx
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { ToastProvider, useToast } from "./ui/Toast.jsx";
import { useAuth } from "./hooks/useAuth.js";

import SignIn from "./components/Signin.jsx";
import SignUp from "./components/Signup.jsx";
import RevisionApp from "./Revision/Revision.jsx";
import Loader from "./components/Loader.jsx";
import LandingPage from "./components/LandingPage.jsx";

function AppContent() {
  const { user, isLoading } = useAuth();
  const [authMode, setAuthMode] = useState("landing");
  const { addToast } = useToast();

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        if (!userDoc.exists() && !cancelled) {
          await setDoc(userDocRef, { createdAt: new Date() });
        }
      } catch (err) {
        console.error("Failed to initialize user doc:", err);
      }
      if (!cancelled) {
        addToast(`Welcome back, ${user.displayName || user.email || "friend"}.`, "success");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, addToast]);

  if (isLoading) return <Loader />;
  if (user) return <RevisionApp user={user} />;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={authMode}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
      >
        {authMode === "landing" && (
          <LandingPage
            onSignIn={() => setAuthMode("signin")}
            onSignUp={() => setAuthMode("signup")}
          />
        )}
        {authMode === "signin" && (
          <SignIn
            onSwitchToSignUp={() => setAuthMode("signup")}
            onBackToLanding={() => setAuthMode("landing")}
          />
        )}
        {authMode === "signup" && (
          <SignUp
            onSwitchToSignIn={() => setAuthMode("signin")}
            onBackToLanding={() => setAuthMode("landing")}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
