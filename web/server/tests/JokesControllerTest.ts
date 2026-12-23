import type { JokeRequest } from '/models/JokeRequest.ts'

@Test(JokeTestSetup, {"partition":"tests"})
export default class JokesControllerTest {
  @Fake
  jokeService!: JokeService

  async testPassesTheRequestsOn(): Promise<void> {
    const requests: JokeRequest[] = []
    this.jokeService = {
      categories: async () => ({ categories: ['dev'], source: 'local' }),
      jokes: async (request: JokeRequest) => {
        requests.push(request)
        return { jokes: ['a'], source: 'local' }
      },
    } as unknown as JokeService
    const controller = this.construct(JokesController)
    Assert.equals({ categories: ['dev'], source: 'local' }, await controller.getCategories())
    Assert.equals({ jokes: ['a'], source: 'local' }, await controller.getJokes('dev', 1))
    Assert.equals([{ category: 'dev', count: 1 }], requests)
  }
}
