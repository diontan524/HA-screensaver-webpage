// /api/bus-all.js
// export default async function handler(req, res) {
//     const busStops = ['65539', '65531', '65439', '65431']; // All your kiosk stops
//     if (!process.env.LTA_KEY) {
//         return res.status(500).json({ error: 'LTA_KEY environment variable is missing.' });
//     }
//     try {
//         const results = await Promise.all(
//             busStops.map(code => 
//                 fetch(`https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=${code}`, {
//                     headers: { AccountKey: process.env.LTA_KEY },
//                     'accept': 'application/json'
//                 }).then(r => r.json())
//             )
//         );

//         res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=10');
//         return res.status(200).json(results);
//     } catch (err) {
//         return res.status(500).json({ error: "Fetch failed" });
//     }
// }

export default async function handler(req, res) {
    const busStops = ['65539', '65531', '65439', '65431'];

    if (!process.env.LTA_KEY) {
        return res.status(500).json({ error: 'LTA_KEY environment variable is missing.' });
    }

    try {
        const results = await Promise.all(
            busStops.map(async (code) => {
                try {
                    const r = await fetch(
                        `https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=${code}`,
                        {
                            headers: {
                                AccountKey: process.env.LTA_KEY,
                                accept: 'application/json',
                            },
                        }
                    );

                    if (!r.ok) {
                        const body = await r.text();
                        return { BusStopCode: code, error: `LTA ${r.status}`, detail: body.slice(0, 200) };
                    }

                    return await r.json();
                } catch (e) {
                    return { BusStopCode: code, error: e.message };
                }
            })
        );

        res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=10');
        return res.status(200).json(results);
    } catch (err) {
        return res.status(500).json({ error: 'Fetch failed', detail: err.message });
    }
}