import {
    collection,
    doc,
    setDoc,
    query,
    onSnapshot,
    deleteDoc,
    Timestamp
} from "firebase/firestore";
import { db, auth } from "./firebase";
import { Project } from "./domain/types";

function getUserId(): string {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error("[Persistence] User not authenticated");
    return uid;
}

function projectsPath(userId: string) {
    return `users/${userId}/projects`;
}

export const persistence = {
    async saveProject(project: Project) {
        try {
            const userId = getUserId();
            const projectRef = doc(db, projectsPath(userId), project.id);
            await setDoc(projectRef, {
                ...project,
                updatedAt: Timestamp.now()
            }, { merge: true });
        } catch (error) {
            console.error("Error saving project:", error);
            throw error;
        }
    },

    async deleteProject(projectId: string) {
        try {
            const userId = getUserId();
            await deleteDoc(doc(db, projectsPath(userId), projectId));
        } catch (error) {
            console.error("Error deleting project:", error);
            throw error;
        }
    },

    subscribeToProjects(onUpdate: (projects: Project[]) => void) {
        const userId = getUserId();
        const q = query(collection(db, projectsPath(userId)));
        return onSnapshot(q, (snapshot) => {
            const projects: Project[] = [];
            snapshot.forEach((doc) => {
                projects.push(doc.data() as Project);
            });
            onUpdate(projects);
        });
    }
};
