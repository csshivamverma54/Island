# Managing public exhibits

[The catalog](../src/catalog.ts) is trusted project source. Keep private drafts, datasets and secrets outside the repository, public directory and build inputs. The public flag is a build assertion. It does not provide access control.

## Switch products

1. Change config.featuredProjectId from gesturebridge to student-score-prediction or another catalog ID. Keep previous records.
2. Run `npm run build` and `npm run preview`. Check /featured, /map and /projects. Visit /featured/gesturebridge to inspect the archived presentation.
3. For a new product add a PortfolioProject record with a unique lowercase slug. Include an original local route, short description, features, technology, ordered architecture triples, sourced results, limitations, milestones, verified links and brand accent. The original route can be /projects. Aliases are lowercase matching phrases. Extra projects appear in the Observatory Objects list.
4. Put approved media in public/exhibit. Provide path and caption pairs with a landscape preview first. Optional logo and video paths also use /exhibit/. The gallery prefers the video when presentationMode is video. Set enableLivePreview to false to suppress the link named Open live application. Framing external sites is disabled. `node tools/product-preview.mjs` explicitly recaptures the public GestureBridge demo using a new Chrome session. Review changes before distribution.

## Maintain research

Research is maintained in [src/innovation/research.ts](../src/innovation/research.ts). Follow the [research content guide](RESEARCH_CONTENT_GUIDE.md) for public studies, physical exhibits and document validation.

`npm run build` validates the catalog before type checking, bundling and writing the static indexes. It rejects duplicates, missing configured media, unsafe link forms and any research record without explicit public status. Review content and licensing separately. Nothing in a static application protects confidential records.
