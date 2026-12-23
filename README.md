# JOKESTAR

JOKESTAR tells jokes. You pick a category (or none) and a number from 1 to 9, and you get that many different jokes.

It started as a programming exercise. The original text is in [docs/exercise.md](docs/exercise.md).

## What is here

| Folder | What it is | State |
| --- | --- | --- |
| [web/](web/) | A small web app: a joke service on KYCKR and one page on KWYCKR with DuVay components | Current work |
| [Typescript/](Typescript/) | Console program in TypeScript | Kept as it is |
| [Java/](Java/) | Console program in Java | Kept as it is |
| [C#/](C%23/) | Console program in C# | Does not build |

Known faults in the kept programs:

- The Java and TypeScript console programs ask again and again, without an end, when a category has fewer different jokes than you asked for. The web app stops with a clear answer.
- The C# program does not build. `C#/ConsoleApp1/Feed.cs` holds Java code.

## Where the jokes come from

The programs ask a joke service on the internet that belongs to another company. That service can stop at any time. When it does not answer, the web app uses a short list of its own (in `web/server/application.json`) and says so on the page. The console programs have no such list.

## Run the web app

You need [Bun](https://bun.sh) and the `yckr` command with its KWYCKR and KYCKR engines. **The tools have no public release with the needed features yet.** You need local builds of them; give their paths in `KWYCKR_PATH` and `KYCKR_PATH`.

```bash
cd web
bun install
```

```bash
bun run start
```

The command prints the address of the page.

### The two routes

| Route | Answer |
| --- | --- |
| `GET /categories` | `{"categories": [...], "source": "outside" or "local"}` |
| `GET /jokes?category=<name>&count=<1 to 9>` | `{"jokes": [...], "source": ...}`. `category` can be left out. |

Status 422 means: the number or category is not valid, or there are not enough different jokes. The answer has a `message`. Status 400 means: `count` is not a number.

## Test the web app

The tests use a fake joke service. They never call the real one.

```bash
cd web
bun run test
```

Browser tests (Chromium, 1280 px and 390 px wide, light and dark):

```bash
cd web
bun run test:browser
```

Install the test browser once with `bunx playwright install chromium`. Pictures of the page go to `web/dist/screenshots/`.

After a change in `web/vendor/` or `web/ui/`, build the DuVay files again:

```bash
cd web
bun run duvay
```

## Run the console programs

TypeScript (in `Typescript/`):

```bash
bun install
```

```bash
bun run index.ts
```

Java: open `Java/` in your IDE and run the `Main` class. To test, run the `TestRunner` class. `Java/lib/gson-2.3.jar` is too old for this code, so put a newer Gson in your project (the code compiles with 2.14.0). Three of the four tests call the real joke service. The fourth waits for you to type `?`.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Licence

MIT, see [LICENSE](LICENSE). Two parts have their own licence: [C#/LICENSE](C%23/LICENSE) stays with the C# code, and `web/vendor/duvay/LICENSE` covers DuVay.
