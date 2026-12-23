import type { CategoryList } from '/models/CategoryList.ts'
import type { JokeList } from '/models/JokeList.ts'

@RequestRoute("")
@Public
export default class JokesController {
  @Needs
  jokeService!: JokeService

  @GetRoute("/categories")
  async getCategories(): Promise<CategoryList> {
    return await this.jokeService.categories()
  }

  @GetRoute("/jokes")
  async getJokes(@FromQuery category?: string, @FromQuery count?: number): Promise<JokeList> {
    return await this.jokeService.jokes({ category, count })
  }
}
