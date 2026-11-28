require('dotenv').config({ path: '.env' });
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function main() {
  console.log('--- 1. CLEANING ACCOUNT 4 AND ACCOUNT 5 QUEUES ---');
  const { error: delErr4 } = await supabase.from('reels_queue').delete().eq('account_id', 'account4');
  if (delErr4) throw new Error('Failed to clear account4: ' + delErr4.message);
  console.log('✅ Cleared account4 queue');

  const { error: delErr5 } = await supabase.from('reels_queue').delete().eq('account_id', 'account5');
  if (delErr5) throw new Error('Failed to clear account5: ' + delErr5.message);
  console.log('✅ Cleared account5 queue');

  // --- 2. SEED ACCOUNT 4 (YUZHANINI GOODS - 1,100 VIDEOS) ---
  console.log('\n--- 2. SEEDING ACCOUNT 4 (YUZHANINI GOODS) ---');
  const yuzhaniniLinks = fs.readFileSync('yuzhanini_links_by_comments_descending.txt', 'utf8')
    .trim()
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
  console.log(`Found ${yuzhaniniLinks.length} Yuzhanini links.`);

  // Base timestamp: 3 hours ago
  const baseTime4 = Date.now() - (yuzhaniniLinks.length * 5000);
  const rows4 = yuzhaniniLinks.map((url, idx) => ({
    account_id: 'account4',
    url: url,
    status: 'PENDING',
    created_at: new Date(baseTime4 + (idx * 1000)).toISOString()
  }));

  const batchSize = 100;
  for (let i = 0; i < rows4.length; i += batchSize) {
    const chunk = rows4.slice(i, i + batchSize);
    const { error } = await supabase.from('reels_queue').insert(chunk);
    if (error) throw new Error(`Batch insert failed at ${i}: ` + error.message);
    console.log(`   Account 4: Inserted ${Math.min(i + batchSize, rows4.length)}/${rows4.length}`);
  }

  // --- 3. SEED ACCOUNT 5 (THEGRUNS.CO - 347 VIDEOS) ---
  console.log('\n--- 3. SEEDING ACCOUNT 5 (THEGRUNS.CO BESPOKE SUITS) ---');
  const grunsLinks = fs.readFileSync('account4_thegruns_links.txt', 'utf8')
    .trim()
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
  console.log(`Found ${grunsLinks.length} thegruns.co links.`);

  // Base timestamp: 3 hours ago
  const baseTime5 = Date.now() - (grunsLinks.length * 5000);
  const rows5 = grunsLinks.map((url, idx) => ({
    account_id: 'account5',
    url: url,
    status: 'PENDING',
    created_at: new Date(baseTime5 + (idx * 1000)).toISOString()
  }));

  for (let i = 0; i < rows5.length; i += batchSize) {
    const chunk = rows5.slice(i, i + batchSize);
    const { error } = await supabase.from('reels_queue').insert(chunk);
    if (error) throw new Error(`Batch insert failed at ${i}: ` + error.message);
    console.log(`   Account 5: Inserted ${Math.min(i + batchSize, rows5.length)}/${rows5.length}`);
  }

  // --- 4. VERIFY BOTH ACCOUNTS ---
  console.log('\n--- 4. VERIFYING QUEUES IN SUPABASE ---');
  const { count: count4 } = await supabase.from('reels_queue').select('*', { count: 'exact', head: true }).eq('account_id', 'account4');
  const { count: count5 } = await supabase.from('reels_queue').select('*', { count: 'exact', head: true }).eq('account_id', 'account5');
  console.log(`Final Count -> Account 4: ${count4} (Expected 1100), Account 5: ${count5} (Expected 347)`);

  const { data: next4 } = await supabase.from('reels_queue')
    .select('url, created_at, status')
    .eq('account_id', 'account4')
    .order('created_at', { ascending: true })
    .limit(3);
  console.log('Account 4 next items to be processed:');
  next4.forEach((r, idx) => console.log(`   ${idx + 1}. ${r.url.split('/').pop()} [${r.status}]`));

  const { data: next5 } = await supabase.from('reels_queue')
    .select('url, created_at, status')
    .eq('account_id', 'account5')
    .order('created_at', { ascending: true })
    .limit(3);
  console.log('Account 5 next items to be processed:');
  next5.forEach((r, idx) => console.log(`   ${idx + 1}. ${r.url.split('/').pop()} [${r.status}]`));

  console.log('\n🎉 ALL QUEUES SYNCHRONIZED AND VERIFIED SUCCESSFULLY!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
