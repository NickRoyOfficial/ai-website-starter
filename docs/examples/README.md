# See the starter in use

[Open the live gallery](https://nickroyofficial.github.io/ai-website-starter/) to explore both fictional sites. The examples use local Git content and run without accounts or API keys.

| Example | What to try | Launch report |
|---|---|---|
| [Rook Studio](rook-studio.webp) | Browse case studies and try the simulated inquiry form. | [Open report](rook-launch.json) |
| [Field Notes](field-notes.webp) | Read an article, search the archive, and open the RSS feed. | [Open report](field-notes-launch.json) |

![Rook Studio portfolio homepage](rook-studio.webp)

![Field Notes editorial homepage](field-notes.webp)

## Open a working preview

Run either command from an installed checkout. Both serve a fictional site without changing your project.

```sh
pnpm dev --example portfolio
pnpm dev --example editorial
```

Run one at a time and open `http://127.0.0.1:4321/`. To build both sites and refresh their JSON launch reports, run `pnpm examples:build`. Serve `dist-examples/` over HTTP to explore the gallery. The upstream [verification workflow](https://github.com/NickRoyOfficial/ai-website-starter/actions/workflows/verify.yml) also uploads a `website-examples` archive.

The reports come from real local builds and include the HTML, CSS, and JavaScript checks. They flag sample content, preview settings, and pending human reviews. The browser suite exercises navigation, search, responsive layouts, and representative accessibility checks. The contact preview simulates submissions.

Maintainers can publish the gallery after enabling GitHub Actions as the Pages source. Run **Publish examples** on `main` to deploy this demo separately from any client site.
