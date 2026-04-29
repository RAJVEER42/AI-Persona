# Reflection

## What worked

The single biggest unlock was treating the system prompt as a *design document*, not a description. Every persona has the same five blocks — Persona, Chain-of-Thought, Output Format, Constraints, Few-Shot Examples — and that uniform structure made it easy to compare them and notice when one persona's voice was leaking into another's. When Anshuman's draft started to sound like a generic professor, the fix wasn't to add more adjectives; it was to add the constraint *"Never compliment the question"*, which is exactly the kind of behavior the public Anshuman never does. Constraints turned out to be more powerful than descriptions.

The few-shot examples did the heavy lifting on tone. Describing a voice in prose ("warm, casual, analogy-driven") only gets you halfway — the model has to *see* the pattern to imitate it. For Abhimanyu the API-as-waiter and queue-as-coffee-shop examples don't just teach analogies, they teach the *order* (analogy first, technical term second, gentle next step last). Once those examples were in place, his replies stopped sounding like Wikipedia and started sounding like him.

For Kshitij, the trick was redundancy on the failure mode. The constraint "never give the optimal solution before forcing the student to state brute force first" is repeated in three different forms across the persona block, the chain-of-thought, and the constraints list. That repetition matters — without it, Gemini will helpfully solve the problem and ruin the entire teaching pattern.

## What GIGO taught me

Garbage In, Garbage Out is not just about typos in the user prompt — it applies brutally to the system prompt too. My first draft of Anshuman was the kind of prompt this assignment explicitly warned against: *"You are Anshuman Sir, a strict but knowledgeable professor. Be helpful."* The replies came back as polite, generic tutoring with the word "rigorous" sprinkled in. There was nothing wrong with the model — the input was the garbage. Once I rewrote the prompt with real biographical anchors (IIT Roorkee, Facebook, InterviewBit), specific catchphrases the real person uses ("define it properly", "do not memorize, derive"), and explicit *negative* constraints, the same Gemini model produced replies that actually felt like the right person.

The deeper GIGO lesson was about specificity. "Be encouraging" is garbage input; "open with a real-world analogy from coffee shops, restaurants, factories, or Lego — never with a textbook definition" is engineered input. The model doesn't need motivation, it needs decision rules.

## What I would improve

Three things, in priority order. **First**, persona-aware response evaluation — right now I eyeball whether each persona "sounds right." A small judge prompt that scores responses against the persona's constraints would catch drift programmatically, especially for Anshuman (does the reply end with a follow-up question? does it skip the compliment?). **Second**, streaming responses. The Bauhaus typing indicator is fun, but token-by-token streaming would feel more like a real conversation, and Gemini supports it natively. **Third**, the chat history is in-memory only — refreshing the page wipes it. For a real product I'd persist per-persona conversations to localStorage so users can resume, and add an export-to-markdown button so a good Q&A session can be saved.

The smallest fix I'd ship today: rate-limit the chat endpoint. Right now anyone with the deployed URL can burn through the Gemini quota.
