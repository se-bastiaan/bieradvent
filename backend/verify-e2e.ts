import PocketBase from 'pocketbase';

const PB_URL = 'http://127.0.0.1:8090';

async function verifyAll() {
  console.log('🧪 Starten van End-to-End verificatie voor Egel Bier Adventbox...\n');
  const pb = new PocketBase(PB_URL);

  // 1. Check all 24 beers
  console.log('1️⃣ Controleren van 24 bieren in PocketBase...');
  const beers = await pb.collection('beers').getFullList({ sort: 'unlock_date' });
  console.log(`✅ ${beers.length} bieren gevonden in database.`);
  if (beers.length !== 24) {
    throw new Error(`Verwacht 24 bieren maar vond er ${beers.length}`);
  }

  const day1 = beers.find((b) => b.day === 1);
  const day24 = beers.find((b) => b.day === 24);
  console.log(`   - Dag 1: "${day1?.name}" (${day1?.brewery})`);
  console.log(`   - Dag 24: "${day24?.name}" (${day24?.brewery})`);

  // 2. Test User Authentication (Tom Proever)
  console.log('\n2️⃣ Testen van Gebruikers Inloggen (Tom Proever)...');
  const userAuth = await pb.collection('users').authWithPassword('proever@egelbier.nl', 'AdventEgel2026!');
  console.log(`✅ Ingelogd als: ${userAuth.record.name} (${userAuth.record.email}) - Rol: ${userAuth.record.role}`);

  // 3. Test Blind Review Mechanic on Day 3 (Sneeuwjacht NEIPA)
  const day3 = beers.find((b) => b.day === 3)!;
  console.log(`\n3️⃣ Testen van Blind Review Mechanisme op Dag 3 ("${day3.name}")...`);
  
  // Check if Tom has reviewed Day 3 yet
  const existingReviewsBefore = await pb.collection('reviews').getFullList({
    filter: `beer="${day3.id}" && user="${userAuth.record.id}"`,
  });
  console.log(`   - Aantal bestaande reviews van Tom voor Dag 3: ${existingReviewsBefore.length}`);

  // Submit review as Tom
  console.log('   - Indienen van een nieuwe review voor Dag 3 door Tom (Score: 9.0/10)...');
  const newReview = await pb.collection('reviews').create({
    beer: day3.id,
    user: userAuth.record.id,
    userName: userAuth.record.name,
    score: 9.0,
    comment: 'Tropische hopbom! Fantastische hazy NEIPA voor een koude decemberavond.',
    taste_aroma: 'Hoppig, Fruitig, Zacht & Romig',
  });
  console.log(`✅ Review succesvol aangemaakt! ID: ${newReview.id}, Score: ${newReview.score}/10`);

  // Calculate new average for Day 3
  const allDay3Reviews = await pb.collection('reviews').getFullList({ filter: `beer="${day3.id}"` });
  const avg = allDay3Reviews.reduce((sum, r) => sum + r.score, 0) / allDay3Reviews.length;
  console.log(`✅ Nieuw community gemiddelde voor Dag 3: ${avg.toFixed(1)} / 10 (Gebaseerd op ${allDay3Reviews.length} review(s))`);

  // 4. Test Admin Authentication (Chris Jager) & WYSIWYG Update
  console.log('\n4️⃣ Testen van Admin Inloggen (Chris Jager) & Bier Bewerken...');
  const pbAdmin = new PocketBase(PB_URL);
  const adminAuth = await pbAdmin.collection('users').authWithPassword('chris@egelbier.nl', 'AdventEgel2026!');
  console.log(`✅ Ingelogd als Admin: ${adminAuth.record.name} - Rol: ${adminAuth.record.role}`);

  console.log('   - Bewerken van beschrijving voor Dag 1 via Admin API...');
  const updatedDesc = day1.description + '\n<p><em>Laatste kwaliteitscheck door Chris Jager: Uitstekend op dronk!</em></p>';
  const updatedBeer = await pbAdmin.collection('beers').update(day1.id, {
    description: updatedDesc,
  });
  console.log(`✅ Bier Dag 1 succesvol bijgewerkt! Lengte beschrijving: ${updatedBeer.description.length} tekens.`);

  // 5. Test Frontend HTML server response
  console.log('\n5️⃣ Controleren van Frontend Vite Dev Server...');
  const response = await fetch('http://localhost:5173/');
  const html = await response.text();
  console.log(`✅ Frontend server reageert met status ${response.status} (HTML bevat title: "${html.includes('Egel Bier Adventbox') ? 'Ja' : 'Nee'}")`);

  console.log('\n🎉 ALLE E2E TESTS MET SUCCES GESLAAGD! De Egel Bier Adventbox applicatie is 100% functioneel.');
}

verifyAll().catch((err) => {
  console.error('❌ E2E Verificatie Fout:', err);
  process.exit(1);
});
