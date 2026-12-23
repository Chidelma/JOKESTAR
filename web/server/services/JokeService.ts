import type { CategoryList } from '/models/CategoryList.ts'
import type { JokeList } from '/models/JokeList.ts'
import type { JokeRequest } from '/models/JokeRequest.ts'

@Service
export default class JokeService {
  private static readonly CHOICES = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  private static readonly OUTSIDE = 'outside'
  private static readonly LOCAL = 'local'

  @Needs
  outsideJokeService!: OutsideJokeService
  @Needs
  localJokeService!: LocalJokeService

  async categories(): Promise<CategoryList> {
    return await this.outsideOrLocal(
      async () => ({ categories: await this.outsideJokeService.categories(), source: JokeService.OUTSIDE }),
      () => ({ categories: this.localJokeService.categories(), source: JokeService.LOCAL }),
    )
  }

  async jokes(request: JokeRequest): Promise<JokeList> {
    const count = Number(request.count)
    this.requireChoice(count)
    const category = this.chosen(request.category)
    const list = await this.outsideOrLocal(
      async () => await this.fromOutside(category, count),
      () => this.fromLocal(category, count),
    )
    this.requireEnough(list.jokes.length, count)
    return list
  }

  private chosen(category: string | undefined): string | undefined {
    return category ?? undefined
  }

  private async fromOutside(category: string | undefined, count: number): Promise<JokeList> {
    this.requireKnown(category, await this.outsideJokeService.categories())
    return { jokes: await this.outsideJokeService.jokes(category, count), source: JokeService.OUTSIDE }
  }

  private fromLocal(category: string | undefined, count: number): JokeList {
    this.requireKnown(category, this.localJokeService.categories())
    return { jokes: this.localJokeService.jokes(category, count), source: JokeService.LOCAL }
  }

  private async outsideOrLocal<T>(outside: () => Promise<T>, local: () => T): Promise<T> {
    return await outside().catch((error: unknown) => this.instead(error, local))
  }

  private instead<T>(error: unknown, local: () => T): T {
    if (!(error instanceof SourceFailed)) throw error
    return local()
  }

  private requireChoice(count: number): void {
    if (!JokeService.CHOICES.includes(count)) {
      throw new ChoiceRefused('Choose a number from 1 to 9.')
    }
  }

  private requireKnown(category: string | undefined, known: string[]): void {
    if (![undefined, ...known].includes(category)) {
      throw new ChoiceRefused('This category is not available now. Reload the page to see the current list.')
    }
  }

  private requireEnough(found: number, wanted: number): void {
    if (found < wanted) {
      throw new NotEnoughJokes(`Only ${found} different jokes were found. Ask for ${found} or fewer.`)
    }
  }
}
