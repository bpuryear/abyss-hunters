# Can I read the orders before time starts?

[Before](../evidence/core139/old/fresh.jpg) · [First revision](../evidence/core139/delay/draft.jpg) · [Final at 1280](../evidence/core139/1280/fresh.jpg) · [Final at 1920](../evidence/core139/1920/fresh.jpg)

In 0.138, Open ocean named the boat and weather but omitted the job. A new player had to start the clock to discover the commitment. In 0.139 the same function writes both the menu order and its live counterpart. It includes the return location and hold time. The preview identifies Petrel as a submarine and labels the 22-minute limit. Scenario setup explains which starts run live.

The [Cold Waters briefing](cold-waters.md) prompted a test of what the player knows before committing. The [Sea Power preview](sea-power.md) prompted a second question. When the player requests a chart, does the game respect that choice? Those references come from different versions and sources. The test below concerns Abyss only.

## What the readers missed

Two independent AI readers were each shown one unlabeled screen. The reader of the older menu could name the boat, weather and shortcuts but found no objective. The reader of the first revision recalled both orders, Enter, Space and V. Both questioned what 22 minutes meant. A third reader comparing both preferred the revision but wanted to know who Petrel was and found the layout tighter.

After the wording change, another reader could state the limit, sequence and controls. The reader still questioned what counts as completion and when the hold begins. The time limit remains easy to overlook. This is a small internal reading check with different prompts. It cannot measure a human player's response time, recall under pressure or preference for a game.

## Two failures at launch

- **Keyboard.** Down from Scenario setup used to jump to the left column. Each column now wraps independently. Right, Down, Up visits Scenario setup, Glass Tide and Scenario setup. The two primary choices remain within reach from the lists.
- **Time and camera.** With the ocean module delayed 3.2 seconds, the [earlier probe](../evidence/core139/old/launch.json) recorded a late exterior at 00:03 after Chart had been selected. The old probe recorded two cases without enforcing the new expectations. Its pass flag only indicates recording completed. The failure was intermittent. The other start opened at 00:00.

In the [new delayed-load run](../evidence/core139/clock/launch.json) the game held at 00:00 during the delay. Chart stayed selected and advanced after the player took control. An untouched start opened at 00:00 and ran. Space during the wait kept the exterior paused at 00:00. This tests the split production build. The standalone bundles scene code locally. The game holds time through scene submission. The test observes visibility and the game clock, without measuring when hardware presents pixels.

## Saved progress and return

[Saved menu](../evidence/core139/1280/saved.jpg) · [Backup and older checkpoint](../evidence/core139/saves/recovered.jpg) · [Unavailable battle](../evidence/core139/saves/unavailable.jpg)

The [save checks](../evidence/core139/saves/live.json) used synthetic local saves. They covered returning from dialogs, restoring an earlier campaign, resuming a patrol, a damaged battle slot, a backup and a current battle. The battle starts restored at 04:00 paused. The original fixture values survived the tested interactions. An independent reader distinguished recovery from resuming a checkpoint but wanted to know which campaign the checkpoint belonged to, what progress might be lost and whether 04:00 was elapsed time. Those questions remain open on the menu.

[Keyboard at 1280](../evidence/core139/1280/live.json) · [Keyboard at 1920](../evidence/core139/1920/live.json) · [First departure](../evidence/core139/start/live.json) · [Exterior](../evidence/core139/start/first.jpg) · [Chart](../evidence/core139/start/chart.jpg)

## Repeat the check

Run `npm run build` followed by `npm run offline`. Run each script with a new OUT directory. Use `node tools/nav126.mjs` with WIDTH and HEIGHT set to 1280 and 720, then 1920 and 1080. Run `node tools/saves139.mjs`, `node tools/first126.mjs` and `node tools/launch139.mjs`. These checks used Chromium on Linux with software graphics.

For a human test, randomly assign one menu per unfamiliar player. Ask for the immediate assignment and return obligation without giving hints. After launch, time the first pause and ask how much time is available. Run the saved-menu task separately. Preserve abandonment and wrong turns. A clear briefing still leaves [the larger decision problem](brief.md) unresolved.
