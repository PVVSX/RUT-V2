const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
// Allow URL-encoded bodies too (some clients may not send JSON headers)
app.use(express.urlencoded({ extended: true }));

// Path to portfolio assets
// Path to portfolio assets
const ASSETS_DIR = path.join(__dirname, '../frontend/src/assets/portfolio');
// Path to news assets
const NEWS_DIR = path.join(__dirname, '../frontend/src/assets/news');
fs.ensureDirSync(NEWS_DIR);

// --- NEWS API --- //
const NEWS_FILE = path.join(__dirname, 'news.json');

// Helper to read news
async function getNews() {
    if (!await fs.pathExists(NEWS_FILE)) return [];
    return await fs.readJson(NEWS_FILE);
}

// Multer for News
const newsStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, NEWS_DIR);
    },
    filename: function (req, file, cb) {
        // Timestamp to prevent name collisions
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});
const uploadNews = multer({ storage: newsStorage });

// API: Get All News
app.get('/api/news', async (req, res) => {
    try {
        const news = await getNews();
        res.json(news);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve news' });
    }
});

// API: Create News Item
app.post('/api/news', async (req, res) => {
    try {
        const { date, title, excerpt, details, image } = req.body;
        const news = await getNews();

        const newItem = {
            id: Date.now().toString(),
            image: image || '',
            date: date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
            title,
            excerpt,
            details: details || []
        };

        news.unshift(newItem);
        await fs.writeJson(NEWS_FILE, news, { spaces: 2 });
        res.json({ success: true, item: newItem });
    } catch (error) {
        res.status(500).json({ error: 'Failed to save news item' });
    }
});

// API: Update News Item
app.put('/api/news/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const news = await getNews();

        const index = news.findIndex(n => n.id === id);
        if (index === -1) return res.status(404).json({ error: 'News item not found' });

        news[index] = { ...news[index], ...updates };
        await fs.writeJson(NEWS_FILE, news, { spaces: 2 });
        res.json({ success: true, item: news[index] });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update news item' });
    }
});

// API: Delete News Item
app.delete('/api/news/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let news = await getNews();
        const initialLength = news.length;

        news = news.filter(n => n.id !== id);

        if (news.length === initialLength) {
            return res.status(404).json({ error: 'News item not found' });
        }

        await fs.writeJson(NEWS_FILE, news, { spaces: 2 });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete news item' });
    }
});

// API: Upload News Image
app.post('/api/upload-news', uploadNews.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({ success: true, filename: req.file.filename });
});

// Serve news assets
app.use('/assets/news', express.static(NEWS_DIR));

// --- ABOUT API --- //
const ABOUT_FILE = path.join(__dirname, 'about.json');
const ABOUT_DIR = path.join(__dirname, '../frontend/src/assets/about');
fs.ensureDirSync(ABOUT_DIR);

// Multer for About Profile Image
const aboutStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, ABOUT_DIR);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        cb(null, 'profile-Main' + ext);
    }
});
const uploadAbout = multer({ storage: aboutStorage });

// Helper to read about data
async function getAboutData() {
    if (!await fs.pathExists(ABOUT_FILE)) {
        return {
            name: "Photographer Name",
            title: "Photographer",
            profileImage: "profile-Main.png",
            artistStatement: "",
            biography: "",
            exhibitions: []
        };
    }
    return await fs.readJson(ABOUT_FILE);
}

// API: Get About Data
app.get('/api/about', async (req, res) => {
    try {
        const about = await getAboutData();
        res.json(about);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve about data' });
    }
});

// API: Update About Data
app.put('/api/about', async (req, res) => {
    try {
        const updates = req.body;
        const about = await getAboutData();
        const updatedAbout = { ...about, ...updates };
        await fs.writeJson(ABOUT_FILE, updatedAbout, { spaces: 2 });
        res.json({ success: true, data: updatedAbout });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update about data' });
    }
});

