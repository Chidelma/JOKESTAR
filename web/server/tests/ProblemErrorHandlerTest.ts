@Test(JokeTestSetup, {"partition":"tests"})
export default class ProblemErrorHandlerTest {
  testNamesARefusedChoice(): void {
    const problem = new ProblemErrorHandler().refuseChoice(new ChoiceRefused('No.'))
    Assert.equals({ code: 'choice-refused', message: 'No.' }, problem)
  }

  testNamesAShortage(): void {
    const problem = new ProblemErrorHandler().reportShortage(new NotEnoughJokes('Few.'))
    Assert.equals({ code: 'not-enough-jokes', message: 'Few.' }, problem)
  }
}
