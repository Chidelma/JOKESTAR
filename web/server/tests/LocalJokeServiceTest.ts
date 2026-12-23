@Test(JokeTestSetup, {"partition":"tests"})
export default class LocalJokeServiceTest {
  testListsTheCategories(): void {
    Assert.equals(['animals', 'coding', 'food'], new LocalJokeService().categories())
  }

  testGivesDifferentJokesOfOneCategory(): void {
    const jokes = new LocalJokeService().jokes('coding', 9)
    Assert.equals(9, new Set(jokes).size)
  }

  testGivesJokesOfAnyCategory(): void {
    Assert.equals(9, new Set(new LocalJokeService().jokes(undefined, 9)).size)
  }

  testGivesOnlyWhatTheCategoryHas(): void {
    Assert.equals(3, new LocalJokeService().jokes('food', 9).length)
  }

  testGivesNothingForAnUnknownCategory(): void {
    Assert.equals([], new LocalJokeService().jokes('constructor', 2))
  }
}
