# Street Cricket Tournament

A webpage for a fictional street cricket tournament, built with HTML, CSS, and JavaScript. It shows match results and calculates the points table from the scores in `matches.json`.

## How to run locally

1. Open the project folder in VS Code.
2. Install the Live Server extension if you don’t already have it.
3. Right-click `index.html` and select **Open with Live Server**.
4. Enter a nickname and choose a favourite team. That team’s row will be highlighted in the points table.

## How the points table works

- A win earns 2 points, a tie earns 1, and a loss earns 0.
- Run difference is total runs scored minus total runs conceded.
- Teams are ranked by points, then by run difference, then alphabetically by team name.
- A match with a missing score shows “no data” and is skipped when calculating the standings. A team with no matches shows “no data” for its stats.
- To try different results, edit `matches.json`, save it, and refresh the page.

## AI tools used

I used ChatGPT as a coding helper. It provided a starter version and helped me understand the standings logic and how to handle missing scores.

## What I checked myself

I tested what happens when a score of zero is changed to a missing score. With the original 52–0 result, Lane Legends had 4 matches played and 5 points. I changed Boundary Boys’ score from `0` to `null` in `matches.json` and refreshed the page. Lane Legends dropped to 3 matches played and 3 points, which confirmed that the incomplete match was skipped.