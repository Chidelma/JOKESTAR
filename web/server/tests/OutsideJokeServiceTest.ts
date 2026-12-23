@Test(JokeTestSetup, {"partition":"tests"})
export default class OutsideJokeServiceTest {
  async testReadsTheCategories(): Promise<void> {
    globalThis.fetch = async () => Response.json(['dev', 'food'])
    Assert.equals(['dev', 'food'], await new OutsideJokeService().categories())
  }

  async testKeepsOnlyDifferentJokesAndSendsTheCategory(): Promise<void> {
    const answers = ['a', 'a', 'b']
    const asked: (string | null)[] = []
    globalThis.fetch = (async (address: URL) => {
      asked.push(address.searchParams.get('category'))
      return Response.json({ value: answers.shift() })
    }) as unknown as typeof fetch
    Assert.equals(['a', 'b'], await new OutsideJokeService().jokes('dev & more', 2))
    Assert.equals(['dev & more', 'dev & more', 'dev & more'], asked)
  }

  async testStopsWhenNoNewJokeArrives(): Promise<void> {
    let calls = 0
    globalThis.fetch = async () => {
      calls += 1
      return Response.json({ value: 'same' })
    }
    Assert.equals(['same'], await new OutsideJokeService().jokes(undefined, 3))
    Assert.equals(15, calls)
  }

  async testReportsABadStatus(): Promise<void> {
    globalThis.fetch = async () => new Response('', { status: 500 })
    Assert.equals('SourceFailed', await this.failure(new OutsideJokeService().categories()))
  }

  async testReportsNoConnection(): Promise<void> {
    globalThis.fetch = async () => { throw new TypeError('no network') }
    Assert.equals('SourceFailed', await this.failure(new OutsideJokeService().categories()))
  }

  async testReportsAnAnswerThatIsNotAList(): Promise<void> {
    globalThis.fetch = async () => Response.json({ value: 'x' })
    Assert.equals('SourceFailed', await this.failure(new OutsideJokeService().categories()))
  }

  async testReportsAJokeThatIsNotText(): Promise<void> {
    globalThis.fetch = async () => Response.json({ value: 7 })
    Assert.equals('SourceFailed', await this.failure(new OutsideJokeService().jokes(undefined, 1)))
  }

  private failure(action: Promise<unknown>): Promise<string> {
    return action.then(() => 'no failure', (error: Error) => error.constructor.name)
  }
}
