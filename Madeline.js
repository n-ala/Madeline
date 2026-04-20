const http = require('http');
const url = require('url');

const reservations = [];

// Create the HTTP server
const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname.replace(/\/$/, ''); // Remove trailing slash
    const method = req.method;

    // Set standard response headers
    res.setHeader('Content-Type', 'application/json');

    // --- POST /api/reservations: Create a new reservation ---
    if (pathname === '/api/reserve_table' && method === 'POST') {
        let body = '';

        // 1. Collect the incoming data payload
        req.on('data', chunk => {
            body += chunk.toString();
        });

        // 2. Process the data and respond
        req.on('end', () => {
            const { name, phone, date, time, guests } = JSON.parse(body);

            // Basic Validation: Ensure all necessary fields are present
            if (!restaurantId || !name || !date || !time || !guests) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ 
                    error: "Missing required reservation fields (name, date, time, guests)" 
                }));
            }
            
            // Log the reservation (simulating a database save)
            const newReservation = {
                id: reservations.length + 1,
                name,
                phone,
                date,
                time,
                guests,
                timestamp: new Date().toISOString()
            };

            reservations.push(newReservation);

            // Success Response: Return 200 Created and the new reservation ID
            res.statusCode = 200; 
            res.end(JSON.stringify({ 
                message: "Table reserved successfully", 
                reservationId: newReservation.id 
            }));
        });
    }

    else if (pathname === '/api/reservations' && method === 'GET') {
        res.statusCode = 200;
        // Return the entire array of reservations
        res.end(JSON.stringify(reservations)); 
    }

    // --- Handle unknown or unsupported routes ---
    else {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: "Route not found or method not supported" }));
    }
});

// Start the server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Minimal Reservation Server running on http://localhost:${PORT}`);
    console.log(`Listening for POST requests at /api/reservations`);

});
