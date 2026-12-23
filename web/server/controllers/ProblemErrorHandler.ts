import type { Problem } from '/models/Problem.ts'

@ErrorHandler
export default class ProblemErrorHandler {
  @HandlesError
  @ResponseStatus(422)
  refuseChoice(error: ChoiceRefused): Problem {
    return { code: 'choice-refused', message: error.message }
  }

  @HandlesError
  @ResponseStatus(422)
  reportShortage(error: NotEnoughJokes): Problem {
    return { code: 'not-enough-jokes', message: error.message }
  }
}
