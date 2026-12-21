// src/hooks/useProblems.js
import { useState, useEffect, useCallback } from "react";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  addDoc,
  Timestamp,
  orderBy,
  doc,
  deleteDoc,
  updateDoc,
  increment,
  onSnapshot,
  getDocs,
  getDoc,
  limit,
  writeBatch,
} from "firebase/firestore";

/**
 * Manages revision problems in Firestore with real-time updates,
 * undoable solves, snooze, soft delete, edit, bulk import, and working refetch.
 */
export function useProblems(user) {
  const [problems, setProblems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  const refetch = useCallback(() => {
    setRetryTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!user) {
      setProblems([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const q = query(
      collection(db, "problems"),
      where("uid", "==", user.uid),
      orderBy("createdAt", "asc"),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((p) => !p.deletedAt);
        setProblems(fetched);
        setIsLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Error fetching problems in real-time:", err);
        setError("We couldn't reach your problem library. Check your connection and try again.");
        setIsLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user, retryTick]);

  const markAsSolved = useCallback(async (problemId, currentSolveCount = 0) => {
    try {
      const problemRef = doc(db, "problems", problemId);
      const now = Timestamp.fromDate(new Date());

      const snap = await getDoc(problemRef);
      const prev = snap.exists() ? snap.data() : {};
      const prevCount = prev.solveCount ?? currentSolveCount;
      const prevDate = prev.date ?? null;
      const prevSolveDates = Array.isArray(prev.solveDates) ? [...prev.solveDates] : [];
      const prevSnooze = prev.snoozedUntil ?? null;

      const solveDates = [...prevSolveDates];
      while (solveDates.length <= prevCount) {
        solveDates.push(null);
      }
      solveDates[prevCount] = now;

      await updateDoc(problemRef, {
        solveCount: increment(1),
        date: now,
        solveDates,
        snoozedUntil: null,
      });

      return {
        success: true,
        previousState: {
          solveCount: prevCount,
          date: prevDate,
          solveDates: prevSolveDates,
          snoozedUntil: prevSnooze,
        },
      };
    } catch (err) {
      console.error("Error marking problem as solved:", err);
      return { success: false, error: "Couldn't mark this problem as solved." };
    }
  }, []);

  const undoSolve = useCallback(async (problemId, previousState) => {
    if (!problemId || !previousState) return { success: false };
    try {
      const problemRef = doc(db, "problems", problemId);
      await updateDoc(problemRef, {
        solveCount: previousState.solveCount,
        date: previousState.date,
        solveDates: previousState.solveDates,
        snoozedUntil: previousState.snoozedUntil ?? null,
      });
      return { success: true };
    } catch (err) {
      console.error("Error undoing solve:", err);
      return { success: false, error: "Couldn't undo that solve." };
    }
  }, []);

  const snoozeProblem = useCallback(async (problemId, days = 1) => {
    try {
      const target = new Date();
      target.setHours(0, 0, 0, 0);
      target.setDate(target.getDate() + days);
      await updateDoc(doc(db, "problems", problemId), {
        snoozedUntil: Timestamp.fromDate(target),
      });
      return { success: true };
    } catch (err) {
      console.error("Error snoozing problem:", err);
      return { success: false, error: "Couldn't snooze this problem." };
    }
  }, []);

  const addProblem = useCallback(
    async (problemData) => {
      if (!problemData || !user) {
        return { success: false, error: "Invalid input." };
      }

      const problemText =
        typeof problemData === "string"
          ? problemData.trim()
          : (problemData.problem || "").trim();
      if (!problemText) return { success: false, error: "Problem name is required." };

      const problemCanonical = problemText.toLowerCase();

      try {
        const q = query(
          collection(db, "problems"),
          where("uid", "==", user.uid),
          where("problemCanonical", "==", problemCanonical),
          limit(1),
        );

        const querySnapshot = await getDocs(q);
        const existingDoc = querySnapshot.docs.find((d) => !d.data().deletedAt);

        if (existingDoc) {
          const existingData = existingDoc.data();
          const res = await markAsSolved(existingDoc.id, existingData.solveCount || 0);
          return {
            success: res.success,
            updated: true,
            id: existingDoc.id,
            previousState: res.previousState,
            error: res.error,
          };
        }

        const createdDate = problemData.createdAt instanceof Date
          ? problemData.createdAt
          : new Date();
        const createdTs = Timestamp.fromDate(createdDate);

        const newProblem = {
          uid: user.uid,
          problem: problemText,
          problemCanonical,
          difficulty: problemData.difficulty || null,
          platform: problemData.platform || null,
          tags: Array.isArray(problemData.tags) ? problemData.tags : [],
          notes: problemData.notes || "",
          date: createdTs,
          createdAt: createdTs,
          solveCount: 0,
          solveDates: [],
          snoozedUntil: null,
          deletedAt: null,
          isRevision: false,
          originalProblemId: null,
        };
        const ref = await addDoc(collection(db, "problems"), newProblem);
        return { success: true, updated: false, id: ref.id };
      } catch (err) {
        console.error("Error adding or updating problem:", err);
        return { success: false, error: "Couldn't save this problem. Please try again." };
      }
    },
    [user, markAsSolved],
  );

  const updateProblem = useCallback(async (problemId, patch) => {
    try {
      const payload = { ...patch };
      if (typeof payload.problem === "string") {
        payload.problem = payload.problem.trim();
        payload.problemCanonical = payload.problem.toLowerCase();
      }
      await updateDoc(doc(db, "problems", problemId), payload);
      return { success: true };
    } catch (err) {
      console.error("Error updating problem:", err);
      return { success: false, error: "Couldn't update problem." };
    }
  }, []);

  const deleteProblem = useCallback(async (problemId) => {
    try {
      await updateDoc(doc(db, "problems", problemId), {
        deletedAt: Timestamp.fromDate(new Date()),
      });
      return { success: true };
    } catch (err) {
      // Fallback hard delete if field update fails
      try {
        await deleteDoc(doc(db, "problems", problemId));
        return { success: true };
      } catch (err2) {
        console.error("Error deleting problem:", err2);
        return { success: false, error: "Couldn't delete problem." };
      }
    }
  }, []);

  const restoreProblem = useCallback(async (problemId) => {
    try {
      await updateDoc(doc(db, "problems", problemId), {
        deletedAt: null,
      });
      return { success: true };
    } catch (err) {
      console.error("Error restoring problem:", err);
      return { success: false, error: "Couldn't restore problem." };
    }
  }, []);

  const updateNotes = useCallback(async (problemId, notes) => {
    try {
      await updateDoc(doc(db, "problems", problemId), { notes });
      return { success: true };
    } catch (err) {
      console.error("Error updating notes:", err);
      return { success: false, error: "Couldn't save notes." };
    }
  }, []);

  const addProblemsInBulk = useCallback(
    async (problemsList) => {
      if (!Array.isArray(problemsList) || problemsList.length === 0 || !user) {
        return { success: false, error: "No problems to save." };
      }

      try {
        const batch = writeBatch(db);
        const now = Timestamp.fromDate(new Date());

        const existingMap = new Map();
        problems.forEach((p) => {
          const canon = (p.problemCanonical || p.problem || "").toLowerCase().trim();
          if (canon) existingMap.set(canon, p);
        });

        let addedCount = 0;
        let updatedCount = 0;

        for (const item of problemsList) {
          const problemText = (item.problem || item.problemName || "").trim();
          if (!problemText) continue;

          const problemCanonical = problemText.toLowerCase();

          if (existingMap.has(problemCanonical)) {
            const existing = existingMap.get(problemCanonical);
            const docRef = doc(db, "problems", existing.id);
            const solveDates = [...(existing.solveDates || [])];
            const currentCount = existing.solveCount || 0;
            while (solveDates.length <= currentCount) solveDates.push(null);
            solveDates[currentCount] = now;

            const updatePayload = {
              solveCount: increment(1),
              date: now,
              solveDates,
              snoozedUntil: null,
            };
            if (item.difficulty) updatePayload.difficulty = item.difficulty;
            if (item.platform) updatePayload.platform = item.platform;
            if (item.tags && item.tags.length > 0) updatePayload.tags = item.tags;
            if (item.notes) updatePayload.notes = item.notes;

            batch.update(docRef, updatePayload);
            updatedCount++;
          } else {
            const newDocRef = doc(collection(db, "problems"));
            const newProblem = {
              uid: user.uid,
              problem: problemText,
              problemCanonical,
              difficulty: item.difficulty || "medium",
              platform: item.platform || "LeetCode",
              tags: item.tags || [],
              notes: item.notes || "",
              date: now,
              createdAt: now,
              solveCount: 0,
              solveDates: [],
              snoozedUntil: null,
              deletedAt: null,
              isRevision: false,
              originalProblemId: null,
            };
            batch.set(newDocRef, newProblem);
            addedCount++;
            existingMap.set(problemCanonical, { id: newDocRef.id, ...newProblem });
          }
        }

        await batch.commit();
        return { success: true, added: addedCount, updated: updatedCount };
      } catch (err) {
        console.error("Error bulk adding problems:", err);
        return { success: false, error: err.message || "Bulk import failed." };
      }
    },
    [user, problems],
  );

  const bulkUpdateProblems = useCallback(async (ids, patch) => {
    if (!ids?.length) return { success: false };
    try {
      const batch = writeBatch(db);
      ids.forEach((id) => {
        batch.update(doc(db, "problems", id), patch);
      });
      await batch.commit();
      return { success: true };
    } catch (err) {
      console.error("Error bulk updating problems:", err);
      return { success: false, error: "Couldn't update selected problems." };
    }
  }, []);

  const bulkDeleteProblems = useCallback(async (ids) => {
    if (!ids?.length) return { success: false };
    try {
      const batch = writeBatch(db);
      const ts = Timestamp.fromDate(new Date());
      ids.forEach((id) => {
        batch.update(doc(db, "problems", id), { deletedAt: ts });
      });
      await batch.commit();
      return { success: true };
    } catch (err) {
      console.error("Error bulk deleting problems:", err);
      return { success: false, error: "Couldn't delete selected problems." };
    }
  }, []);

  const clearAllProblems = useCallback(async () => {
    if (!user) return { success: false, error: "Not authenticated" };
    try {
      const q = query(collection(db, "problems"), where("uid", "==", user.uid));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) return { success: true };

      const batch = writeBatch(db);
      querySnapshot.docs.forEach((docSnap) => batch.delete(docSnap.ref));
      await batch.commit();
      return { success: true };
    } catch (err) {
      console.error("Error clearing problems:", err);
      return { success: false, error: err.message || String(err) };
    }
  }, [user]);

  return {
    problems,
    isLoading,
    error,
    addProblem,
    addProblemsInBulk,
    updateProblem,
    deleteProblem,
    restoreProblem,
    markAsSolved,
    undoSolve,
    snoozeProblem,
    updateNotes,
    bulkUpdateProblems,
    bulkDeleteProblems,
    clearAllProblems,
    refetch,
  };
}
