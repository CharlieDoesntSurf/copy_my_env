# Prompts you can copy

Read the [original project prompt](original.md) to see how this guide started.

Open the **app repository** in Codex. Choose a prompt below and paste its full text into a new chat. Each asks for a change, a boundary and a way to verify the result.

| Goal | Prompt | How to tell it worked |
| --- | --- | --- |
| Set up this Mac | [Workspace setup](setup.md) | Check the tool list and open the new sibling repository. |
| Build a complete first version | [One-shot app build](one-shot.md) | Save two notes, reload and search. No account or API key is needed. |
| Adapt a visual reference | [Study front-end styles](style-study.md) | The same controls still work with long text, keyboard navigation and a narrow viewport. |
| Use another developer’s library | [Reuse published code](reuse-code.md) | The app formats timestamps through a tested wrapper and records its dependency version. |

Start with setup, then paste the one-shot build prompt in the new app. The final two prompts extend that result independently. The [project context guide](../project_context/README.md) sets up the matching brief and repository rules.

## Adapt the prompt

Replace the person, the action and the acceptance test together. For a reading list, for example, a reader adds a book, marks it finished and sees the completed count survive a reload. Keep stable team conventions in `AGENTS.md`, product decisions in `BRIEF.md` and the change you want today in the prompt.

For a focused second pass, give Codex the exact reproduction steps and the expected result.

> At 390 px, save a note containing one 300-character word. It currently pushes the search box off screen. Keep the word intact and wrap it inside the note. Add a regression check, rerun the build and confirm that the page no longer scrolls sideways.
