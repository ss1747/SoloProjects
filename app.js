let currentPath = '';

const foldersList = document.getElementById('folders-list');
const filesList = document.getElementById('files-list');
const breadcrumb = document.getElementById('breadcrumb');
const backBtn = document.getElementById('back-btn');

// Load initial folders
loadFolders('');

async function loadFolders(path) {
    currentPath = path;

    try {
        const query = path ? `?path=${encodeURIComponent(path)}` : '';
        const response = await fetch(`/api/folders${query}`);
        const data = await response.json();

        if (!response.ok) {
            showError(foldersList, 'Error loading folders');
            showError(filesList, 'Error loading files');
            return;
        }

        // Update breadcrumb
        updateBreadcrumb(data.currentPath);

        // Render folders
        renderFolders(data.folders);

        // Render files
        renderFiles(data.files);

        // Show/hide back button
        backBtn.style.display = path ? 'block' : 'none';
    } catch (error) {
        console.error('Error:', error);
        showError(foldersList, 'Failed to load folders');
        showError(filesList, 'Failed to load files');
    }
}

function renderFolders(folders) {
    foldersList.innerHTML = '';

    if (folders.length === 0) {
        foldersList.innerHTML = '<p class="empty">No folders found</p>';
        return;
    }

    folders.forEach(folder => {
        const div = document.createElement('div');
        div.className = 'item folder';
        div.innerHTML = `
            <span class="item-icon">📁</span>
            <span class="item-name">${escapeHtml(folder.name)}</span>
        `;
        div.addEventListener('click', () => loadFolders(folder.path));
        foldersList.appendChild(div);
    });
}

function renderFiles(files) {
    filesList.innerHTML = '';

    if (files.length === 0) {
        filesList.innerHTML = '<p class="empty">No files found</p>';
        return;
    }

    files.forEach(file => {
        const div = document.createElement('div');
        div.className = 'item file';
        div.innerHTML = `
            <span class="item-icon">${getFileIcon(file.name)}</span>
            <span class="item-name">${escapeHtml(file.name)}</span>
            <span class="item-size">${formatFileSize(file.size)}</span>
        `;
        div.addEventListener('click', () => downloadFile(file.path));
        div.style.cursor = 'pointer';
        filesList.appendChild(div);
    });
}

function updateBreadcrumb(path) {
    if (!path || path === '/') {
        breadcrumb.textContent = 'Home';
        return;
    }

    const parts = path.split('/').filter(p => p);
    const links = ['Home'];

    parts.forEach((part, index) => {
        links.push(part);
    });

    breadcrumb.textContent = links.join(' / ');
}

function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const icons = {
        'pdf': '📄',
        'doc': '📄',
        'docx': '📄',
        'txt': '📝',
        'jpg': '🖼️',
        'jpeg': '🖼️',
        'png': '🖼️',
        'gif': '🖼️',
        'mp4': '🎬',
        'mp3': '🎵',
        'zip': '🗜️',
        'rar': '🗜️',
        'xlsx': '📊',
        'csv': '📊',
        'js': '📜',
        'html': '🌐',
        'css': '🎨'
    };
    return icons[ext] || '📎';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

function downloadFile(filePath) {
    window.location.href = `/api/file?path=${encodeURIComponent(filePath)}`;
}

function showError(element, message) {
    element.innerHTML = `<p class="empty">${escapeHtml(message)}</p>`;
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Back button functionality
backBtn.addEventListener('click', () => {
    if (currentPath) {
        const parts = currentPath.split('/').filter(p => p);
        parts.pop();
        const newPath = parts.join('/');
        loadFolders(newPath);
    }
});
