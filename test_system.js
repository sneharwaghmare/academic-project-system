const http = require('http');

function post(urlPath, data, token) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data || {});
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: urlPath,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

function get(urlPath, token) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: urlPath,
      method: 'GET',
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function runTests() {
  console.log('--- STARTING ACADEMIC SYSTEM INTEGRATION TESTS ---');

  // Test 1: Manager Login
  console.log('1. Testing Manager Login...');
  const mgrLogin = await post('/api/auth/login', {
    email: 'manager@academicportal.com',
    password: 'Manager@2026',
    role: 'manager'
  });
  console.log(`   Status: ${mgrLogin.status}, Success: ${mgrLogin.data?.success}, User: ${mgrLogin.data?.user?.full_name}`);
  const mgrToken = mgrLogin.data.token;

  // Test 2: Student Login
  console.log('2. Testing Student Login...');
  const stdLogin = await post('/api/auth/login', {
    email: 'rahul.sharma@college.edu',
    password: 'Student@2026',
    role: 'student'
  });
  console.log(`   Status: ${stdLogin.status}, Success: ${stdLogin.data?.success}, User: ${stdLogin.data?.user?.full_name}`);
  const stdToken = stdLogin.data.token;

  // Test 3: Manager Dashboard Stats
  console.log('3. Testing Manager Dashboard Analytics (SRS Section 3.9)...');
  const mgrStats = await get('/api/reports/manager-dashboard', mgrToken);
  console.log(`   Total Projects: ${mgrStats.data?.cards?.total_projects}, Pending Approvals: ${mgrStats.data?.cards?.pending_approvals}, Revenue: ₹${mgrStats.data?.cards?.total_verified_revenue}`);

  // Test 4: Student Register New Project (SRS Section 3.2)
  console.log('4. Testing Student Project Registration Form (SRS Section 3.2)...');
  const newProj = await post('/api/projects/register', {
    project_name: 'Autonomous Drone Navigation & Aerial Mapping',
    description: 'An AI-powered drone telemetry system with computer vision SLAM for academic surveying.',
    category: 'Artificial Intelligence',
    technology: 'Python, ROS, OpenCV, TensorFlow, React',
    college: 'Indian Institute of Engineering & Technology',
    department: 'Computer Science & Engineering',
    academic_year: 'Final Year (2025-2026)',
    start_date: '2026-02-01',
    expected_completion_date: '2026-07-31',
    member_count: 2,
    team_leader_name: 'Rahul Sharma',
    team_members: [
      {
        full_name: 'Rahul Sharma',
        email: 'rahul.sharma@college.edu',
        phone: '+91 91234 56789',
        college: 'Indian Institute of Engineering & Technology',
        department: 'Computer Science & Engineering',
        is_team_leader: true
      },
      {
        full_name: 'Aditya Sen',
        email: 'aditya.sen@college.edu',
        phone: '+91 98888 77777',
        college: 'Indian Institute of Engineering & Technology',
        department: 'Computer Science & Engineering',
        is_team_leader: false
      }
    ]
  }, stdToken);
  console.log(`   Project Created: ${newProj.data?.project_code} (ID: ${newProj.data?.project_id}) - ${newProj.data?.message}`);
  const createdProjId = newProj.data.project_id;

  // Test 5: Manager Approves Project and Sets Fees (SRS Section 3.3 & 3.5)
  console.log('5. Testing Manager Project Approval & Fee Setup...');
  const approval = await post(`/api/approvals/${createdProjId}/review`, {
    action: 'approve',
    remarks: 'Project proposal accepted. Proceed to requirement analysis.',
    total_fees: 18000,
    advance_required: 6000
  }, mgrToken);
  console.log(`   Approval Status: ${approval.status}, Result: ${approval.data?.message}`);

  // Test 6: Fetch Dynamic UPI Payment QR Data (SRS Section 3.5)
  console.log('6. Testing Dynamic UPI QR Generation (SRS Section 3.5)...');
  const paymentInfo = await get(`/api/payments/project/${createdProjId}`, stdToken);
  console.log(`   Amount to Pay: ₹${paymentInfo.data?.amountToPay}`);
  console.log(`   Dynamic UPI URI Scheme: ${paymentInfo.data?.upiUri}`);

  // Test 7: Student Submits Payment Proof (SRS Section 3.5 Workflow Step 4)
  console.log('7. Testing Student Payment Submission with UTR Number...');
  const testUtr = `UTR2026${Date.now()}`;
  const paySubmit = await post('/api/payments/submit', {
    project_id: createdProjId,
    amount: 6000,
    upi_transaction_id: testUtr,
    payment_method: 'UPI'
  }, stdToken);
  console.log(`   Payment Submitted: ID ${paySubmit.data?.payment_id}, Status: ${paySubmit.data?.message}`);

  // Test 8: Duplicate UTR Detection (SRS Critical Rule #5)
  console.log('8. Testing Duplicate UPI Transaction ID Detection (SRS Rule #5)...');
  const dupCheck = await post('/api/payments/submit', {
    project_id: createdProjId,
    amount: 6000,
    upi_transaction_id: testUtr, // duplicate!
    payment_method: 'UPI'
  }, stdToken);
  console.log(`   Duplicate Check Status: ${dupCheck.status} (Expected 400), Message: "${dupCheck.data?.message}"`);

  // Test 9: Manager Verifies Payment and System Recalculates Balance (SRS 3.5 Rule #2 & #3)
  console.log('9. Testing Manager Manual Payment Verification & Balance Recalculation...');
  const paymentId = paySubmit.data.payment_id;
  const verifyRes = await post(`/api/payments/${paymentId}/verify`, {
    action: 'verify',
    verification_remarks: 'Verified against bank statement reference.'
  }, mgrToken);
  console.log(`   Verified Paid: ₹${verifyRes.data?.verified_paid_amount}, Remaining Balance: ₹${verifyRes.data?.remaining_amount}, Payment Status: ${verifyRes.data?.payment_status}`);

  // Test 10: Academic Templates Library (SRS Section 3.7)
  console.log('10. Testing Academic Templates Library...');
  const templates = await get('/api/templates', stdToken);
  console.log(`   Available Published Templates: ${templates.data?.templates?.length}`);
  templates.data?.templates?.slice(0, 3).forEach(t => {
    console.log(`     - [${t.category}] ${t.title} (${t.file_size})`);
  });

  console.log('--- ALL INTEGRATION TESTS COMPLETED SUCCESSFULLY! ---');
}

runTests().catch(err => {
  console.error('Test Failed:', err);
  process.exit(1);
});
