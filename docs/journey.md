# The journey through Woven

One drawing, from the first step to the last. It was drawn from the code on December 26, 2026. When a step is added, taken out or proven, change it here too.

## From today’s flow to a cloth you keep

- **Green:** tests cover it, in Chrome
- **Yellow:** it needs a real person to listen, a real phone or Safari

```mermaid
flowchart TD
  OPEN["1. Open the page<br>Today’s cloth is there,<br>the same for everyone"]:::tests --> WATCH["2. Watch her weave<br>Hands and feet<br>pull the threads"]:::tests
  WATCH <--> PAUSE["Press the loom<br>The mix pauses too"]:::tests
  WATCH <--> STILL["You ask for less motion<br>A press weaves one pose"]:::tests
  WATCH <--> PLAY["Play the mix<br>and listen to it"]:::person
  PLAY <--> SILENT["The sound didn’t start<br>It says so. Try again"]:::tests
  WATCH --> DYE["3. Move the crossfader<br>Green for San Francisco,<br>berry for Barcelona"]:::tests
  DYE <--> DAY["Let the day mix<br>The day takes over again"]:::tests
  DYE <--> WEEK["4. Pick another day<br>It keeps what you mixed<br>until you close the page"]:::tests
  DYE --> SAVE["5. Save this cloth<br>A picture with its date"]:::tests
  SAVE <--> FAIL["The picture isn’t saved<br>It says so. Try once more"]:::tests
  SAVE --> PHONE["The same on a real phone,<br>or in Safari"]:::person
  classDef tests fill:#d5ecd9,stroke:#2f7d46,color:#143d20
  classDef person fill:#fde9b8,stroke:#a87400,color:#4a3300
```

- **Turns yellow green:** listening to the mix, and trying it on a real phone and in Safari
