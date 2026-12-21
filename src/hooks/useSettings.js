// src/hooks/useSettings.js
import { useState, useEffect, useCallback } from "react";
import { db } from "../firebase";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { DEFAULT_INTERVALS, normalizeIntervals } from "../lib/intervals";

/**
 * Manages user-specific revision intervals in Firestore (stores { days } only; labels are derived).
 */
export function useSettings(user) {
  const [intervals, setIntervals] = useState(DEFAULT_INTERVALS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setIntervals(DEFAULT_INTERVALS);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const settingsRef = doc(db, "userSettings", user.uid);

    const unsubscribe = onSnapshot(
      settingsRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setIntervals(normalizeIntervals(docSnap.data().intervals));
        } else {
          setIntervals(DEFAULT_INTERVALS);
        }
        setIsLoading(false);
      },
      (err) => {
        console.error("Error fetching settings:", err);
        setIsLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user]);

  const updateIntervals = useCallback(
    async (newIntervals) => {
      if (!user) return { success: false, error: "Not authenticated" };
      try {
        const cleaned = normalizeIntervals(newIntervals).map((i) => ({ days: i.days }));
        const settingsRef = doc(db, "userSettings", user.uid);
        await setDoc(settingsRef, { intervals: cleaned }, { merge: true });
        return { success: true };
      } catch (err) {
        console.error("Error updating intervals:", err);
        return { success: false, error: "Failed to save schedule." };
      }
    },
    [user],
  );

  const resetToDefaults = useCallback(async () => {
    return await updateIntervals(DEFAULT_INTERVALS);
  }, [updateIntervals]);

  return {
    intervals,
    isLoading,
    updateIntervals,
    resetToDefaults,
  };
}
