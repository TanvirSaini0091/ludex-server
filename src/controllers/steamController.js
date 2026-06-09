const getLibrary = async (req, res) => {
    try {
        const steamId = req.user._json.steamid;
        const apiKey = process.env.STEAM_API_KEY;
        
        const url = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${apiKey}&steamid=${steamId}&format=json&include_appinfo=true&include_played_free_games=true`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        res.json(data.response);
    } catch (error) {
        console.error("Error fetching Steam library:", error);
        res.status(500).json({ error: "Failed to fetch library" });
    }
};

const getRecentGames = async (req, res) => {
    try {
        const steamId = req.user._json.steamid;
        const apiKey = process.env.STEAM_API_KEY;
        
        const url = `https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v0001/?key=${apiKey}&steamid=${steamId}&format=json`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        res.json(data.response);
    } catch (error) {
        console.error("Error fetching recent games:", error);
        res.status(500).json({ error: "Failed to fetch recent games" });
    }
};

const getAchievements = async (req, res) => {
    try {
        const steamId = req.user._json.steamid;
        const apiKey = process.env.STEAM_API_KEY;
        const appId = req.params.appid;

        // 1. Get the player's current stats (unlocked achievements)
        const statsUrl = `https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v0001/?appid=${appId}&key=${apiKey}&steamid=${steamId}`;
        const statsRes = await fetch(statsUrl);
        const statsData = await statsRes.json();

        // 2. Get the global schema for the game (ALL achievements)
        const schemaUrl = `https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key=${apiKey}&appid=${appId}`;
        const schemaRes = await fetch(schemaUrl);
        const schemaData = await schemaRes.json();

        const schemaAchievements = schemaData.game?.availableGameStats?.achievements || [];
        const userAchievements = statsData.playerstats?.achievements || [];

        // 3. Map through the schema and cross-reference with player stats
        const allAchievements = schemaAchievements.map(schemaAch => {
            const userAch = userAchievements.find(ua => ua.apiname === schemaAch.name);
            const isUnlocked = userAch && userAch.achieved === 1;

            return {
                id: schemaAch.name,
                name: schemaAch.displayName || schemaAch.name,
                description: schemaAch.description || 'Hidden achievement.',
                // Use grayscale icon if locked (Steam provides this), fallback to standard icon
                icon: isUnlocked ? schemaAch.icon : (schemaAch.icongray || schemaAch.icon),
                achieved: isUnlocked,
                unlockTime: isUnlocked ? userAch.unlocktime : null
            };
        });

        // 4. Sort: Unlocked first (by most recent), then Locked
        allAchievements.sort((a, b) => {
            if (a.achieved === b.achieved) {
                return (b.unlockTime || 0) - (a.unlockTime || 0);
            }
            return a.achieved ? -1 : 1;
        });

        res.json(allAchievements);
    } catch (error) {
        console.error("Error fetching achievements:", error);
        res.status(500).json({ error: "Failed to fetch achievements" });
    }
};

const getFriends = async (req, res) => {
    try {
        const steamId = req.user._json.steamid;
        const apiKey = process.env.STEAM_API_KEY;

        // Step 1: Get the list of friend IDs
        const listUrl = `https://api.steampowered.com/ISteamUser/GetFriendList/v0001/?key=${apiKey}&steamid=${steamId}&relationship=friend`;
        const listRes = await fetch(listUrl);
        const listData = await listRes.json();

        // If the user's friends list is private or empty
        if (!listData.friendslist || !listData.friendslist.friends) {
            return res.json([]);
        }

        // Extract just the SteamIDs into an array
        const friendIds = listData.friendslist.friends.map(f => f.steamid);

        // The API limits GetPlayerSummaries to 100 IDs at a time.
        // If you have more than 100 friends, we need to slice it or batch it.
        // For now, we will grab the first 100 to keep it safe.
        const idsToFetch = friendIds.slice(0, 100).join(',');

        // Step 2: Get the profile summaries for those IDs
        const summaryUrl = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${apiKey}&steamids=${idsToFetch}`;
        const summaryRes = await fetch(summaryUrl);
        const summaryData = await summaryRes.json();

        // Format the data cleanly for the frontend
        const friends = summaryData.response.players.map(player => ({
            steamid: player.steamid,
            name: player.personaname,
            avatar: player.avatarmedium, // or avatarfull for high-res
            state: player.personastate, // 0 = Offline, 1 = Online, 2 = Busy, 3 = Away, 4 = Snooze
            gameInfo: player.gameextrainfo || null // The name of the game they are playing
        }));

        // Optional: Sort so online friends are at the top
        friends.sort((a, b) => {
            if (a.state > 0 && b.state === 0) return -1;
            if (a.state === 0 && b.state > 0) return 1;
            return a.name.localeCompare(b.name);
        });

        res.json(friends);

    } catch (error) {
        console.error("Error fetching friends list:", error);
        res.status(500).json({ error: "Failed to fetch friends list" });
    }
};

module.exports = {
    getLibrary,
    getRecentGames,
    getAchievements,
    getFriends 
};