// API: Upload About Profile Image
app.post('/api/upload-about-image', uploadAbout.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({ success: true, filename: req.file.filename });
});

// Serve about assets
app.use('/assets/about', express.static(ABOUT_DIR));

// --- MESSAGES API --- //
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

// Helper to read messages
async function getMessages() {
    if (!await fs.pathExists(MESSAGES_FILE)) return [];
    return await fs.readJson(MESSAGES_FILE);
}

// API: Send Message (Contact Form)
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const messages = await getMessages();
        const newMessage = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            name,
            email,
            subject: subject || 'No Subject',
            message,
            read: false
        };

        messages.unshift(newMessage); // Add to beginning (newest first)
        await fs.writeJson(MESSAGES_FILE, messages, { spaces: 2 });

        console.log(`[CONTACT] New message from ${name} (${email})`);
        res.json({ success: true, message: 'Message sent successfully' });
    } catch (error) {
        console.error('[CONTACT] Error saving message:', error);
        res.status(500).json({ error: 'Failed to save message' });
    }
});

// API: Get All Messages
app.get('/api/messages', async (req, res) => {
    try {
        const messages = await getMessages();
        res.json(messages);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve messages' });
    }
});

// API: Delete Message
app.delete('/api/messages/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let messages = await getMessages();
        const initialLength = messages.length;

        messages = messages.filter(m => m.id !== id);

        if (messages.length === initialLength) {
            return res.status(404).json({ error: 'Message not found' });
        }

        await fs.writeJson(MESSAGES_FILE, messages, { spaces: 2 });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete message' });
    }
});

// Serve uploaded images statically so the frontend can preview them immediately 
// (though in dev mode frontend uses its own server, we might need this for admin preview)
app.use('/assets', express.static(ASSETS_DIR));

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const { category, album } = req.body;
        const albumPath = path.join(ASSETS_DIR, category, album);

        // Ensure directory exists
        fs.ensureDirSync(albumPath);
        cb(null, albumPath);
    },
    filename: function (req, file, cb) {
        // Keep original filename or sanitize it
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });

// API: Get all albums
app.get('/api/albums', async (req, res) => {
    try {
        const categories = ['portraits', 'landscapes', 'street', 'documentary'];
        let allAlbums = [];

        for (const category of categories) {
            const catPath = path.join(ASSETS_DIR, category);
            if (await fs.pathExists(catPath)) {
                const albums = await fs.readdir(catPath);
                for (const album of albums) {
                    const albumPath = path.join(catPath, album);
                    const stat = await fs.stat(albumPath);
                    if (stat.isDirectory()) {

                        // Read photos
                        const files = await fs.readdir(albumPath);
                        let photos = files.filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));

                        // Read Metadata (for order)
                        const metadataPath = path.join(albumPath, 'metadata.json');
                        if (await fs.pathExists(metadataPath)) {
                            try {
                                const metadata = await fs.readJson(metadataPath);
                                if (metadata.order && Array.isArray(metadata.order)) {
                                    // Sort photos based on metadata order
                                    // 1. Create a Set for O(1) lookup of existing files
                                    const fileSet = new Set(photos);

                                    // 2. Map order to actual files, filtering out missing ones
                                    // Deduplicate the order list first to prevent React key errors
                                    const uniqueOrder = [...new Set(metadata.order)];
                                    const orderedPhotos = uniqueOrder.filter(f => fileSet.has(f));

                                    // 3. Find files that are NOT in the order list (newly added manually?)
                                    const orderedSet = new Set(orderedPhotos);
                                    const unorderedPhotos = photos.filter(f => !orderedSet.has(f));

                                    // 4. Combine: Ordered + Unordered
                                    photos = [...orderedPhotos, ...unorderedPhotos];
                                }
                            } catch (e) {
                                console.error('Error reading metadata for', album, e);
                            }
                        }

                        // Determine cover image (first image or 'cover.jpg')
                        let cover = photos.length > 0 ? photos[0] : null;
                        const explicitCover = photos.find(p => p.toLowerCase().includes('cover'));
                        if (explicitCover) cover = explicitCover;

                        allAlbums.push({
                            id: `${category}-${album}`,
                            title: album.replace(/_/g, ' '), // convert "Album_Name" to "Album Name"
                            category,
                            folderName: album,
                            coverImage: cover,
                            photoCount: photos.length,
                            photos: photos
                        });
                    }
                }
            }
        }
        res.json(allAlbums);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch albums' });
    }
});

