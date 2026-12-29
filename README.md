# O Inquilino

The site of Dan Si's poem *O Inquilino*: the film of the whole poem, filling the
screen, in Portuguese, English and Spanish.

The films play from [YouTube](https://www.youtube.com/@dansescritor). Which video
plays is set in one place, `src/films.js`: for each language a `wide` film
(computers, a phone on its side) and a `tall` one (a phone held upright). While
`tall` is `null`, an upright phone plays the wide film. All of them run to the
same clock, so changing the language or turning the phone keeps the place.

- `?lang=en` and `?lang=es` open the site in English or Spanish; Portuguese is the default.
- The language buttons sit in the black under the film, never over YouTube's player: its terms forbid that.

```bash
npm install
npm run dev      # http://127.0.0.1:5180
npm run build    # static bundle in dist/
```

A push to `main` publishes the site.

## The poem

`tools/structure.json` is the poem, `structure.en.json` and `structure.es.json`
its translations. The 24 plates are in `images/`.

## The earlier site

Until December 2026 this was a poem to scroll through, drawn plate by plate. All
of it, with its music and its art, is kept on the branch `scrolling-site`.
