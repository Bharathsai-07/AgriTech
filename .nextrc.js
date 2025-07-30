// Next.js configuration for OneDrive compatibility
module.exports = {
  // Disable file system watching for OneDrive folders
  watchOptions: {
    ignored: [
      '**/node_modules/**',
      '**/.next/**',
      '**/.*', // Ignore hidden files
      '**/*~', // Ignore temp files
      '**/*.tmp',
      '**/*.temp',
      '**/desktop.ini',
      '**/Thumbs.db'
    ]
  }
}