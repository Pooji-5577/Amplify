# Silent Typing: tasks

See [plan.md](plan.md) for the reasons behind these. Owner: **You** means only you can do it, **Claude** means I do it, **Both** means we do it together.

## Phase 0: Setup (Dec 14–15)

- [x] Join the hackathon on AWS Builder Center (You)
- [x] Read the official rules: country eligibility, team rules, AI tool use (You)
- [ ] Create or confirm an AWS account and set a budget alert (You): account done, Free plan until June 14, 2027; budget alert still to do
- [x] Install AWS CLI v2, 2.35.0 or newer (Both)
- [ ] Sign in to AWS from the terminal (You): not working yet, New Project "Sign in" redirects to resumesignup "Multi-session is not supported"; retry before Phase 2
- [ ] Install the Agent Toolkit and the `aws-amplify` skill, then restart Claude Code (Both): `aws-amplify` v3 installed Dec 14 with `aws agent-toolkit add-skill ... --no-sign-request`; restart and AWS MCP connection still to do
- [x] Save screenshots as proof of the install (You): see `proof/`

## Phase 1: Recognition test (Dec 15–20)

- [x] Build the test page: webcam, lip landmarks, hold space to record (Claude)
- [x] Write the matching code and its unit tests (Claude)
- [x] Choose phrases that look different on the lips (Both; cut from 20 to 10 on Dec 30, list on the test page)
- [ ] Record 5 examples of each phrase (You)
- [ ] Run 30 test attempts and export the data (You)
- [ ] Analyse the confusions and improve the matching (Claude)
- [ ] Repeat one test on another day, in different lighting (You)
- [ ] **Dec 20: go/no-go decision** (Both)

## Phase 2: Core app (Dec 21–27)

- [x] Create the React and Amplify project with the Amplify skill (Claude): in `silent-typing/`, Amplify Gen 3
- [ ] Set up a Git repo and connect it to Amplify Hosting (Both)
- [ ] Add sign-in (Claude): written, untested until AWS sign-in works
- [ ] Add private per-user storage for phrases and lip data (Claude): written, untested until AWS sign-in works
- [x] Build the screen to add, record, edit and delete phrases (Claude)
- [x] Build the speak screen: top three guesses, speech, typed text (Claude)
- [x] Add "delete all my data" (Claude): tested on this device, not yet with an account
- [ ] Deploy to a public URL and check it on a second device (Both)

## Phase 3: Polish and test (Dec 28 – Jan 3)

- [ ] Add a try-it mode that needs no account (Claude)
- [x] Add starter phrase sets (Claude)
- [ ] Save corrections as new examples (Claude)
- [ ] Start and stop recording automatically (Claude)
- [ ] Warn when two phrases are too similar (Claude)
- [ ] Check keyboard use, contrast and text size (Claude)
- [ ] Get at least 5 people to try it, with consent, and note their feedback (You)
- [ ] Fix the major problems found (Claude)
- [ ] Measure and record final accuracy (Both)

## Phase 4: Story (Jan 4–10)

- [ ] Write the README and add an open source license (Claude)
- [ ] Draft the video script, under 3 minutes (Both)
- [ ] Record and edit the video: say "AWS Amplify your Ideas Competition" aloud (You)
- [ ] Draft the article, 500+ words, including running cost (Both)
- [ ] Gather proof that the Amplify skill was used to build the app (Both)

## Phase 5: Submit (Jan 11–13)

- [ ] Test the live URL in a private window (You)
- [ ] Check the repo link works and holds no secrets (Claude)
- [ ] Tag the project `#social-good` (You)
- [ ] Publish the article and video, with #AWSAmplifyCompetition at the start of the video description (You)
- [ ] **Jan 13: submit** (You)

## After submitting

- [ ] Keep the app live through judging (You)
- [ ] If a finalist, revise using judge feedback, week of Feb 1 (Both)
