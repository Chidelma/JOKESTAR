import { cp, mkdir, rm } from 'node:fs/promises'
import { delimiter, join } from 'node:path'
import type { Server, Subprocess } from 'bun'
import YckrCommand from '../../scripts/YckrCommand'

export default class RunningApp {
  private static readonly ROOT = join(import.meta.dir, '../..')
  private static readonly CATEGORIES = ['science', 'tiny']
  private static readonly TINY = ['The only tiny joke.', 'The other tiny joke.']

  private readonly processes: Subprocess[] = []
  private served = 0

  private constructor(readonly address: string) {}

  private outside?: Server<undefined>

  static async start(port: number, outsideAnswers: boolean): Promise<RunningApp> {
    const app = new RunningApp(`http://127.0.0.1:${port}`)
    try {
      const folder = await RunningApp.copy(port, app.fakeService(outsideAnswers))
      await app.run(folder, ['--k', 'serve', '.'], 'waiting for a frontend')
      await app.run(folder, ['--kw', 'serve', '.', '--no-watch', '--port', String(port)], 'linked to')
      return app
    } catch (error) {
      await app.stop()
      throw error
    }
  }

  async stop(): Promise<void> {
    this.processes.forEach((process) => process.kill())
    await Promise.all(this.processes.map((process) => process.exited))
    await this.outside?.stop(true)
  }

  private fakeService(answers: boolean): number {
    const fetch = (request: Request) => (answers ? this.answer(new URL(request.url)) : new Response('', { status: 503 }))
    this.outside = Bun.serve({ port: 0, fetch })
    return Number(this.outside.port)
  }

  private answer(address: URL): Response {
    if (address.pathname === '/joke_category') return Response.json(RunningApp.CATEGORIES)
    this.served += 1
    const tiny = address.searchParams.get('category') === 'tiny'
    const value = tiny ? RunningApp.TINY[this.served % RunningApp.TINY.length] : `Outside joke number ${this.served}.`
    return Response.json({ value })
  }

  private async run(folder: string, options: string[], ready: string): Promise<void> {
    const child = Bun.spawn(YckrCommand.of(options), { cwd: folder, env: RunningApp.environment(), stdin: 'ignore', stdout: 'ignore', stderr: 'pipe' })
    this.processes.push(child)
    await RunningApp.waitFor(child, ready)
  }

  private static async copy(port: number, outsidePort: number): Promise<string> {
    const folder = join(RunningApp.ROOT, 'dist', `test-app-${port}`)
    await rm(folder, { recursive: true, force: true })
    await mkdir(folder, { recursive: true })
    for (const name of ['client', 'server', 'package.json']) {
      await cp(join(RunningApp.ROOT, name), join(folder, name), { recursive: true })
    }
    const file = Bun.file(join(folder, 'server/application.json'))
    const settings = await file.json()
    settings.outgoing.hosts = ['127.0.0.1']
    settings.jokes.categoriesaddress = `http://127.0.0.1:${outsidePort}/joke_category`
    settings.jokes.jokeaddress = `http://127.0.0.1:${outsidePort}/joke`
    await Bun.write(file, JSON.stringify(settings))
    return folder
  }

  private static environment(): Record<string, string | undefined> {
    const tools = join(RunningApp.ROOT, 'node_modules/.bin')
    return { ...process.env, PATH: [tools, process.env.PATH].join(delimiter) }
  }

  private static async waitFor(child: Subprocess<'ignore', 'ignore', 'pipe'>, text: string): Promise<void> {
    const reader = child.stderr.getReader()
    const decoder = new TextDecoder()
    let output = ''
    while (!output.includes(text)) {
      const part = await reader.read()
      if (part.done) throw new Error(`The server stopped: ${output}`)
      output += decoder.decode(part.value)
    }
    reader.releaseLock()
  }
}
