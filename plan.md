# Silent Typing: project plan

Mouth a phrase to your webcam and the app types and speaks it.

- **Hackathon:** AWS Amplify Your Ideas, category `#social-good`
- **Deadline:** January 15, 2027, 11:59 PM PST (January 16, 1:29 PM IST). We aim to submit on **January 13**.
- **Plan written:** December 14, 2026
- **Official page:** https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas

## 1. Problem and users

People who can move their lips but have no usable voice, for example after a tracheostomy or laryngectomy, or during voice loss, need a fast way to say everyday things. Typing can be slow or hard for some of them.

It will not suit people whose condition also limits lip movement. It is a communication aid, not a medical device, and must not be relied on for emergencies.

## 2. Scope

The app recognises a **personal set of phrases**, learned from the user's own recordings. It does not read any word from any face.

**Must have**
- Record a phrase several times
- Mouth a phrase, see the top three guesses, tap the right one
- Speak the chosen phrase aloud and add it to the typed text
- Add, edit and delete phrases
- Sign in, with data saved per user
- A large, simple interface that works by tap or keyboard

**Should have**
- Starter phrase sets (home, hospital, work)
- Corrections saved as new examples
- Automatic start and stop, so no key has to be held
- A try-it mode that needs no account, for judges

**Not doing:** open-vocabulary lip reading, other languages, native mobile apps, uploading video.

## 3. How it works

1. The browser reads lip landmarks from the webcam with MediaPipe Face Landmarker.
2. Points are centred, levelled and scaled, so head position and camera distance matter less.
3. The new attempt is compared with the user's recordings using dynamic time warping (nearest match).
4. The top three phrases are shown. The browser's built-in speech reads the chosen one.

This needs no model training and no server-side inference. If accuracy is not good enough, the next step is a small temporal CNN that turns each recording into a vector for matching. The earlier lip-reading CNN (MIRACL-VC1_CNN) will not be used in the app: its dataset is for research only, and the 91.56% model is not saved in the repo. We can mention it in the article as earlier work.

| Part | Choice |
|---|---|
| Front end | React, Vite, TypeScript |
| Hosting | Amplify Hosting |
| Sign-in | Amplify Auth |
| Data | Amplify Data: phrases and lip-point recordings, private to each user |
| Recognition | In the browser |
| Speech | Browser speech synthesis |

**Privacy:** video never leaves the device. Lip-point recordings are still personal data, so users can delete all of them.

## 4. Schedule

| Phase | Dates | Work | Done when |
|---|---|---|---|
| 0. Setup | Dec 14–15 | Join the hackathon, read the rules, set up AWS, install the Amplify skill | Eligibility confirmed and install proof saved |
| 1. Recognition test | Dec 15–20 | Bare test page, record and score | Go/no-go result (section 5) |
| 2. Core app | Dec 21–27 | Record, recognise, speak, sign-in, saved data | Live at a public URL |
| 3. Polish and test | Dec 28 – Jan 3 | Try-it mode, accessibility, testing with other people | At least 5 people have tried it and major faults are fixed |
| 4. Story | Jan 4–10 | Video, article, README | All drafts complete |
| 5. Submit | Jan 11–13 | Final checks and submission | Submitted |

Jan 14–15 is emergency buffer only.

## 5. Go/no-go test (December 20)

**Update, December 30:** the test is late, so it is now 10 phrases, 5 recordings each, then 3 attempts per phrase (30 attempts), with the same targets. If it passes, we go with a smaller phrase set and say so openly.

20 phrases, 5 recordings each, then 3 new attempts per phrase (60 attempts).

| Result (right phrase first / in top three) | Decision |
|---|---|
| At least 85% / 95% | Go |
| Not met with 20, but met with 10 | Go with a smaller phrase set, and say so openly |
| Not met with 10, after two days of fixes | Switch ideas |

These targets are our own, not hackathon rules. Also record one test session on a different day, with different lighting, to see how much accuracy drops.

## 6. Amplify skill (do this before writing app code)

The submission needs proof that the Amplify skill was installed in the AWS Agent Toolkit **and used to build the app**.

1. Have an AWS account with credentials set up.
2. Install AWS CLI v2 (2.35.0 or newer). It is not installed on this Mac. Node 22.19.0 is already new enough.
3. Run `aws configure agent-toolkit`.
4. Run `aws agent-toolkit add-skill --skill-name aws-amplify`.
5. Restart Claude Code.
6. Keep proof: screenshots of the install, the installed skill, and the sessions where it is used.

Sources: [Amplify agent docs](https://docs.amplify.aws/react/develop-with-ai/agent-plugins/) and [Agent Toolkit CLI guide](https://aws.amazon.com/blogs/developer/get-started-with-the-agent-toolkit-for-aws-in-the-aws-cli/). Check the commands against these pages when running them.

## 7. Submission checklist

- [ ] Proof of Amplify skill install and use
- [ ] App deployed on Amplify, within the free tier
- [ ] Public URL that stays up through judging
- [ ] Public GitHub repo with code, README and an OSI-approved open source license
- [ ] Demo video under 3 minutes: public on YouTube, Vimeo, Facebook Video or Youku; says the competition's name aloud; description starts with #AWSAmplifyCompetition; no third-party trademarks or unlicensed music
- [ ] Article of 500+ words on AWS Builder Center, with the category and links to the app, repo and video: overview, problem and why it matters, "aha" moment, a tip or resource, lessons and what we would change, running cost
- [ ] Category tag `#social-good`
- [ ] App not published before

Judging is four equal parts: technical innovation and originality, craft and execution, usefulness and impact, creativity and storytelling.

If we reach the finalists, keep the week of February 1 free for revisions.

## 8. Risks

| Risk | What we do |
|---|---|
| Accuracy too low | Test first, shrink the phrase set, show three guesses |
| Similar-looking phrases get confused ("pat", "bat", "mat" look alike) | Warn when a new phrase is too close to an existing one, and pick distinct starter phrases |
| Lighting or camera changes accuracy | Test across setups and guide face position on screen |
| Judges will not record many examples | Try-it mode with 5 phrases and 2 recordings each |
| Claims sound bigger than the app | Say "personal phrases" everywhere, and publish measured accuracy |
| Running costs | Keep recognition in the browser and set an AWS budget alert |

## 9. Open questions

- Eligibility (rules checked Dec 14): India is not on the excluded list. Entrants must be 18 or older with a builder.aws.com profile, and not Amazon or AWS employees, their family or household.
- Team: solo or up to 5, one entry per person or team, one prize per winning team.
- AI-assisted building (rules dated Dec 9, checked Dec 14): the competition terms contain no AI-tool rule and no rule on work started before Dec 7. The separate AWS Builder Terms have not been checked.
- Do you know someone who would use this? Real feedback would strengthen the article, with their consent.