// API: Reorder Photos
app.post('/api/reorder-photos', async (req, res) => {
    try {
        const { category, album, photos } = req.body;
        const albumPath = path.join(ASSETS_DIR, category, album);
        const metadataPath = path.join(albumPath, 'metadata.json');

        // Read existing metadata or create new
        let metadata = {};
        if (await fs.pathExists(metadataPath)) {
            metadata = await fs.readJson(metadataPath);
        }

        // Update order
        metadata.order = photos;

        await fs.writeJson(metadataPath, metadata, { spaces: 2 });
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to save order' });
    }
});

// API: Create Album
app.post('/api/create-album', async (req, res) => {
    try {
        const { category, title } = req.body;
        const folderName = title.replace(/\s+/g, '_'); // "New Album" -> "New_Album"
        const albumPath = path.join(ASSETS_DIR, category, folderName);

        if (await fs.pathExists(albumPath)) {
            return res.status(400).json({ error: 'Album already exists' });
        }

        await fs.ensureDir(albumPath);
        res.json({ success: true, folderName });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create album' });
    }
});

// API: Delete Album (remove folder and all photos)
app.delete('/api/delete-album', async (req, res) => {
    try {
        const { category, album } = req.body || {};
        if (!category || !album) {
            return res.status(400).json({ error: 'Missing category or album' });
        }

        const albumPath = path.join(ASSETS_DIR, category, album);
        if (!(await fs.pathExists(albumPath))) {
            return res.status(404).json({ error: 'Album not found' });
        }

        await fs.remove(albumPath);
        res.json({ success: true });
    } catch (error) {
        console.error('[DELETE ALBUM] error', error);
        res.status(500).json({ error: 'Failed to delete album' });
    }
});

// API: Upload Photos
// Uses 'photos' as the field name
app.post('/api/upload', upload.array('photos'), (req, res) => {
    res.json({ success: true, files: req.files.map(f => f.filename) });
});

// API: Delete Photo
app.delete('/api/delete-photo', async (req, res) => {
    try {
        // Support both JSON and urlencoded payloads; guard against missing body
        const { category, album, photo } = req.body || {};

        if (!category || !album || !photo) {
            return res.status(400).json({ error: 'Missing category, album, or photo' });
        }
        const filePath = path.join(ASSETS_DIR, category, album, photo);

        console.log(`[DELETE] Request for: ${category}/${album}/${photo}`);
        console.log(`[DELETE] Target path: ${filePath}`);

        if (await fs.pathExists(filePath)) {
            await fs.remove(filePath);

            // Allow metadata update to fail silently specifically for delete to prevent blocking
            try {
                const metadataPath = path.join(ASSETS_DIR, category, album, 'metadata.json');
                if (await fs.pathExists(metadataPath)) {
                    const metadata = await fs.readJson(metadataPath);
                    if (metadata.order && Array.isArray(metadata.order)) {
                        metadata.order = metadata.order.filter(p => p !== photo);
                        await fs.writeJson(metadataPath, metadata, { spaces: 2 });
                    }
                }
            } catch (metaErr) {
                console.error('[DELETE] Metadata update warning:', metaErr);
            }

            res.json({ success: true });
        } else {
            console.error(`[DELETE] File not found: ${filePath}`);
            res.status(404).json({ error: 'Photo not found' });
        }
    } catch (error) {
        console.error('[DELETE] Server Error:', error);
        res.status(500).json({ error: 'Failed to delete photo' });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
