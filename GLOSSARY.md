# Silly Machines

Silly Machines is a chain-reaction puzzle game for one child of 4 to 5 years. A character wants one thing, and the child completes a machine that brings it.

## People

**Child**:
The one player of the game, 4 to 5 years old, who reads numbers but no words.
_Avoid_: User, player, kid

**Parent**:
The adult who sets the time limits and uses the parent area.
_Avoid_: Admin, grown-up, guardian

**Maker**:
The one who makes the levels, the pictures and the sounds.
_Avoid_: Designer, author

**Professor Fluff**:
The inventor who lives in the workshop, shows new parts, and goes to bed when the play time is over.

## Places and levels

**Place**:
One of the 5 worlds: Castle, Farm, Kitchen, Sea and Space. The Castle has 24 levels, on two pages of 12. The number for the other places is open.
_Avoid_: Theme, world, chapter

**Level**:
One machine with one wish.
_Avoid_: Puzzle, stage, invention

**Lesson**:
One of the first 4 levels of the Castle. It has one gap, teaches one part, and starts its machine when the child chooses a part.
_Avoid_: Tutorial, training

**Way**:
The dotted line from the first ball to the character. It comes from the run of the solution. It shows while she builds, and it is hidden while the machine runs.
_Avoid_: Path, trail, solution line

**Character**:
The one that wants something in a level.
_Avoid_: Customer, friend, pal

**Wish**:
The one thing that the character wants.
_Avoid_: Goal, task, mission

## The machine

**Machine**:
Everything that moves or stands in a level, from the first ball to the wish.

**Piece**:
One fixed or moving thing that a level puts in its machine, for example a shelf or a cart. The child cannot change it.
_Avoid_: Object, element

**Mover**:
A thing that a run records: a moving piece, or the part in a gap.
_Avoid_: Body (only the physics code uses it)

**Thing**:
A mover or a fixed piece with its body in the physics. Only the physics code uses this word.

**Gap**:
An empty place in the machine that the child fills.
_Avoid_: Slot, hole, empty place in code

**Part**:
A thing that the child can put in a gap. It has the same body, picture and job in every level.
_Avoid_: Tool, item, piece

**Electrical part**:
A part that works only with power from a wire: the fan and the magnet. The other parts work when a thing touches them.
_Avoid_: Machine, device

**Force**:
What an electrical part does to the things near it while it works: the wind of the fan or the pull of the magnet. It lasts for a fixed time.
_Avoid_: Field, effect (an effect belongs to an ending)

**Steel ball**:
A grey ball of metal. The magnet pulls it, and the fan does not move it.

**Menu**:
The 2 to 4 parts that open at a gap. They are the same at every gap of a level.

**Placement**:
The part in each gap, or nothing.
_Avoid_: Answer, setup

**Solution**:
A placement that wins.

**Link**:
The wire from a button to an electrical part, or to a gap that needs one. A touch of the button gives power to the other end.

## The run

**Run**:
One time through the machine after a press on go, from the first movement to its end.
_Avoid_: Play, attempt, try

**Goal**:
The touch that wins a level: the mover that must arrive, and the target that it must touch. Only the level data uses this word.
_Avoid_: Goal for the wish of the character

**Stop**:
The gap where a failed run ended: the first gap that the chain did not pass.
_Avoid_: Fail, error, mistake

**Cue**:
A sound of a run with its time.

**Hint**:
The pulse that shows where to tap next: the stop, an empty gap, or go. It never shows which part.
_Avoid_: Help, tip, clue

**Opening scene**:
The short scene at the start of a level where the character shows its wish.
_Avoid_: Intro, cutscene

**New-part scene**:
The short scene before a level where Professor Fluff pulls a new part out of his pocket and shows its job. It shows once for each part.
_Avoid_: Tutorial, demo

**Ending**:
The short clip of the character that gets its wish.
_Avoid_: Reward, cutscene

## Screens and music

**Workshop**:
The home screen, where Professor Fluff lives.
_Avoid_: Title screen, menu

**Door**:
The picture in the workshop that opens a place.

**Loop**:
The background music of the workshop or of one place.
_Avoid_: Song, track, soundtrack

**Parent check**:
The multiplication question that a parent answers after a 3 s hold on the sign in the workshop.
_Avoid_: Parental gate, lock, PIN

**Parent area**:
The adult screen with the time limits, the sound switches, the save code, the reset and the credits.
_Avoid_: Settings, options, admin panel

**Offline state**:
The line in the parent area that tells if every file of the game is stored on the phone: complete, not complete, or not stored.
_Avoid_: Cache status, sync

**Speed readout**:
The frames per second and the time of a run, over the game. The parent area shows and hides it.
_Avoid_: Debug panel, FPS counter

**Save code**:
A text that holds all progress, so that the parent can copy it and restore it.
_Avoid_: Backup, export, password

## Sessions

**Session**:
The levels between a wake-up and the goodbye. It has a time limit in minutes.
_Avoid_: Round, game

**Sun stage**:
The stage of the sun in a session: day, late afternoon, or sunset.
_Avoid_: Level, phase

**Last level**:
The level that starts when the place screen shows the sunset, or when the time of the session is used. The goodbye follows it.
_Avoid_: Final level

**Last-level cue**:
The full-screen sunset before the last level.

**Level allowance**:
The 5 minutes that one level can take. A last level that goes on longer ends after its next run, or after 60 s with no press. Each other level ends in the same way when it goes on longer than this past the time limit of the session or the stop time.
_Avoid_: Level limit, timeout

**Goodbye scene**:
The scene after the last level, from the yawn of the professor to his sleep.

**Night title**:
The dark workshop while the professor sleeps. When the rest time is over, it shows the dawn, and a tap wakes him.

**Rest time**:
The time from the goodbye to the next session start. It ends at the next day start when the day budget of the play day is used.
_Avoid_: Rest, break, cooldown

**Play day**:
The time from one day start to the next. The day start is 5:00 local time.
_Avoid_: Day (alone), date

**Day budget**:
The minutes that the child can play in a play day. The parent sets it.
_Avoid_: Quota, allowance

**Stop time**:
The local time of the evening after which no new session starts. It is not the stop of a run.
_Avoid_: Bedtime, curfew

**Wake-up scene**:
The scene where a tap wakes the professor and the lamps go on.
