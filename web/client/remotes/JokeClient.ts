import type { CategoryList } from '/models/CategoryList.ts'
import type { JokeList } from '/models/JokeList.ts'

@HTTPClient
export default class JokeClient {
  @GetRequest("/categories")
  async categories(): Promise<CategoryList | void> {}

  @GetRequest("/jokes")
  async anyJokes(@RequestParam("count") count: number): Promise<JokeList | void> {}

  @GetRequest("/jokes")
  async jokes(@RequestParam("category") category: string, @RequestParam("count") count: number): Promise<JokeList | void> {}
}
