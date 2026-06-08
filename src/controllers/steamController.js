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

        const statsUrl = `https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v0001/?appid=${appId}&key=${apiKey}&steamid=${steamId}`;
        const statsRes = await fetch(statsUrl);
        const statsData = await statsRes.json();

        if (!statsData.playerstats || !statsData.playerstats.success) {
            return res.json([]); 
        }

        const schemaUrl = `https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key=${apiKey}&appid=${appId}`;
        const schemaRes = await fetch(schemaUrl);
        const schemaData = await schemaRes.json();

        const schemaAchievements = schemaData.game?.availableGameStats?.achievements || [];
        const userAchievements = statsData.playerstats.achievements || [];

        const unlockedDetails = userAchievements
            .filter(a => a.achieved === 1)
            .map(unlocked => {
                const details = schemaAchievements.find(s => s.name === unlocked.apiname);
                return {
                    id: unlocked.apiname,
                    name: details ? details.displayName : unlocked.apiname,
                    icon: details ? details.icon : '',
                    unlockTime: unlocked.unlocktime
                };
            })
            .sort((a, b) => b.unlockTime - a.unlockTime);

        res.json(unlockedDetails.slice(0, 4));
    } catch (error) {
        console.error("Error fetching achievements:", error);
        res.status(500).json({ error: "Failed to fetch achievements" });
    }
};

module.exports = {
    getLibrary,
    getRecentGames,
    getAchievements
};
