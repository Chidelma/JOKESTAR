import type { JokeSettings } from '/models/JokeSettings.ts'

@Service
export default class OutsideJokeService {
  private static readonly ATTEMPTS_PER_JOKE = 5

  async categories(): Promise<string[]> {
    const answer = await this.read(new URL(this.settings().categoriesaddress))
    return this.texts(answer)
  }

  async jokes(category: string | undefined, count: number): Promise<string[]> {
    const address = this.jokeAddress(category)
    return await this.collect(address, new Set(), count, count * OutsideJokeService.ATTEMPTS_PER_JOKE)
  }

  private async joke(address: URL): Promise<string> {
    const answer = await this.read(address)
    return this.texts([this.value(answer)])[0]
  }

  private async collect(address: URL, found: Set<string>, count: number, attempts: number): Promise<string[]> {
    if (Math.min(count - found.size, attempts) > 0) {
      found.add(await this.joke(address))
      return await this.collect(address, found, count, attempts - 1)
    }
    return [...found]
  }

  private jokeAddress(category: string | undefined): URL {
    const address = new URL(this.settings().jokeaddress)
    Object.entries({ category }).filter(([, value]) => value !== undefined)
      .forEach(([name, value]) => address.searchParams.set(name, String(value)))
    return address
  }

  private value(answer: unknown): unknown {
    return (answer as { value?: unknown } | null)?.value
  }

  private texts(value: unknown): string[] {
    if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) {
      throw new SourceFailed('The joke service gave an answer that cannot be read.')
    }
    return value as string[]
  }

  private async read(address: URL): Promise<unknown> {
    const signal = AbortSignal.timeout(this.settings().timeoutmilliseconds)
    return await fetch(address, { signal })
      .then((response) => this.body(response))
      .catch((cause: unknown) => this.unanswered(cause))
  }

  private unanswered(cause: unknown): never {
    throw new SourceFailed('The joke service does not answer.', { cause })
  }

  private async body(response: Response): Promise<unknown> {
    if (!response.ok) throw new SourceFailed('The joke service refused the question.')
    return await response.json()
  }

  private settings(): JokeSettings {
    return JSON.parse(String(process.env.KYCKR_APPLICATION_JSON)).yon.jokes
  }
}
