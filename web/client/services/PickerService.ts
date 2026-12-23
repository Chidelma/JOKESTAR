import type { CategoryChoice } from '/models/CategoryChoice.ts'
import type { CategoryList } from '/models/CategoryList.ts'
import type { CountChoice } from '/models/CountChoice.ts'
import type { JokeList } from '/models/JokeList.ts'
import type { Problem } from '/models/Problem.ts'

@Service
export default class PickerService {
  private static readonly ANY = 'any'
  private static readonly ANY_TITLE = 'Any category'
  private static readonly LOCAL = 'local'
  private static readonly LOCAL_NOTE = 'The joke service does not answer. These jokes come from our own short list.'

  @Needs
  readonly jokeClient!: JokeClient

  items = '[]'
  category = 'any'
  count = 3
  jokes: string[] = []
  problem = ''
  note = ''

  @OnStart
  async load(): Promise<void> {
    await this.report(async () => {
      const list = await this.jokeClient.categories() as CategoryList
      this.items = this.choices(list.categories)
    })
  }

  chooseCategory(event: CategoryChoice): void {
    this.category = event.target.value
  }

  chooseCount(event: CountChoice): void {
    this.count = this.number(event, this.count)
  }

  async tell(): Promise<void> {
    this.clear()
    await this.report(async () => this.show(await this.ask()))
  }

  private number(event: CountChoice, before: number): number {
    return event.detail ? Number(event.detail.value) : before
  }

  private choices(categories: string[]): string {
    const named = categories.map((name) => ({ title: name, value: name }))
    return JSON.stringify([{ title: PickerService.ANY_TITLE, value: PickerService.ANY }, ...named])
  }

  private clear(): void {
    this.jokes = []
    this.problem = ''
    this.note = ''
  }

  private async ask(): Promise<JokeList> {
    const questions: Record<string, () => Promise<unknown>> = {
      [PickerService.ANY]: () => this.jokeClient.anyJokes(this.count),
    }
    const question = questions[this.category] ?? (() => this.jokeClient.jokes(this.category, this.count))
    return await question() as JokeList
  }

  private show(list: JokeList): void {
    this.jokes = list.jokes
    this.note = this.noteFor(list.source)
  }

  private noteFor(source: string): string {
    return source === PickerService.LOCAL ? PickerService.LOCAL_NOTE : ''
  }

  private async report(action: () => Promise<void>): Promise<void> {
    try {
      await action()
    } catch (error) {
      const { message } = { message: (error as Error).message, ...Behaviors.errorBody<Problem>(error) }
      this.problem = message
    }
  }
}
