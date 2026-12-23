@Test(JokeTestSetup, {"partition":"tests"})
export default class JokeServiceTest {
  @Fake
  outsideJokeService!: OutsideJokeService

  @Fake
  localJokeService!: LocalJokeService

  async testUsesTheOutsideService(): Promise<void> {
    const service = this.service(async () => ['dev'])
    Assert.equals({ categories: ['dev'], source: 'outside' }, await service.categories())
    Assert.equals({ jokes: ['o1', 'o2'], source: 'outside' }, await service.jokes({ category: 'dev', count: 2 }))
  }

  async testUsesTheLocalListWhenTheOutsideServiceFails(): Promise<void> {
    const service = this.service(async () => { throw new SourceFailed('down') })
    Assert.equals({ categories: ['coding'], source: 'local' }, await service.categories())
    Assert.equals({ jokes: ['l1', 'l2'], source: 'local' }, await service.jokes({ category: 'coding', count: 2 }))
  }

  async testStopsWhenTheCategoryHasTooFewJokes(): Promise<void> {
    const service = this.service(async () => ['dev'])
    Assert.equals(
      'Only 2 different jokes were found. Ask for 2 or fewer.',
      await this.refusal(service.jokes({ category: 'dev', count: 3 })),
    )
  }

  async testRefusesAnUnknownCategory(): Promise<void> {
    const service = this.service(async () => ['dev'])
    Assert.equals('There is no category with this name.', await this.refusal(service.jokes({ category: 'x', count: 1 })))
  }

  async testRefusesNoNumber(): Promise<void> {
    const service = this.service(async () => ['dev'])
    Assert.equals('Choose a number from 1 to 9.', await this.refusal(service.jokes({ count: undefined })))
  }

  async testRefusesZero(): Promise<void> {
    const service = this.service(async () => ['dev'])
    Assert.equals('Choose a number from 1 to 9.', await this.refusal(service.jokes({ count: 0 })))
  }

  async testRefusesTen(): Promise<void> {
    const service = this.service(async () => ['dev'])
    Assert.equals('Choose a number from 1 to 9.', await this.refusal(service.jokes({ count: 10 })))
  }

  async testRefusesAFraction(): Promise<void> {
    const service = this.service(async () => ['dev'])
    Assert.equals('Choose a number from 1 to 9.', await this.refusal(service.jokes({ count: 1.5 })))
  }

  private service(categories: () => Promise<string[]>): JokeService {
    this.outsideJokeService = {
      categories,
      jokes: async (_category: string | undefined, count: number) => ['o1', 'o2'].slice(0, count),
    } as unknown as OutsideJokeService
    this.localJokeService = {
      categories: () => ['coding'],
      jokes: () => ['l1', 'l2'],
    } as unknown as LocalJokeService
    return this.construct(JokeService)
  }

  private refusal(action: Promise<unknown>): Promise<string> {
    return action.then(() => 'no refusal', (error: Error) => error.message)
  }
}
