export interface DailyContribution {
  date: string; // YYYY-MM-DD
  commits: number;
  prsMerged: number;
  reviews: number;
}

export interface RepoActivitySnapshot {
  username: string;
  windowDays: number;
  days: DailyContribution[];
  capturedAt: string;
}

export class ActivityRepository {
  private snapshots = new Map<string, RepoActivitySnapshot>();

  saveSnapshot(snapshot: Omit<RepoActivitySnapshot, "capturedAt">): RepoActivitySnapshot {
    const rec: RepoActivitySnapshot = { ...snapshot, capturedAt: new Date().toISOString() };
    this.snapshots.set(snapshot.username.toLowerCase(), rec);
    return rec;
  }

  getSnapshot(username: string): RepoActivitySnapshot | undefined {
    return this.snapshots.get(username.toLowerCase());
  }

  listUsers(): string[] {
    return Array.from(this.snapshots.keys());
  }
}
