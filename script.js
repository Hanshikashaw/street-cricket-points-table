const statusMessage = document.getElementById("status");
const tournament = document.getElementById("tournament");
const standingsBody = document.getElementById("standings-body");
const matchResults = document.getElementById("match-results");
const greeting = document.getElementById("greeting");

const welcomeDialog = document.getElementById("welcome-dialog");
const nicknameForm = document.getElementById("nickname-form");
const nicknameInput = document.getElementById("nickname");
const teamForm = document.getElementById("team-form");
const teamSelect = document.getElementById("favourite-team");

const WIN_POINTS = 2;
const TIE_POINTS = 1;

function hasBothScores(match) {
    return Number.isInteger(match.scoreA) && match.scoreA >= 0
        && Number.isInteger(match.scoreB) && match.scoreB >= 0;
}

function calculateStandings(teams, matches) {
    const statsByTeam = new Map();

    for (const name of teams) {
        statsByTeam.set(name, {
            name,
            played: 0,
            won: 0,
            lost: 0,
            tied: 0,
            points: 0,
            runDifference: 0
        });
    }

    for (const match of matches) {
        // Check the scores before updating either team's stats.
        if (!hasBothScores(match)) {
            continue;
        }

        const teamA = statsByTeam.get(match.teamA);
        const teamB = statsByTeam.get(match.teamB);
        const difference = match.scoreA - match.scoreB;

        teamA.played++;
        teamB.played++;
        teamA.runDifference += difference;
        teamB.runDifference -= difference;

        if (difference === 0) {
            teamA.tied++;
            teamB.tied++;
            teamA.points += TIE_POINTS;
            teamB.points += TIE_POINTS;
        } else {
            const winner = difference > 0 ? teamA : teamB;
            const loser = difference > 0 ? teamB : teamA;

            winner.won++;
            winner.points += WIN_POINTS;
            loser.lost++;
        }
    }

    return Array.from(statsByTeam.values()).sort((first, second) => {
        return second.points - first.points
            || second.runDifference - first.runDifference
            || first.name.localeCompare(second.name);
    });
}

function renderStandings(standings, favouriteTeam) {
    standingsBody.replaceChildren();

    for (const team of standings) {
        const row = document.createElement("tr");
        const teamName = document.createElement("th");
        teamName.scope = "row";
        teamName.textContent = team.name;

        if (team.name === favouriteTeam) {
            row.classList.add("favourite");
            teamName.textContent += " (Favourite)";
        }

        row.appendChild(teamName);

        const numbers = [
            team.played,
            team.won,
            team.lost,
            team.tied,
            team.points,
            team.runDifference
        ];

        for (const number of numbers) {
            const cell = document.createElement("td");
            cell.textContent = team.played === 0 ? "no data" : number;
            row.appendChild(cell);
        }

        standingsBody.appendChild(row);
    }
}

function renderMatchResults(matches) {
    for (const match of matches) {
        const item = document.createElement("li");
        const teams = `${match.teamA} vs ${match.teamB}`;
        const result = hasBothScores(match)
            ? `${match.scoreA}–${match.scoreB}`
            : "no data";

        item.textContent = `${teams} (${result})`;
        matchResults.appendChild(item);
    }
}

function showWelcome(teams, standings) {
    for (const team of teams) {
        teamSelect.add(new Option(team, team));
    }

    nicknameInput.addEventListener("input", () => {
        nicknameInput.setCustomValidity("");
    });

    nicknameForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (nicknameInput.value.trim() === "") {
            nicknameInput.setCustomValidity("Enter a nickname.");
            nicknameInput.reportValidity();
            return;
        }

        nicknameForm.hidden = true;
        teamForm.hidden = false;
        teamSelect.focus();
    });

    teamForm.addEventListener("submit", (event) => {
        event.preventDefault();

        greeting.textContent = `Hi, ${nicknameInput.value.trim()}!`;
        renderStandings(standings, teamSelect.value);
        tournament.hidden = false;
        welcomeDialog.close();
    });

    // Let visitors who dismiss the popup still see the standings.
    welcomeDialog.addEventListener("cancel", () => {
        renderStandings(standings, "");
        tournament.hidden = false;
    });

    welcomeDialog.showModal();
}

async function startTournament() {
    try {
        const response = await fetch("./matches.json");

        if (!response.ok) {
            throw new Error("Could not load matches.json");
        }

        const { teams, matches } = await response.json();
        const standings = calculateStandings(teams, matches);

        renderMatchResults(matches);
        showWelcome(teams, standings);
        statusMessage.hidden = true;
    } catch (error) {
        statusMessage.textContent =
            "Could not load the tournament. Check matches.json and run the page through a local server.";
        console.error(error);
    }
}

startTournament();