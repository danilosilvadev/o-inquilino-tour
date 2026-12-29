![O Inquilino](public/preview-pt.jpg)

# O Inquilino

*The Tenant* · *El Inquilino*

The film of Dan Si's poem, in six cantos and thirty-two minutes, with the
narration and the subtitles in Portuguese, English and Spanish.

**[Watch it](https://danilosilvadev.github.io/o-inquilino-tour/)**
· [em português](https://danilosilvadev.github.io/o-inquilino-tour/)
· [in English](https://danilosilvadev.github.io/o-inquilino-tour/en/)
· [en español](https://danilosilvadev.github.io/o-inquilino-tour/es/)

## The poem

`tools/structure.json` is the poem; `tools/structure.en.json` and
`tools/structure.es.json` are its translations. The 24 embroidered plates the
film is set in are in `images/`.

## The site

One screen: the title sewing itself onto the cloth, and then the film.

- **The films** play from [YouTube](https://www.youtube.com/@dansescritor). `src/films.js`
  names them: for each language a wide one, and a vertical one for a phone held
  upright. They all run to the same clock, so changing the language or turning
  the phone keeps the place.
- **The words** on the page, the titles and the link previews' texts are in `src/words.js`.
- **The red title** is lifted from the film itself: `src/art/title-*.mp4`.
- `index.html` is the only page; `/en/` and `/es/` are written from it when the
  site is built. Older `?lang=en` links still work.

```bash
npm install
npm run dev      # http://127.0.0.1:5180
npm run build    # static bundle in dist/
```

A push to `main` publishes the site.

## The earlier site

Until December 2026 this was a poem to scroll through, plate by plate. All of
it, with its music and its art, is kept on the branch
[`scrolling-site`](https://github.com/danilosilvadev/o-inquilino-tour/tree/scrolling-site).
