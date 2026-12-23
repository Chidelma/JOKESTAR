import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import RunningApp from '../support/RunningApp'

let working: RunningApp
let silent: RunningApp

const get = async (app: RunningApp, path: string) => {
  const answer = await fetch(`${app.address}${path}`)
  return { status: answer.status, body: await answer.json() }
}

beforeAll(async () => {
  working = await RunningApp.start(18486, true)
  silent = await RunningApp.start(18487, false)
}, 60000)

afterAll(async () => {
  await working?.stop()
  await silent?.stop()
})

describe('with the outside service', () => {
  test('lists its categories', async () => {
    const answer = await get(working, '/categories')
    expect(answer).toEqual({ status: 200, body: { categories: ['science', 'tiny'], source: 'outside' } })
  })

  test('gives different jokes', async () => {
    const answer = await get(working, '/jokes?category=science&count=9')
    expect(new Set(answer.body.jokes).size).toBe(9)
    expect(answer.body.source).toBe('outside')
  })

  test('stops with a clear answer when a category has too few jokes', async () => {
    const answer = await get(working, '/jokes?category=tiny&count=3')
    expect(answer.status).toBe(422)
    expect(answer.body).toEqual({ code: 'not-enough-jokes', message: 'Only 2 different jokes were found. Ask for 2 or fewer.' })
  })

  test.each(['/jokes', '/jokes?count=0', '/jokes?count=10', '/jokes?count=1.5', '/jokes?count=2&category=nothing'])(
    'refuses %s',
    async (path) => {
      expect((await get(working, path)).status).toBe(422)
    },
  )

  test('refuses a count that is not a number', async () => {
    expect((await fetch(`${working.address}/jokes?count=many`)).status).toBe(400)
  })
})

describe('when the outside service does not answer', () => {
  test('lists the local categories', async () => {
    const answer = await get(silent, '/categories')
    expect(answer.body).toEqual({ categories: ['animals', 'coding', 'food'], source: 'local' })
  })

  test('gives different local jokes', async () => {
    const answer = await get(silent, '/jokes?category=coding&count=9')
    expect(new Set(answer.body.jokes).size).toBe(9)
    expect(answer.body.source).toBe('local')
  })

  test('gives jokes of any category', async () => {
    expect((await get(silent, '/jokes?count=9')).body.jokes).toHaveLength(9)
  })

  test('stops when a local category is too small', async () => {
    const answer = await get(silent, '/jokes?category=food&count=4')
    expect(answer.status).toBe(422)
    expect(answer.body.message).toBe('Only 3 different jokes were found. Ask for 3 or fewer.')
  })
})
