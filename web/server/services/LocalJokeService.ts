import type { JokeSettings } from '/models/JokeSettings.ts'

@Service
export default class LocalJokeService {
  categories(): string[] {
    return Object.keys(this.lists())
  }

  jokes(category: string | undefined, count: number): string[] {
    return this.shuffled(this.pool(category)).slice(0, count)
  }

  private pool(category: string | undefined): string[] {
    const lists = Object.entries(this.lists())
    const every: [undefined, string[]] = [undefined, lists.flatMap(([, jokes]) => jokes)]
    return new Map<string | undefined, string[]>([...lists, every]).get(category) ?? []
  }

  private shuffled(jokes: string[]): string[] {
    return jokes
      .map((joke) => ({ joke, place: Math.random() }))
      .sort((first, second) => first.place - second.place)
      .map((entry) => entry.joke)
  }

  private lists(): Record<string, string[]> {
    const settings: JokeSettings = JSON.parse(String(process.env.KYCKR_APPLICATION_JSON)).yon.jokes
    return settings.local
  }
}
