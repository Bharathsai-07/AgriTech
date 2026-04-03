#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧹 Cleaning up build artifacts...');

// Use native removal first because OneDrive and Windows can make rimraf fail on .next internals.
function removeWithRetries(targetPath) {
  fs.rmSync(targetPath, {
    recursive: true,
    force: true,
    maxRetries: 8,
    retryDelay: 150,
  });
}

// Function to safely remove directory
function safeRemoveDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return;
  }

  console.log(`Removing ${dirPath}...`);

  try {
    removeWithRetries(dirPath);
    return;
  } catch (nativeError) {
    try {
      execSync(`rimraf "${dirPath}"`, { stdio: 'inherit' });
      return;
    } catch (rimrafError) {
      // Last resort for locked/corrupt .next entries: rename and continue so next dev can recreate fresh output.
      if (dirPath === '.next') {
        try {
          const staleName = `.next_stale_${Date.now()}`;
          fs.renameSync(dirPath, staleName);
          console.warn(`Warning: Could not fully remove .next, moved it to ${staleName}`);
          return;
        } catch (renameError) {
          console.warn(`Warning: Could not remove ${dirPath}:`, renameError.message);
          return;
        }
      }

      console.warn(`Warning: Could not remove ${dirPath}:`, rimrafError.message);
    }
  }
}

// Clean up directories that might cause issues
safeRemoveDir('.next');
safeRemoveDir('node_modules/.cache');
safeRemoveDir('.cache');

// Check for OneDrive sync conflicts
const checkForSyncConflicts = (dir) => {
  try {
    const files = fs.readdirSync(dir, { withFileTypes: true });
    for (const file of files) {
      if (file.name.includes(' - Copy') || file.name.includes('_conflict_')) {
        console.warn(`⚠️  OneDrive sync conflict detected: ${file.name}`);
        console.warn('   Please resolve OneDrive sync conflicts and try again.');
      }
      if (file.isDirectory() && !file.name.startsWith('.') && !file.name.includes('node_modules')) {
        checkForSyncConflicts(path.join(dir, file.name));
      }
    }
  } catch (error) {
    // Ignore errors for directories we can't read
  }
};

console.log('🔍 Checking for OneDrive sync conflicts...');
checkForSyncConflicts('.');

console.log('🚀 Starting development server...');

// Start the development server
try {
  execSync('next dev', { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Failed to start development server:', error.message);
  process.exit(1);
}