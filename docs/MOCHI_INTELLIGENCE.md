# Local guide

Press J or select Mochi. Choose Talk to Mochi. Try “Show me GestureBridge”, “How does it work?”, “Does he know Python?”, “Show me his internship experience”, “Give me a quick tour” or “Take me back to the island”.

[Knowledge](../src/companion/knowledge.ts) normalizes text and scores phrases, aliases and single-edit word matches. The active project and previous matching topic supply limited follow-up context. Only predefined text and local route records can be selected. GitHub is an explicit link. A miss yields a statement of uncertainty. This is a constrained retrieval system. It can misunderstand compound questions. Answers are kept in memory for the tab. The localStorage key mochi-v1 stores preferences only.

The default has no network model, credential, analytics, microphone, transcription or persistent transcript. Read aloud uses the browser speech synthesizer only after a visitor enables it. Voice availability and processing depend on that browser and OS. Offline Q&A works after the application loads. A cold offline start requires a local static server.

## Optional provider integration

Implement MochiAIProvider from knowledge.ts and pass the instance to companion in main.ts after obtaining explicit opt-in. initialize prepares the provider. isAvailable checks readiness. choose receives a question, location and the allowed public answer IDs and texts. Return a single ID. Unrecognized IDs, outages and timeouts fall back to the local unknown answer. Remote selections cannot initiate navigation or emit markup.

For Ollama or a browser model, write an adapter implementing the interface. For a hosted OpenAI-compatible service, use a same-origin server that keeps credentials outside the web build, authenticates requests and constrains output to the supplied IDs. Disclose any off-device processing first. No adapter is enabled or paid service required.
