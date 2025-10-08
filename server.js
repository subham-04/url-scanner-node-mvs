const express = require('express');
const playwright = require('playwright');
const app = express();
const port = 3000;

// ********************************************
// CORS Middleware: Allows the browser client to fetch from this API
// ********************************************
app.use((req, res, next) => {
    // Allows requests from any origin for testing purposes
    res.setHeader('Access-Control-Allow-Origin', '*'); 
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight OPTIONS requests (required by browsers for POST)
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});
// ********************************************

app.use(express.json());

// API endpoint to capture the screenshot
app.post('/api/screenshot', async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).send({ error: 'URL is required in the request body.' });
    }

    let browser;
    try {
        console.log(`Starting capture for URL: ${url}`);
        
        // 1. Launch the headless browser (Chromium is the default)
        // Note: The Docker image already includes all required dependencies
        browser = await playwright.chromium.launch();
        const context = await browser.newContext({
             viewport: { width: 1280, height: 720 }
        });
        const page = await context.newPage();

        // 2. Navigate to the URL
        await page.goto(url, { timeout: 30000, waitUntil: 'load' });

        // 3. Wait for network activity to settle
        await page.waitForLoadState('networkidle');

        // 4. Take the screenshot (return a Buffer)
        const screenshotBuffer = await page.screenshot({ 
            fullPage: true,
            type: 'png' // Specify the image type
        });
        
        console.log(`Screenshot captured successfully.`);

        // 5. Send the raw PNG image buffer back in the response
        res.setHeader('Content-Type', 'image/png');
        res.send(screenshotBuffer);

    } catch (e) {
        console.error(`Error during screenshot for ${url}:`, e);
        res.status(500).send({ error: `Failed to capture screenshot: ${e.message}` });
    } finally {
        if (browser) {
            // 6. Close the browser
            await browser.close();
        }
    }
});

app.listen(port, () => {
    console.log(`Node.js screenshot service listening on port ${port}`);
});
