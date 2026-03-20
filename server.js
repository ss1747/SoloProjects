const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Update this path to the folder you want to browse
const BASE_FOLDER = path.join(process.env.HOME, 'Documents/Hiring Folder/Companies Applied'); // Example: '/path/to/your/folder

app.use(cors());
app.use(express.static('.'));

// API endpoint to get folders and files
app.get('/api/folders', (req, res) => {
  try {
    const targetPath = req.query.path ? path.join(BASE_FOLDER, req.query.path) : BASE_FOLDER;
    
    // Security check - prevent directory traversal
    if (!targetPath.startsWith(BASE_FOLDER)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const items = fs.readdirSync(targetPath);
    const folders = [];
    const files = [];

    items.forEach(item => {
      const itemPath = path.join(targetPath, item);
      const stat = fs.statSync(itemPath);
      const relativePath = path.relative(BASE_FOLDER, itemPath);

      if (stat.isDirectory()) {
        folders.push({
          name: item,
          type: 'folder',
          path: relativePath
        });
      } else {
        files.push({
          name: item,
          type: 'file',
          path: relativePath,
          size: stat.size
        });
      }
    });

    // Sort folders by name
    folders.sort((a, b) => a.name.localeCompare(b.name));
    files.sort((a, b) => a.name.localeCompare(b.name));

    res.json({
      folders,
      files,
      currentPath: path.relative(BASE_FOLDER, targetPath) || '/'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API endpoint to download or view file
app.get('/api/file', (req, res) => {
  try {
    const filePath = path.join(BASE_FOLDER, req.query.path);
    
    // Security check
    if (!filePath.startsWith(BASE_FOLDER)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.download(filePath);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Folder Browser running at http://localhost:${PORT}`);
  console.log(`📁 Browsing folder: ${BASE_FOLDER}\n`);
});
