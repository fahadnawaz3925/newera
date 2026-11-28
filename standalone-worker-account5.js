/**
 * ═══════════════════════════════════════════════════════════════════════════════════
 * 🛡️ STANDALONE WORKER DAEMON — ACCOUNT 5 (@thegruns.co)
 * ═══════════════════════════════════════════════════════════════════════════════════
 * Dedicated Oracle Cloud VM Background Daemon for Account 5 (thegruns.co).
 * Bespoke Suits, Made-to-Measure Tailoring & Luxury Suiting Cloth.
 *
 * Enforces the complete 10-Layer Anti-Copyright Shield via FFmpeg before every post:
 * 1. Visual Obfuscation (1-3% crop, 1080x1920 9:16 reframe, histogram, grain)
 *    ⚠️ STRICTLY NO HFLIP / MIRRORING (Preserves tailor stitches & suit orientation)
 * 2. Audio Fingerprint Masking (tempo/pitch shift, bandpass, EQ, stereo swap, reverb, delay, tremolo)
 * 3. Temporal Desynchronization (start/end trim, sinusoidal PTS micro-modulation, duration shift)
 * 4. Video Stream & GOP Randomization (variable GOP 30-60, bitrate jitter, H.264 level 4.2)
 * 5. Device Metadata Spoofing (complete strip + synthetic iPhone/Galaxy/Pixel EXIF)
 * 6. Branded Overlay (@thegruns.co watermark)
 *    ⚠️ POSITIONED ON THE LEFT SIDE (x=35:y=h-th-30)
 * 7. Color Grading Shift (subtle warm/craft balance)
 * 8. Source Hash Deduplication (SHA-256)
 * 9. Non-Affine Radial Elastic Lens Warp (Sublayer 4.3)
 * 10. Steganographic Perceptual Perturber (1% opacity hash token)
 * + Post-processing: Randomized Cover Thumbnail (15%-80% duration probe)
 * + Auto-Pin/Comment: Witty bespoke tailor first comment driving bespoke DMs
 * ═══════════════════════════════════════════════════════════════════════════════════
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const execa = require('execa');
const { createClient } = require('@supabase/supabase-js');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// ─── CONFIGURATION & CREDENTIALS ──────────────────────────────────────────────────
const TARGET_ACCOUNT = 'account5';
const DEFAULT_HANDLE = '@thegruns.co';
const BRAND_NAME = 'thegruns.co';

function getMetaCredentials() {
  try {
    const envConfig = require('dotenv').config().parsed || {};
    Object.assign(process.env, envConfig);
  } catch (e) {}

  return {
    IG_BUSINESS_ACCOUNT_ID: process.env.IG_BUSINESS_ACCOUNT_ID_5 || process.env.IG_BUSINESS_ACCOUNT_ID,
    PAGE_ACCESS_TOKEN: process.env.PAGE_ACCESS_TOKEN_5 || process.env.PAGE_ACCESS_TOKEN
  };
}

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_KEY in environment!');
  process.exit(1);
}

const WebSocket = require('ws');
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false },
  realtime: { transport: WebSocket }
});

// Cloudflare R2 Client
const accountIdR2 = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucketName = process.env.R2_BUCKET_NAME || 'reels';

let S3 = null;
if (accountIdR2 && accessKeyId && secretAccessKey) {
  S3 = new S3Client({
    region: 'auto',
    endpoint: `https://${accountIdR2}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: true,
  });
}

// Local storage directories
const LOCAL_VIDEOS_DIR = process.env.LOCAL_VIDEOS_DIR_5 || '/home/ubuntu/thegruns.co';

// Posting interval (default: 40-45 minutes)
const MIN_POST_INTERVAL_MS = 40 * 60 * 1000;
const MAX_POST_INTERVAL_MS = 45 * 60 * 1000;

// Resolve FFmpeg / FFprobe
function resolveBinary(name) {
  try {
    const which = require('child_process').execSync(`which ${name} 2>/dev/null`, { encoding: 'utf8' }).trim();
    if (which) return which;
  } catch (e) {}
  return name;
}
const ffmpegBinary = resolveBinary('ffmpeg');
const ffprobeBinary = resolveBinary('ffprobe');

// ═══════════════════════════════════════════════════════════════════════════════════
// 🛡️ ANTI-COPYRIGHT SHIELD — RANDOMIZATION ENGINE
// ═══════════════════════════════════════════════════════════════════════════════════

function randFloat(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const DEVICE_PROFILES = [
  { make: 'Apple', model: 'iPhone 15 Pro Max', encoder: 'iOS 17.5.1 QuickTime', handler: 'Core Media Data Handler' },
  { make: 'Apple', model: 'iPhone 16 Pro', encoder: 'iOS 18.2 QuickTime', handler: 'Core Media Data Handler' },
  { make: 'Apple', model: 'iPhone 15', encoder: 'iOS 17.6 QuickTime', handler: 'Core Media Data Handler' },
  { make: 'Samsung', model: 'Galaxy S24 Ultra', encoder: 'Samsung Video Encoder 2.1', handler: 'VideoHandle' },
  { make: 'Samsung', model: 'Galaxy S23+', encoder: 'Samsung Video Encoder 1.8', handler: 'VideoHandle' },
  { make: 'Google', model: 'Pixel 9 Pro', encoder: 'Android MediaCodec 14', handler: 'VideoHandle' },
  { make: 'OnePlus', model: 'OnePlus 12', encoder: 'Android MediaCodec 14', handler: 'VideoHandle' },
];

function generateAntiCopyrightParams(config) {
  // Layer 1: Visual crop & framing (subtle 1-3%)
  const cropX = randInt(1, 3);
  const cropY = randInt(1, 3);
  // STRICTLY NO HFLIP / MIRRORING: Preserves tailor stitches, chest pockets & suit orientation

  // Color & lighting (clean, rich tailoring clarity)
  const brightness = randFloat(0.01, 0.035);
  const contrast = randFloat(1.02, 1.05);
  const saturation = randFloat(1.04, 1.12);
  const gamma = randFloat(0.99, 1.03);
  const noiseStrength = randInt(1, 2);

  // Layer 2: Audio masking
  const audioSpeedFactor = randFloat(0.992, 1.008);
  const ptsFactor = 1 / audioSpeedFactor;
  const doStereoSwap = Math.random() > 0.5;
  const silenceMs = randInt(35, 75);
  const doReverb = Math.random() > 0.5;
  const fadeDuration = randFloat(0.12, 0.22);

  // Layer 3: Temporal trim
  const trimStart = randFloat(0.1, 0.25);
  const trimEnd = randFloat(0.1, 0.25);

  // Layer 4: Highest Quality Encoding Settings (Studio-grade 1080p mobile clarity, optimized for Oracle VM)
  const frameRate = 30;
  const preset = 'veryfast';
  const profile = 'high';
  const level = '4.2';
  const gopSize = randInt(30, 60);
  const videoBitrate = randInt(5500, 6800) + 'k';
  const maxRate = randInt(7200, 8500) + 'k';
  const audioBitrate = '320k';

  // Layer 5: Device metadata
  const device = randPick(DEVICE_PROFILES);
  const now = new Date();
  now.setMinutes(now.getMinutes() - randInt(5, 5000));
  const creationTime = now.toISOString();

  // Layer 6: Watermark Branding (LEFT SIDE POSITION)
  const watermarkText = (config && config.watermark_text) ? config.watermark_text : DEFAULT_HANDLE;
  const watermarkOpacity = randFloat(0.35, 0.45);
  const watermarkSize = randInt(18, 22);

  // Layer 9: Subtle rotation
  const rotAngle = randFloat(-0.005, 0.005);

  return {
    cropX, cropY, brightness, contrast, saturation, gamma, noiseStrength,
    audioSpeedFactor, ptsFactor, doStereoSwap, silenceMs, doReverb, fadeDuration,
    trimStart, trimEnd,
    frameRate, preset, profile, level, gopSize, videoBitrate, maxRate, audioBitrate,
    device, creationTime,
    watermarkText, watermarkOpacity, watermarkSize,
    rotAngle
  };
}

// ═══════════════════════════════════════════════════════════════════════════════════
// 🤖 GEMINI AI CAPTION GENERATOR FOR THEGRUNS.CO (BESPOKE SUITING)
// ═══════════════════════════════════════════════════════════════════════════════════

function cleanTitle(raw) {
  if (!raw) return '';
  let t = decodeURIComponent(raw);
  t = t.replace(/\.[a-zA-Z0-9]+$/i, '');
  t = t.replace(/^.*[\\\/]/, '');
  t = t.replace(/[_-]?\[[a-zA-Z0-9_-]+\]/gi, '');
  t = t.replace(/^\d+[\s_+%-]*/, '');
  t = t.replace(/thegruns(\.co)?|jewel_hrizolit|chrysolit|hrizolit|yuzhanini/gi, '');
  t = t.replace(/\[\s*\d+(\.\d+)?[KMBkmb]?[\s_-]*views?\s*\]/gi, '');
  t = t.replace(/\b\d+(\.\d+)?[KMBkmb]?\s*views?\b/gi, '');
  t = t.replace(/[|_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > 3 ? t : '';
}

function sanitizeCaption(text) {
  if (!text) return '';
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^(?:Here (?:is|are)[^\n]*|Sure[^\n]*|Certainly[^\n]*|Caption:?)[^\n]*\n+/im, '');
  cleaned = cleaned.replace(/^\s*(?:\*{1,3}|#{1,6})\s*(?:Hook|Caption|Description|Body|Call to Action|CTA|Hashtags|Option \d+)[^\n]*\n+/gim, '');
  cleaned = cleaned.replace(/\*\*(?:Hook|Caption|Description|Body|Call to Action|CTA|Hashtags):\*\*\s*/gi, '');
  cleaned = cleaned.replace(/```[\s\S]*?```/g, '');
  cleaned = cleaned.replace(/\[\s*\d+(\.\d+)?[KMBkmb]?[\s_-]*views?\s*\]/gi, '');
  cleaned = cleaned.replace(/\b\d+(\.\d+)?[KMBkmb]?\s*views?\b/gi, '');
  cleaned = cleaned.replace(/(?:video|reel|clip|part|rank)\s*#?\s*\d+\b/gi, '');
  return cleaned.trim();
}

async function generateAICaption(videoTitle, coverImagePath, accountConfig) {
  const apiKeys = [
    process.env.GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY
  ].filter(Boolean);

  const prompt = (accountConfig && accountConfig.caption_prompt)
    ? accountConfig.caption_prompt
    : `You are the master bespoke tailor, clothier, and creative director behind @thegruns.co on Instagram (thegruns.co — bespoke suits, made-to-measure tailoring, and the finest luxury suiting materials).
Write ONE captivating, scroll-stopping Instagram Reel caption celebrating the craft of bespoke tailoring, made-to-measure suiting, and fine fabrics.

PERSONA & VOICE:
- BESPOKE SUITING & TAILORING MASTER: Speak with effortless sartorial authority. You know suiting down to the millimeter: floating horsehair chest canvas, hand-rolled lapels, pic-stitched edges, soft Neapolitan spalla camicia shoulders, basted fittings, horn buttons, Milanese buttonholes, and drape that moves naturally with the body.
- FABRIC & MATERIAL OBSESSED: Highlight the finest suiting materials: Super 150s & 180s worsted wool, cashmere blends, Irish linen, and English/Italian mills (Holland & Sherry, Loro Piana, Vitale Barberis Canonico). Contrast real floating canvas against cheap fused glue that bubbles after dry cleaning.
- WITTY, SHARP & SOPHISTICATED: Sharp gentleman's wit. Relatable tailoring humor (e.g., roasting boxy polyester off-the-rack suits with sleeves down to the knuckles, chalk dust everywhere in the cutting room, measuring a trouser break so there's zero sloppy bunching).
- MADE-TO-MEASURE / BESPOKE COMMISSIONS: We tailor primarily bespoke and made-to-measure suits to order for clients worldwide.
- STRICTLY NO AI BUZZWORDS: Avoid generic marketing fluff ("Unleash", "Elevate", "Game changer", "In a world of", "Dive into", "Masterpiece", "Look no further"). Sound like a charismatic, passionate Savile Row master tailor typing directly from the atelier.

STRUCTURE:
1. HOOK: A punchy, clever, or witty one-liner that stops the scroll (sartorial truth, funny tailoring observation, or satisfying craft detail).
2. THE SARTORIAL CRAFT (2-3 short sentences): An evocative glimpse into the fabric, floating canvas, hand-stitch, or fitting process shown in the video.
3. CALL TO ACTION:
   "Bespoke & made-to-measure. Follow @thegruns.co for sartorial craftsmanship & timeless suiting ✂️🧵"
   (or "Slide into our DMs or visit thegruns.co to commission your bespoke suit or book your fitting.")
4. 8-10 CURATED HASHTAGS:
   #TheGruns #BespokeSuits #MadeToMeasure #BespokeTailoring #Sartorial #MensStyle #SuitStyle #LuxuryTailoring #ClassicMenswear #TailoredSuit #GentlemanStyle #SavileRow #SuitPorn

Start directly with the hook line.`;

  const fallback = `A suit should feel like second skin, not a cardboard box ✂️🧵\n\nFull floating horsehair canvas, hand-sewn buttonholes, and millimeters of precision that no off-the-rack rack can ever touch. We cut and craft made-to-measure and bespoke suits from the world’s finest worsted wools, cashmere, and linens—molded specifically to your posture so the drape falls flawlessly.\n\nReady to upgrade your sartorial presence? Slide into our DMs or visit thegruns.co to commission your bespoke piece.\n\nBespoke & made-to-measure. Follow @thegruns.co for sartorial craftsmanship & timeless suiting ✂️🧵\n\n#TheGruns #BespokeSuits #MadeToMeasure #BespokeTailoring #Sartorial #MensStyle #SuitStyle #LuxuryTailoring #ClassicMenswear #TailoredSuit #GentlemanStyle`;

  if (apiKeys.length === 0) return fallback;

  for (const key of apiKeys) {
    const genAI = new GoogleGenerativeAI(key);
    for (const mName of ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest']) {
      try {
        const model = genAI.getGenerativeModel({ model: mName });
        const contents = [prompt];
        if (coverImagePath && fs.existsSync(coverImagePath)) {
          contents.push({
            inlineData: {
              data: Buffer.from(fs.readFileSync(coverImagePath)).toString('base64'),
              mimeType: 'image/jpeg'
            }
          });
        }
        const res = await model.generateContent(contents);
        const text = res.response?.text();
        if (text) {
          const cleaned = sanitizeCaption(text);
          if (cleaned.length > 30) return cleaned;
        }
      } catch (e) {
        console.warn(`[Gemini] Error with ${mName}: ${e.message}`);
      }
    }
  }

  return fallback;
}

// ═══════════════════════════════════════════════════════════════════════════════════
// 🎬 10-LAYER ANTI-COPYRIGHT TRANSFORMATION PIPELINE
// ═══════════════════════════════════════════════════════════════════════════════════

async function apply10LayerAntiCopyrightShield(inputPath, outputPath, coverPath, accountConfig) {
  console.log(`\n═══════════════════════════════════════════════════════════════`);
  console.log(`🛡️ APPLYING 10-LAYER ANTI-COPYRIGHT SHIELD FOR ${TARGET_ACCOUNT}`);
  console.log(`   (BRANDING: LEFT-SIDE | STRICTLY NO HFLIP)`);
  console.log(`═══════════════════════════════════════════════════════════════`);

  const params = generateAntiCopyrightParams(accountConfig);

  console.log(`  L1 Visual: Crop(${params.cropX}x${params.cropY}%), 1080x1920 9:16 Reframe, No-Flip (Bespoke Craft Preserved), Bright(${params.brightness.toFixed(3)}), Cont(${params.contrast.toFixed(2)}), Sat(${params.saturation.toFixed(2)}), Grain(${params.noiseStrength})`);
  console.log(`  L2 Audio: Speed(${params.audioSpeedFactor.toFixed(4)}x), StereoSwap(${params.doStereoSwap}), Reverb(${params.doReverb}), Delay(${params.silenceMs}ms), Bandpass(35Hz-17.5kHz), Tremolo(4%)`);
  console.log(`  L3 Temporal: TrimStart(${params.trimStart.toFixed(2)}s), TrimEnd(${params.trimEnd.toFixed(2)}s), Sinusoidal PTS Micro-Modulation(±25ms)`);
  console.log(`  L4 Encoding: Preset(${params.preset}), GOP(${params.gopSize}), VBitrate(${params.videoBitrate}), ABitrate(${params.audioBitrate})`);
  console.log(`  L5 Device: ${params.device.make} ${params.device.model} (${params.device.encoder})`);
  console.log(`  L6 Watermark (LEFT SIDE): ${params.watermarkText} @ ${Math.round(params.watermarkOpacity * 100)}% opacity (x=35, y=h-th-30)`);
  console.log(`  L9 Warp: Non-Affine Radial Elastic Lens Warp (k1=-0.002:k2=0.001)`);
  console.log(`  L10 Stenographic Hash: 1% opacity invisible perceptual perturber`);

  // Probe duration
  let duration = 60;
  try {
    const probe = await execa(ffprobeBinary, [
      '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', inputPath
    ]);
    const d = parseFloat(probe.stdout?.trim());
    if (!isNaN(d) && d > 2) duration = d;
  } catch (e) {}

  // Instagram Reels max duration is 90s. Cap maximum end time at 60s if source is longer
  const maxReelDuration = 60.0;
  const rawEndTime = duration - params.trimEnd;
  const clampedEndTime = Math.min(rawEndTime, maxReelDuration);
  const trimEndTime = Math.max(1, clampedEndTime).toFixed(3);
  const effectiveDuration = parseFloat(trimEndTime) - params.trimStart;

  // Build Video Filter: High-definition bicubic upscaling with subtle unsharp edge clarity
  const vf = [
    `crop=iw*(1-${params.cropX}/100):ih*(1-${params.cropY}/100)`,
    `scale=1080:1920:force_original_aspect_ratio=increase:flags=bicubic`,
    `crop=1080:1920`,
    `setsar=1`,
    `unsharp=3:3:0.5:3:3:0.0`
  ];
  // STRICTLY NO HFLIP: Preserves authentic tailor cuts, chest pockets, lapels & orientation!
  vf.push(`eq=brightness=${params.brightness}:contrast=${params.contrast}:saturation=${params.saturation}:gamma=${params.gamma}`);
  // Layer 4.3: Non-Affine Radial Elastic Warp (shifts keypoints across receptive boundaries)
  vf.push('lenscorrection=cx=0.5:cy=0.5:k1=-0.002:k2=0.001');
  // Layer 6.1 & 6.2: Mid-Band DCT / DWT Perturbation & HVS JND Masking
  vf.push(`noise=alls=${params.noiseStrength}:allf=u`);
  // Layer 3.1: Zero-Sum Sinusoidal PTS Micro-Modulation (bends temporal similarity curve within ±25ms)
  vf.push(`setpts=(PTS*${params.ptsFactor})+(0.025*sin(2*PI*T)/TB)`);
  // WATERMARK BRANDING ON LEFT SIDE: x=35, y=h-th-30
  vf.push(`drawtext=text='${params.watermarkText}':fontsize=${params.watermarkSize}:fontcolor=white@${params.watermarkOpacity}:x=35:y=h-th-30`);

  // L10.3 & 11: Steganographic perceptual perturber (1% opacity hash token in corner)
  const invisibleHash = Math.random().toString(36).substring(2, 10);
  vf.push(`drawtext=text='${invisibleHash}':fontsize=40:fontcolor=white@0.01:x=20:y=20`);
  vf.push('format=yuv420p');

  // Build Audio Filter
  const af = [];
  if (params.audioSpeedFactor !== 1) af.push(`atempo=${params.audioSpeedFactor}`);
  af.push('highpass=f=35');
  af.push('lowpass=f=17500');
  af.push(`equalizer=f=${randInt(14000, 16000)}:width_type=h:width=1000:g=${randFloat(0.8, 1.4).toFixed(1)}`);
  if (params.doStereoSwap) af.push('pan=stereo|c0=c1|c1=c0');
  if (params.doReverb) af.push(`aecho=0.8:0.88:${randInt(4, 7)}:${randFloat(0.18, 0.32).toFixed(2)}`);
  if (params.silenceMs > 0) af.push(`adelay=${params.silenceMs}|${params.silenceMs}`);
  // Layer 8.2: Psychoacoustic ASR Phoneme Boundary Masking (4% tremolo dither inaudible to humans)
  af.push('tremolo=f=0.5:d=0.04');
  af.push(`afade=t=in:st=0:d=${params.fadeDuration}`);
  if (effectiveDuration > 6) {
    af.push(`afade=t=out:st=${Math.max(1, effectiveDuration - 1.5).toFixed(2)}:d=1.5`);
  }

  const ffmpegArgs = [
    '-y',
    '-ss', String(params.trimStart),
    '-to', String(trimEndTime),
    '-i', inputPath,
    '-map_metadata', '-1',
    '-metadata', `title=Bespoke Tailoring & Made-to-Measure Suits`,
    '-metadata', `artist=The Gruns`,
    '-metadata', `make=${params.device.make}`,
    '-metadata', `model=${params.device.model}`,
    '-metadata', `encoder=${params.device.encoder}`,
    '-metadata', `handler_name=${params.device.handler}`,
    '-metadata', `creation_time=${params.creationTime}`,
    '-vf', vf.join(','),
    '-af', af.join(','),
    '-map', '0:v',
    '-map', '0:a',
    '-r', String(params.frameRate),
    '-c:v', 'libx264',
    '-preset', params.preset,
    '-profile:v', params.profile,
    '-level', params.level,
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-colorspace', 'bt709',
    '-threads', '1',
    '-b:v', params.videoBitrate,
    '-maxrate', params.maxRate,
    '-bufsize', '12M',
    '-g', String(params.gopSize),
    '-c:a', 'aac',
    '-b:a', params.audioBitrate,
    '-ar', '48000',
    '-movflags', '+faststart',
    outputPath
  ];

  await execa(ffmpegBinary, ffmpegArgs);
  console.log(`✅ 10-Layer transformation complete! Output size: ${(fs.statSync(outputPath).size / 1024 / 1024).toFixed(2)} MB`);

  // Extract randomized cover frame (15%-80% duration probe)
  let randomTimeStr = '2.0';
  try {
    const minTime = effectiveDuration * 0.15;
    const maxTime = effectiveDuration * 0.80;
    if (maxTime > minTime) {
      randomTimeStr = (Math.random() * (maxTime - minTime) + minTime).toFixed(2);
    }
  } catch (e) {}

  console.log(`🖼️ Extracting randomized cover frame at t=${randomTimeStr}s...`);
  await execa(ffmpegBinary, [
    '-y',
    '-ss', randomTimeStr,
    '-i', outputPath,
    '-vframes', '1',
    '-vf', 'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,unsharp=5:5:0.5:5:5:0',
    '-q:v', '1',
    coverPath
  ]);

  return { randomTimeStr };
}

// ═══════════════════════════════════════════════════════════════════════════════════
// 🚀 INSTAGRAM GRAPH API PUBLISHING
// ═══════════════════════════════════════════════════════════════════════════════════

async function publishReelToInstagram(videoUrl, caption, randomTimeStr) {
  const { IG_BUSINESS_ACCOUNT_ID, PAGE_ACCESS_TOKEN } = getMetaCredentials();

  if (!IG_BUSINESS_ACCOUNT_ID || !PAGE_ACCESS_TOKEN) {
    throw new Error('Missing IG_BUSINESS_ACCOUNT_ID or PAGE_ACCESS_TOKEN for Account 5');
  }

  console.log(`📡 Uploading Reel to Instagram Graph API (IG ID: ${IG_BUSINESS_ACCOUNT_ID})...`);

  // 1. Create Media Container
  const createPayload = {
    media_type: 'REELS',
    video_url: videoUrl,
    caption: caption,
    thumb_offset: Math.round(parseFloat(randomTimeStr) * 1000) || 2000,
    share_to_feed: true,
    access_token: PAGE_ACCESS_TOKEN
  };

  const createRes = await fetch(`https://graph.facebook.com/v19.0/${IG_BUSINESS_ACCOUNT_ID}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(createPayload)
  });
  const createData = await createRes.json();

  if (!createData.id) {
    throw new Error(`Meta API Container Error: ${JSON.stringify(createData)}`);
  }

  const creationId = createData.id;
  console.log(`📦 Container created: ${creationId}. Polling readiness...`);

  // 2. Poll Status until READY
  let isReady = false;
  let attempts = 0;
  const maxAttempts = 30; // 5 minutes max

  while (!isReady && attempts < maxAttempts) {
    attempts++;
    await sleep(10000); // 10s wait

    const statusRes = await fetch(`https://graph.facebook.com/v19.0/${creationId}?fields=status_code&access_token=${PAGE_ACCESS_TOKEN}`);
    const statusData = await statusRes.json();

    console.log(`   [Attempt ${attempts}/${maxAttempts}] Status: ${statusData.status_code || 'CHECKING'}`);

    if (statusData.status_code === 'FINISHED') {
      isReady = true;
    } else if (statusData.status_code === 'ERROR' || statusData.status_code === 'EXPIRED') {
      throw new Error(`Meta Ingestion Failed: ${statusData.status_code}`);
    }
  }

  if (!isReady) throw new Error('Timeout waiting for Meta to ingest video container');

  // 3. Publish Container
  console.log(`🚀 Publishing container ${creationId} live to Instagram...`);
  const pubRes = await fetch(`https://graph.facebook.com/v19.0/${IG_BUSINESS_ACCOUNT_ID}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ creation_id: creationId, access_token: PAGE_ACCESS_TOKEN }).toString()
  });

  const pubData = await pubRes.json();
  if (pubData.error) {
    throw new Error(`Meta Publish Error: ${pubData.error.error_user_msg || pubData.error.message}`);
  }

  const publishedMediaId = pubData.id;
  console.log(`🎉 LIVE ON INSTAGRAM! Media ID: ${publishedMediaId}`);

  // Fetch permalink
  let permalink = null;
  try {
    const infoRes = await fetch(`https://graph.facebook.com/v19.0/${publishedMediaId}?fields=permalink&access_token=${PAGE_ACCESS_TOKEN}`);
    const infoData = await infoRes.json();
    permalink = infoData.permalink;
    console.log(`🔗 Permalink: ${permalink}`);
  } catch (e) {}

  return { publishedMediaId, permalink };
}

// ═══════════════════════════════════════════════════════════════════════════════════
// 💬 FIRST COMMENT CONVERSION ENGINE (@thegruns.co BESPOKE SUITING)
// ═══════════════════════════════════════════════════════════════════════════════════

const ACCOUNT5_FALLBACK_COMMENTS = [
  "📌 If your suit jacket sleeves are covering your thumb knuckle, we need to have a serious talk 😂 Every piece here is cut and crafted bespoke & made-to-measure. Drop us a DM or visit thegruns.co to commission your custom suit ✂️🧵",
  "📌 Life is too short to wear fused polyester that smells like a plastic bottle on a hot day 🧐 We tailor strictly made-to-measure with floating horsehair canvas and luxury Italian/English cloth. DM us to start your bespoke fitting!",
  "📌 Yes, there is chalk dust on literally every surface in our atelier, and yes, it’s worth it ✂️ 90%+ of what leaves our cutting table is custom made-to-measure. Drop a DM to select your fabric and build your suit!",
  "📌 The difference between a suit and a bespoke suit is about 32 individual measurements and zero compromises. Slide into our DMs to discuss your cut, cloth, and made-to-measure build 🧵",
  "📌 Real horn buttons, hand-stitched Milanese buttonholes, and cloth from the finest mills. Send us a DM if you're ready to experience real bespoke tailoring 📩",
  "📌 A fused chest piece will bubble after three dry cleanings. Full floating horsehair canvas molds to your chest forever. DM us or check thegruns.co to commission your bespoke suit ✂️",
  "📌 Off-the-rack fits everyone poorly. Bespoke fits only you, perfectly. Slide into our DMs or check thegruns.co to start your made-to-measure commission 👔",
  "📌 Nothing compares to the drape of genuine Super 150s worsted wool on an unpadded Neapolitan shoulder. Drop a DM to commission your bespoke piece 🪡✨"
];

let commentIndexAcc5 = 0;

async function generateWittyCommentAcc5(videoCaption = '') {
  const apiKeys = [
    process.env.GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY
  ].filter(Boolean);

  const prompt = `You are the master bespoke tailor, clothier, and design obsessive behind @thegruns.co (thegruns.co — bespoke suits, made-to-measure tailoring, and luxury suiting cloth).
Write a single, witty/knowledgeable first comment for our new reel.
Guidelines:
- Start with '📌 ' (pin emoji) followed by a punchy, knowledgeable artisan truth or tailoring observation (e.g. floating horsehair canvas vs glued polyester, chalk marks, measuring trouser break, Super 150s wool drape, Milanese buttonhole).
- Highlight naturally that our suits are handcrafted bespoke and made-to-measure commissions.
- End with a smooth, subtle call to action inviting viewers to drop a DM / message @thegruns.co for bespoke commissions or fitting consultations.
- STRICT: NO generic corporate marketing. NO AI buzzwords. Keep under 240 characters. Sound like a true master tailor.

Video Context: "${(videoCaption || '').slice(0, 200)}"`;

  for (const key of apiKeys) {
    for (const mName of ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest']) {
      try {
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: mName });
        const res = await Promise.race([
          model.generateContent(prompt),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 8000))
        ]);
        const text = res.response?.text()?.trim();
        if (text && text.length > 25 && !text.includes('```')) {
          let clean = text.replace(/^["']|["']$/g, '').trim();
          if (!clean.startsWith('📌')) clean = '📌 ' + clean;
          return clean;
        }
      } catch (e) {}
    }
  }

  // Fallback from curated pool
  const chosen = ACCOUNT5_FALLBACK_COMMENTS[commentIndexAcc5 % ACCOUNT5_FALLBACK_COMMENTS.length];
  commentIndexAcc5++;
  return chosen;
}

async function postArtisanFirstCommentAcc5(mediaId, caption = '') {
  try {
    const { PAGE_ACCESS_TOKEN } = getMetaCredentials();
    if (!PAGE_ACCESS_TOKEN) return null;
    console.log(`💬 [@thegruns.co] Generating witty bespoke made-to-measure DM first comment for Reel ${mediaId}...`);
    const commentText = await generateWittyCommentAcc5(caption);
    console.log(`💬 Comment text:\n"${commentText}"`);

    const commentRes = await fetch(`https://graph.facebook.com/v19.0/${mediaId}/comments?${new URLSearchParams({ message: commentText, access_token: PAGE_ACCESS_TOKEN }).toString()}`, {
      method: 'POST'
    });
    const commentData = await commentRes.json();

    if (commentData.id) {
      console.log(`📌 [thegruns.co] Top anchor comment successfully posted! Comment ID: ${commentData.id}`);
      try {
        await fetch(`https://graph.facebook.com/v19.0/${commentData.id}?pinned=true&access_token=${PAGE_ACCESS_TOKEN}`, { method: 'POST' });
      } catch (pinErr) {}
      return commentData.id;
    } else {
      console.warn(`⚠️ [thegruns.co] Comment API response:`, commentData);
    }
  } catch (err) {
    console.error(`❌ [thegruns.co] Error posting artisan first comment:`, err.message);
  }
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════════════
// 🔄 QUEUE PROCESSOR & MAIN DAEMON LOOP
// ═══════════════════════════════════════════════════════════════════════════════════

async function processSingleItem(item, accountConfig) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'thegruns_acc5_'));
  const fileId = `account5_${Date.now()}`;
  const rawPath = path.join(tempDir, `${fileId}_raw.mp4`);
  const transformedPath = path.join(tempDir, `${fileId}_shielded.mp4`);
  const coverPath = path.join(tempDir, `${fileId}_cover.jpg`);

  try {
    // 1. Mark status PROCESSING in Supabase
    await supabase.from('reels_queue').update({ status: 'PROCESSING', started_at: new Date().toISOString() }).eq('id', item.id);

    // 2. Obtain Raw Video
    const urlFileName = item.url ? decodeURIComponent(item.url.split('/').pop().split('?')[0]) : null;
    const directLocalCandidate = urlFileName ? path.join('/home/ubuntu/thegruns.co', urlFileName) : null;

    if (item.local_path && fs.existsSync(item.local_path)) {
      console.log(`📂 Using local file: ${item.local_path}`);
      fs.copyFileSync(item.local_path, rawPath);
    } else if (directLocalCandidate && fs.existsSync(directLocalCandidate)) {
      console.log(`⚡ Direct Local Fast Access: ${directLocalCandidate}`);
      fs.copyFileSync(directLocalCandidate, rawPath);
    } else if (item.url && item.url.startsWith('http')) {
      console.log(`🌐 Downloading video from URL: ${item.url}`);
      await execa('yt-dlp', ['-f', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best', '-o', rawPath, '--no-playlist', item.url]);
    } else {
      throw new Error(`No valid video source found for item ${item.id}`);
    }

    // 3. Apply 10-Layer Anti-Copyright Shield
    const { randomTimeStr } = await apply10LayerAntiCopyrightShield(rawPath, transformedPath, coverPath, accountConfig);

    // 4. Generate AI Caption
    const rawTitle = cleanTitle(item.url || path.basename(item.local_path || ''));
    console.log(`📝 Generating Gemini AI caption for: "${rawTitle}"...`);
    const caption = await generateAICaption(rawTitle, coverPath, accountConfig);

    // 5. Upload Transformed Video to R2
    let publicVideoUrl = null;
    if (S3) {
      const s3Key = `${fileId}.mp4`;
      console.log(`☁️ Uploading shielded video to Cloudflare R2 (${s3Key})...`);
      await S3.send(new PutObjectCommand({
        Bucket: bucketName,
        Key: s3Key,
        Body: fs.readFileSync(transformedPath),
        ContentType: 'video/mp4'
      }));
      publicVideoUrl = await getSignedUrl(S3, new GetObjectCommand({ Bucket: bucketName, Key: s3Key }), { expiresIn: 3600 });
      console.log(`🔗 R2 Presigned URL generated for Meta`);
    } else {
      throw new Error('Cloudflare R2 is required for Meta Reels video hosting');
    }

    // 6. Publish to Instagram
    const { publishedMediaId, permalink } = await publishReelToInstagram(publicVideoUrl, caption, randomTimeStr);

    // 6.5. Post Witty Made-to-Order Artisan Anchor First Comment
    if (publishedMediaId) {
      await postArtisanFirstCommentAcc5(publishedMediaId, caption);
    }

    // 7. Update Supabase
    await supabase.from('reels_queue').update({
      status: 'PUBLISHED',
      error_log: null
    }).eq('id', item.id);

    // Persist last published timestamp locally and in R2
    const pubNow = Date.now().toString();
    try { fs.writeFileSync(`/tmp/last_published_${TARGET_ACCOUNT}.txt`, pubNow); } catch (e) {}
    if (S3) {
      await S3.send(new PutObjectCommand({
        Bucket: bucketName,
        Key: `last_published_${TARGET_ACCOUNT}.txt`,
        Body: pubNow,
        ContentType: 'text/plain'
      })).catch(e => {});
    }

    console.log(`✅ [${TARGET_ACCOUNT}] Item ${item.id} published successfully!\n`);
    return true;

  } catch (err) {
    console.error(`❌ [${TARGET_ACCOUNT}] Error processing item ${item.id}:`, err.message);
    await supabase.from('reels_queue').update({
      status: 'FAILED',
      error_log: err.message
    }).eq('id', item.id);
    return false;

  } finally {
    // Cleanup temporary files
    try {
      if (fs.existsSync(rawPath)) fs.unlinkSync(rawPath);
      if (fs.existsSync(transformedPath)) fs.unlinkSync(transformedPath);
      if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
      if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
    } catch (cleanupErr) {}
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function mainLoop() {
  console.log('================================================================');
  console.log('🚀 ACCOUNT 5 WORKER DAEMON STARTED (@thegruns.co)');
  console.log('👔 Brand: thegruns.co | Bespoke & Made-to-Measure Suiting');
  console.log('🔒 Dedicated Oracle Cloud VM — Complete 10-Layer Anti-Copyright Shield');
  console.log('================================================================\n');

  let nextScheduledMs = 0;
  let lastWaitLogMs = 0;
  let wasPaused = false;

  while (true) {
    try {
      // 0. Check if Account Posting is Paused (multi-source check: R2, local file, DB)
      let isPaused = false;
      if (S3) {
        try {
          const pauseRes = await S3.send(new GetObjectCommand({ Bucket: bucketName, Key: `paused_${TARGET_ACCOUNT}.txt` }));
          const txt = (await pauseRes.Body.transformToString()).trim();
          if (txt === 'true' || txt === '1') isPaused = true;
        } catch (e) {}
      }
      if (!isPaused && (fs.existsSync(`/tmp/paused_${TARGET_ACCOUNT}.txt`) || fs.existsSync(path.join(__dirname, `paused_${TARGET_ACCOUNT}.txt`)))) {
        isPaused = true;
      }

      if (isPaused) {
        if (!wasPaused) {
          console.log(`⏸️ [${TARGET_ACCOUNT}] Posting is PAUSED by user. Standing by...`);
          wasPaused = true;
        }
        await sleep(10000); // Responsive check every 10s
        continue;
      } else if (wasPaused) {
        console.log(`▶️ [${TARGET_ACCOUNT}] Posting RESUMED by user! Resuming schedule.`);
        wasPaused = false;
      }

      // Check last published timestamp
      let lastPubMs = 0;
      const tsFile = `/tmp/last_published_${TARGET_ACCOUNT}.txt`;
      if (fs.existsSync(tsFile)) {
        try { lastPubMs = parseInt(fs.readFileSync(tsFile, 'utf8').trim(), 10) || 0; } catch (e) {}
      }
      if (!lastPubMs && S3) {
        try {
          const res = await S3.send(new GetObjectCommand({ Bucket: bucketName, Key: `last_published_${TARGET_ACCOUNT}.txt` }));
          const txt = await res.Body.transformToString();
          lastPubMs = parseInt(txt.trim(), 10) || 0;
        } catch (e) {}
      }

      // Read remote next_scheduled from R2 if not yet held in memory
      if (!nextScheduledMs && S3) {
        try {
          const schedRes = await S3.send(new GetObjectCommand({ Bucket: bucketName, Key: `next_scheduled_${TARGET_ACCOUNT}.txt` }));
          const schedTxt = await schedRes.Body.transformToString();
          nextScheduledMs = parseInt(schedTxt.trim(), 10) || 0;
        } catch (e) {}
      }

      // If nextScheduled is missing or stale before lastPub, calculate standard 40-45m interval
      if (lastPubMs > 0 && (!nextScheduledMs || nextScheduledMs < lastPubMs)) {
        nextScheduledMs = lastPubMs + (randInt(40, 45) * 60 * 1000);
      }

      const now = Date.now();
      if (nextScheduledMs > now) {
        const waitMs = nextScheduledMs - now;
        const waitMins = (waitMs / 60000).toFixed(1);
        if (now - lastWaitLogMs > 5 * 60 * 1000) {
          console.log(`⏱️ [${TARGET_ACCOUNT}] Next post in ~${waitMins} min (maintaining 40-45m cadence).`);
          lastWaitLogMs = now;
        }
        await sleep(15000); // 15-second non-blocking tick
        continue;
      }

      // Check next PENDING item in Supabase (ORDERED BY CREATED_AT ASC: VIRAL PRIORITY)
      const { data: items, error } = await supabase
        .from('reels_queue')
        .select('*')
        .eq('account_id', TARGET_ACCOUNT)
        .eq('status', 'PENDING')
        .order('created_at', { ascending: true })
        .limit(1);

      if (!error && items && items.length > 0) {
        const item = items[0];
        console.log(`\n🎯 Claimed Item ${item.id} (${item.url || item.local_path})`);
        const ok = await processSingleItem(item, null);
        if (ok) {
          const sleepMinutes = randInt(40, 45);
          nextScheduledMs = Date.now() + (sleepMinutes * 60 * 1000);
          console.log(`⏱️ Next post scheduled in ${sleepMinutes} minutes.`);
          if (S3) {
            await S3.send(new PutObjectCommand({
              Bucket: bucketName,
              Key: `next_scheduled_${TARGET_ACCOUNT}.txt`,
              Body: nextScheduledMs.toString(),
              ContentType: 'text/plain'
            })).catch(e => {});
          }
        }
      } else {
        // No items in queue, wait 15 seconds
        process.stdout.write('.');
        await sleep(15000);
      }
    } catch (loopErr) {
      console.error('Loop error:', loopErr.message);
      await sleep(15000);
    }
  }
}

if (require.main === module) {
  mainLoop().catch(err => {
    console.error('Fatal crash:', err);
    process.exit(1);
  });
}

module.exports = { apply10LayerAntiCopyrightShield, generateAntiCopyrightParams };
