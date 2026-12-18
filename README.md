# WorkRadar

WorkRadar shows a marketing manager what needs her decision today without opening Slack, Jira, GitHub or Gmail.

The demo workspace is Nexora Technologies, a digital marketing agency in Bengaluru. You see it as Elena Shekhawat, Digital Marketing Manager. Her twenty people work across seven teams: SEO, Performance Marketing, Social Media, Creative, Brand and Product Marketing, Web Development and Marketing Analytics.

Three pieces of work are in flight:

| Client | Work | Next milestone |
|---|---|---|
| Larkspur Realty, Mumbai | Organic growth | Location landing pages live for Powai, Thane and Andheri |
| Cascade Outfitters, Seattle | Organic and paid search | Winter collection pages live |
| Nexora | Company website | Services pages live on nexora.com |

## Run it

It is a static app with no build step.

```
python3 -m http.server 8080
```

Open http://localhost:8080 and sign in with any details. Sign-in is simulated and nothing leaves the browser. Use **Sign out** in the top bar to return to the sign in page. Every sign in and sign out time is listed in Settings. Changes are saved in local storage. To start again use **Settings → Reset**.

## How it answers the brief

| Brief question | Where it is answered |
|---|---|
| Top work for the day | Today's priorities: work ranked by urgency and impact, each with Assign, Complete and Defer |
| What happened today | Activity today: overnight client email from Seattle and today's updates in Bengaluru, with the source tool |
| What needs immediate attention | The launch panels and the daily briefing: what may slip, why and the first move |
| Who is blocked | Blocked team members: who is waiting, on whom and for how long |

## Pages

- **Sign in.** Sign in or create an account.
- **Today.** Launch panels, the day across Bengaluru and Seattle, blocked team members, priorities, activity, the next meeting, the daily briefing and your own day.
- **Priority feed.** Every open task and handoff ranked by urgency and impact.
- **Handoffs.** Work passing between teams and how long each has waited.
- **Team.** Everyone in the team and whether they are blocked.
- **AI brief.** Insights from the records. Confirmed facts are kept apart from inferred risks.
- **Reports.** Delivery questions answered with small charts, and a table of what could slip next.
- **Search.** Find any task, handoff, person or project. Questions get an answer from the AI assistant.
- **Item and project pages.** Status, the work before and after it, acceptance criteria, activity and comments.
- **Settings.** What each connected tool brings in, who can see and change what, sign in history and who you are viewing as.

Empty states and error states are built in. Disconnect a tool in Settings to see the error banner, or search for something that does not exist to see an empty state.

## How priority is calculated

Each open item gets a score from:

- how close or overdue its date is;
- its priority level;
- how much other work depends on it;
- whether a client milestone is at risk;
- whether it is blocked.

The reasons are shown on every card, so the ranking can be explained.

## AI assistant

`ai.js` writes the daily briefing, sorts blockers by cause and answers questions in search. Every answer is checked against the records before it is shown. If the assistant is unavailable, the app falls back to rules in `core.js`, so it always works.

## Files

| File | Purpose |
|---|---|
| `index.html` | Entry point |
| `app.js` | Pages, layout and actions |
| `core.js` | State, dependency graph, scoring and insights |
| `seed.js` | Demo data |
| `ai.js` | AI assistant layer |
| `styles.css` | Design: Emerald palette and Spectral type |
| `img/` | Team portraits and office photos |

The connectors to Jira, Slack, GitHub and Google Workspace are simulated with sample data.
