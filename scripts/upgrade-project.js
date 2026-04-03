#!/usr/bin/env node

/**
 * Project Upgrade Script
 * Helps migrate the project to latest versions
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Starting AgriAI Project Upgrade...\n');

// Step 1: Backup package-lock.json
console.log('📦 Step 1: Creating backup...');
try {
  if (fs.existsSync('package-lock.json')) {
    fs.copyFileSync('package-lock.json', 'package-lock.json.backup');
    console.log('✅ Backup created: package-lock.json.backup\n');
  }
} catch (error) {
  console.log('⚠️  Could not create backup:', error.message, '\n');
}

// Step 2: Clean old dependencies
console.log('🧹 Step 2: Cleaning old dependencies...');
try {
  if (fs.existsSync('node_modules')) {
    console.log('   Removing node_modules...');
    execSync('npx rimraf node_modules', { stdio: 'inherit' });
  }
  if (fs.existsSync('package-lock.json')) {
    console.log('   Removing package-lock.json...');
    fs.unlinkSync('package-lock.json');
  }
  if (fs.existsSync('.next')) {
    console.log('   Removing .next cache...');
    execSync('npx rimraf .next', { stdio: 'inherit' });
  }
  console.log('✅ Cleanup complete\n');
} catch (error) {
  console.error('❌ Cleanup failed:', error.message);
  process.exit(1);
}

// Step 3: Install dependencies
console.log('📥 Step 3: Installing updated dependencies...');
console.log('   This may take a few minutes...\n');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('\n✅ Dependencies installed successfully\n');
} catch (error) {
  console.error('❌ Installation failed:', error.message);
  console.log('\n💡 Try running: npm install --legacy-peer-deps\n');
  process.exit(1);
}

// Step 4: Verify installation
console.log('🔍 Step 4: Verifying installation...');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const installedPackages = [
    'next',
    'react',
    'react-dom',
    'typescript',
    'tailwindcss'
  ];
  
  console.log('\n📋 Installed versions:');
  installedPackages.forEach(pkg => {
    const version = packageJson.dependencies[pkg] || packageJson.devDependencies[pkg];
    if (version) {
      console.log(`   ${pkg}: ${version}`);
    }
  });
  console.log('');
} catch (error) {
  console.log('⚠️  Could not verify versions:', error.message, '\n');
}

// Step 5: Check for common issues
console.log('🔧 Step 5: Checking for common issues...');
const checks = [
  {
    name: 'Environment file',
    check: () => fs.existsSync('.env') || fs.existsSync('.env.local'),
    fix: 'Create .env or .env.local with required variables'
  },
  {
    name: 'Tailwind config',
    check: () => {
      const config = fs.readFileSync('tailwind.config.js', 'utf8');
      return config.includes('export default');
    },
    fix: 'Tailwind config should use ES modules (export default)'
  },
  {
    name: 'PostCSS config',
    check: () => {
      const config = fs.readFileSync('postcss.config.js', 'utf8');
      return config.includes('export default');
    },
    fix: 'PostCSS config should use ES modules (export default)'
  }
];

checks.forEach(({ name, check, fix }) => {
  try {
    if (check()) {
      console.log(`   ✅ ${name}`);
    } else {
      console.log(`   ⚠️  ${name}: ${fix}`);
    }
  } catch (error) {
    console.log(`   ⚠️  ${name}: Could not verify`);
  }
});

console.log('\n✨ Upgrade complete!\n');
console.log('📚 Next steps:');
console.log('   1. Review UPGRADE_GUIDE.md for detailed changes');
console.log('   2. Update your environment variables if needed');
console.log('   3. Run: npm run dev');
console.log('   4. Test all features thoroughly\n');
console.log('💡 If you encounter issues:');
console.log('   - Check the console for specific errors');
console.log('   - Run: npm run clean && npm run dev');
console.log('   - See UPGRADE_GUIDE.md for troubleshooting\n');
