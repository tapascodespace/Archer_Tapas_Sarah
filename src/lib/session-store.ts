import { Session } from '@/types';

/**
 * In-memory session store for hackathon/demo use.
 * Replace with Firestore for production.
 */
class SessionStore {
  private sessions: Map<string, Session> = new Map();

  create(session: Session): void {
    this.sessions.set(session.id, session);
  }

  get(id: string): Session | undefined {
    return this.sessions.get(id);
  }

  update(id: string, partial: Partial<Session>): Session | undefined {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    const updated = { ...session, ...partial };
    this.sessions.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.sessions.delete(id);
  }

  list(): Session[] {
    return Array.from(this.sessions.values());
  }
}

// Singleton
const store = new SessionStore();
export default store;
