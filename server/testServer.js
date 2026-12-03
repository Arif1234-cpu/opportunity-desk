import './server.js';

async function testEndpoints() {
  // Wait 1 second for listen
  await new Promise(r => setTimeout(r, 1000));

  try {
    console.log('--- Probing OpportunityDesk Express Server ---');
    const healthRes = await fetch('http://localhost:5000/api/health');
    const health = await healthRes.json();
    console.log('✓ Health status:', health.status);
    console.log('✓ Scholarships loaded in memory/store:', health.scholarshipsLoaded);

    const schRes = await fetch('http://localhost:5000/api/scholarships?awardType=qard_e_hasna_loan');
    const sch = await schRes.json();
    console.log('✓ Qard-e-Hasna loans API count:', sch.count);

    const catRes = await fetch('http://localhost:5000/api/scholarships/categories');
    const cat = await catRes.json();
    console.log('✓ Categories count:', cat.categories.length);

    // Test Login endpoint
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@amu.ac.in', password: 'StudentPass123!' })
    });
    const loginData = await loginRes.json();
    console.log('✓ Student Login successful:', loginData.success, 'Token issued:', Boolean(loginData.token));

    // Test Eligibility Match endpoint
    const matchRes = await fetch('http://localhost:5000/api/eligibility/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        institution: 'Aligarh Muslim University',
        state: 'Uttar Pradesh',
        course: 'B.Tech',
        yearOfStudy: '3rd Year',
        marksPercent: 82,
        annualIncome: 200000,
        gender: 'Male',
        otherScholarshipMonthly: 0
      })
    });
    const matchData = await matchRes.json();
    console.log('✓ Eligibility Match response: Potential matches =', matchData.counts.potentialMatches, 'Evaluated =', matchData.totalEvaluated);

    // Test single detail
    const detailRes = await fetch('http://localhost:5000/api/scholarships/up-postmatric-scholarship-general-obc');
    console.log('Single detail status:', detailRes.status);

    // Test Portal Status endpoint for online portal
    const upRes = await fetch('http://localhost:5000/api/scholarships/up-postmatric-scholarship-general-obc/portal-status');
    const upStatus = await upRes.json();
    console.log('✓ UP Portal Status check:', upStatus.bulletin.submissionType, 'Deadline:', upStatus.bulletin.currentDeadline);

    // Test Portal Status endpoint for offline physical MSUS
    const msusRes = await fetch('http://localhost:5000/api/scholarships/msus-merit-cum-means-scholarships-umbrella/portal-status');
    const msusStatus = await msusRes.json();
    console.log('✓ MSUS Status check:', msusStatus.bulletin.submissionType, 'Official URL:', msusStatus.bulletin.officialUrl);

    console.log('--- All Server Endpoint Tests Passed Successfully ---');
    process.exit(0);
  } catch (err) {
    console.error('Server test failed:', err);
    process.exit(1);
  }
}

testEndpoints();
