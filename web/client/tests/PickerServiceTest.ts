@Test(PickerTestSetup, {"partition":"tests"})
export default class PickerServiceTest {
  @Fake
  jokeClient!: JokeClient

  async testOffersAnyCategoryFirst(): Promise<void> {
    const picker = this.picker()
    await picker.load()
    Assert.equals('[{"title":"Any category","value":"any"},{"title":"dev","value":"dev"}]', picker.items)
  }

  async testShowsJokesOfAnyCategory(): Promise<void> {
    const picker = this.picker()
    picker.chooseCount({ detail: { value: 2 } })
    picker.chooseCount({})
    await picker.tell()
    Assert.equals(['any 2'], picker.jokes)
    Assert.equals('', picker.note)
  }

  async testShowsLocalJokesWithANote(): Promise<void> {
    const picker = this.picker()
    picker.chooseCategory({ target: { value: 'dev' } })
    await picker.tell()
    Assert.equals(['dev 3'], picker.jokes)
    Assert.equals('The joke service does not answer. These jokes come from our own short list.', picker.note)
  }

  private picker(): PickerService {
    this.jokeClient = {
      categories: async () => ({ categories: ['dev'], source: 'outside' }),
      anyJokes: async (count: number) => ({ jokes: [`any ${count}`], source: 'outside' }),
      jokes: async (category: string, count: number) => ({ jokes: [`${category} ${count}`], source: 'local' }),
    } as unknown as JokeClient
    return this.construct(PickerService)
  }
}
