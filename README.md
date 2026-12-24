[![Netlify Status](https://api.netlify.com/api/v1/badges/d7e4210e-05a7-4f98-adba-154a9ef643c1/deploy-status)](https://app.netlify.com/sites/passgenfly/deploys)

# PassGen

A password generator with a web app and a small public API.

Live site: [passgenfly.netlify.app](https://passgenfly.netlify.app)

## Which should you use?

The web app is the safer choice. It creates the password in your browser with `crypto.getRandomValues` and sends nothing anywhere.

The API creates the password on a server. It then travels over the network and passes through infrastructure you do not control. Use it for test data and automation, not for your own accounts.

Both pick characters without modulo bias. When the length allows it, every selected character type appears at least once.

## Features

- Generate secure passwords with customizable length
- Select character types (uppercase, lowercase, numbers, symbols)
- Easy-to-say option (avoids confusing characters)
- Easy-to-read option (avoids similar-looking characters)
- Copy to clipboard functionality
- Password strength indicator
- Responsive design for all devices
- One-click password regeneration

## API Usage

PassGenFly provides a public API. See the warning above before using it.

```
https://passgenfly.netlify.app/api/generate
```

### Query Parameters

- `length`: Password length (1 to 100, default: 12)
- `characterMode`: Character set mode ("all", "easyToSay", or "easyToRead", default: "all")
- When `characterMode="all"`, you can also use:
  - `uppercase`: Include uppercase letters (boolean, default: true)
  - `lowercase`: Include lowercase letters (boolean, default: true)
  - `numbers`: Include numbers (boolean, default: true)
  - `symbols`: Include symbols (boolean, default: true)

### Examples

Default password (12 characters):

```
https://passgenfly.netlify.app/api/generate
```

Custom 16-character password with all character types:

```
https://passgenfly.netlify.app/api/generate?length=16
```

Easy-to-say password:

```
https://passgenfly.netlify.app/api/generate?characterMode=easyToSay
```

Password with only lowercase and numbers:

```
https://passgenfly.netlify.app/api/generate?uppercase=false&symbols=false
```

### Response Format

```json
{
  "password": "X4$9aB!pR2@kL7",
  "strength": {
    "score": 85,
    "label": "Strong"
  },
  "options": {
    "length": 16,
    "uppercase": true,
    "lowercase": true,
    "numbers": true,
    "symbols": true,
    "easyToSay": false,
    "easyToRead": false
  }
}
```

In the `easyToSay` and `easyToRead` modes the four character type switches are ignored.

## Running locally

Needs Node 24.

```sh
git clone https://github.com/sanamhub/passgen.git
cd passgen
npm ci
npm run dev
```

The app runs on http://localhost:4173 and the same server answers http://localhost:4173/api/generate.

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests |
| `npm run coverage` | Tests with coverage |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run build` | Production build in `dist` |

## Layout

- `src/utils` holds the generator and the API logic, shared by the web app, the Netlify function and the dev server.
- `netlify/functions/api.ts` is the production API.
- React, TypeScript, Vite, Tailwind CSS and a few shadcn/ui components.

## Deployment

Netlify builds `main` and serves the site and the API. GitHub Actions also publishes the web app to GitHub Pages at https://sanamhub.github.io/passgen/.

## Contributing

Pull requests are welcome.
