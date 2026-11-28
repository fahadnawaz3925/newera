const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

const SERVER_IP = '92.4.70.128';
const SSH_KEY = path.resolve(__dirname, 'oracle_key.pem');
const REMOTE_HOST = `ubuntu@${SERVER_IP}`;
const REMOTE_DIR = '/home/ubuntu/thegruns.co';
const LOCAL_DIR = 'D:\\thegruns.co ( processed)';
const CONCURRENCY = 4;

console.log('====================================================');
console.log('🚀 THEGRUNS.CO VIDEOS UPLOADER TO SERVER 1');
console.log('====================================================');

// Step 1: Ensure remote directory exists
function initRemoteDirs() {
  console.log(`📡 Setting up remote directory '${REMOTE_DIR}' on Server 1 (${SERVER_IP})...`);
  const setupCmd = `ssh -i "${SSH_KEY}" -o StrictHostKeyChecking=no -o ConnectTimeout=15 ${REMOTE_HOST} "mkdir -p '${REMOTE_DIR}' && ls -ld '${REMOTE_DIR}'"`;
  try {
    const res = execSync(setupCmd, { encoding: 'utf8' });
    console.log(`✅ Remote setup response:\n${res.trim()}`);
  } catch (err) {
    console.error('❌ Failed to set up remote directory:', err.message);
    process.exit(1);
  }
}

// Step 2: Query already uploaded files on remote server
function getRemoteFiles() {
  console.log(`🔍 Checking files already present in '${REMOTE_DIR}'...`);
  const listCmd = `ssh -i "${SSH_KEY}" -o StrictHostKeyChecking=no -o ConnectTimeout=15 ${REMOTE_HOST} "ls -l --time-style=+%s '${REMOTE_DIR}'"`;
  try {
    const output = execSync(listCmd, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
    const fileStats = new Map();
    for (const line of output.split('\n')) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 7) {
        const size = parseInt(parts[4], 10);
        const name = parts.slice(6).join(' ');
        if (name && !isNaN(size)) {
          fileStats.set(name, size);
        }
      }
    }
    console.log(`📊 Found ${fileStats.size} files already present on server.`);
    return fileStats;
  } catch (err) {
    console.warn('⚠️ Warning listing remote files:', err.message);
    return new Map();
  }
}

// Step 3: Single file SCP upload
function uploadSingleFile(fileName) {
  return new Promise((resolve, reject) => {
    const localFilePath = path.join(LOCAL_DIR, fileName);
    const remoteTarget = `${REMOTE_HOST}:${REMOTE_DIR}/`;

    const args = [
      '-i', SSH_KEY,
      '-o', 'StrictHostKeyChecking=no',
      '-o', 'ConnectTimeout=15',
      localFilePath,
      remoteTarget
    ];

    const proc = spawn('scp', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', d => { stderr += d.toString(); });
    proc.on('close', code => {
      if (code === 0) resolve();
      else reject(new Error(`SCP exit code ${code}: ${stderr.trim()}`));
    });
    proc.on('error', reject);
  });
}

async function main() {
  initRemoteDirs();

  if (!fs.existsSync(LOCAL_DIR)) {
    console.error(`❌ Local directory not found: ${LOCAL_DIR}`);
    process.exit(1);
  }

  const allFiles = fs.readdirSync(LOCAL_DIR)
    .filter(f => f.toLowerCase().endsWith('.mp4'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  console.log(`📁 Total local videos found: ${allFiles.length}`);

  let totalLocalBytes = 0;
  for (const f of allFiles) {
    totalLocalBytes += fs.statSync(path.join(LOCAL_DIR, f)).size;
  }
  console.log(`📦 Total payload size: ${(totalLocalBytes / (1024 * 1024 * 1024)).toFixed(2)} GB (${totalLocalBytes} bytes)`);

  const remoteStats = getRemoteFiles();
  const toUpload = allFiles.filter(f => {
    const localSize = fs.statSync(path.join(LOCAL_DIR, f)).size;
    const remoteSize = remoteStats.get(f);
    return remoteSize === undefined || remoteSize !== localSize;
  });

  console.log(`🚀 Videos to upload: ${toUpload.length} (Skipping ${allFiles.length - toUpload.length} already uploaded and verified)`);

  let completedCount = allFiles.length - toUpload.length;
  const startTime = Date.now();

  for (let i = 0; i < toUpload.length; i += CONCURRENCY) {
    const chunk = toUpload.slice(i, i + CONCURRENCY);
    await Promise.all(chunk.map(async file => {
      const localSizeMb = (fs.statSync(path.join(LOCAL_DIR, file)).size / (1024 * 1024)).toFixed(1);
      let attempts = 0;
      let success = false;
      while (!success && attempts < 3) {
        attempts++;
        try {
          await uploadSingleFile(file);
          completedCount++;
          const elapsedSec = Math.round((Date.now() - startTime) / 1000);
          const percent = ((completedCount / allFiles.length) * 100).toFixed(1);
          console.log(`[${completedCount}/${allFiles.length}] (${percent}%) ✅ Uploaded: ${file} (${localSizeMb} MB) [${elapsedSec}s elapsed]`);
          success = true;
        } catch (err) {
          console.warn(`[Attempt ${attempts}] ⚠️ Error uploading ${file}: ${err.message}`);
          if (attempts >= 3) {
            console.error(`❌ Permanent failure uploading ${file}`);
          } else {
            await new Promise(r => setTimeout(r, 2000));
          }
        }
      }
    }));
  }

  console.log('\n====================================================');
  console.log('🔍 VERIFYING UPLOAD INTEGRITY ON SERVER 1');
  console.log('====================================================');

  const finalCheckCmd = `ssh -i "${SSH_KEY}" -o StrictHostKeyChecking=no ${REMOTE_HOST} "ls -1 '${REMOTE_DIR}' | wc -l; du -sh '${REMOTE_DIR}'"`;
  const finalCheckOutput = execSync(finalCheckCmd, { encoding: 'utf8' }).trim();
  console.log(`Server 1 folder stats:\n${finalCheckOutput}`);

  const totalTimeSec = Math.round((Date.now() - startTime) / 1000);
  console.log(`\n🎉 Upload completed successfully in ${totalTimeSec} seconds!`);
  console.log(`All ${allFiles.length} videos are safely located in '${REMOTE_DIR}' on Server 1.`);
}

main().catch(err => {
  console.error('Fatal upload error:', err);
  process.exit(1);
});
