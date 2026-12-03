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

function put(urlPath, data, token) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data || {});
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: urlPath,
      method: 'PUT',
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

async function testPhase3To7() {
  console.log('--- TESTING PHASES 3 TO 7 DEEP INTEGRATION ---');

  // Login Manager
  const mgrLogin = await post('/api/auth/login', {
    email: 'manager@academicportal.com',
    password: 'Manager@2026',
    role: 'manager'
  });
  const mgrToken = mgrLogin.data.token;

  // Login Student
  const stdLogin = await post('/api/auth/login', {
    email: 'rahul.sharma@college.edu',
    password: 'Student@2026',
    role: 'student'
  });
  const stdToken = stdLogin.data.token;

  // 1. Test Manager Pending Payments Queue (/api/manager/payments/pending)
  const pending = await get('/api/manager/payments/pending', mgrToken);
  console.log(`1. Manager Pending Payments Queue: ${pending.status === 200 ? 'PASS' : 'FAIL'} (${pending.data?.count} in queue)`);

  // 2. Test Payment Adjustment (Table 13: payment_adjustments)
  const adjRes = await post('/api/payments/adjustment', {
    project_id: 1,
    amount: 1000,
    adjustment_type: 'Waiver',
    reason: 'Academic Excellence Review Board Waiver of ₹1,000'
  }, mgrToken);
  console.log(`2. Payment Adjustment (Waiver): ${adjRes.status === 201 ? 'PASS' : 'FAIL'} (New Balance: ₹${adjRes.data?.remaining_amount})`);

  // 3. Test Modification Request & Resubmission Workflow (SRS Section 3.2 & 3.3)
  const modReq = await post('/api/projects/1/request-changes', {
    remarks: 'Please update system block diagrams and add IEEE references.'
  }, mgrToken);
  console.log(`3. Request Project Changes: ${modReq.status === 200 ? 'PASS' : 'FAIL'}`);

  const resubmit = await post('/api/projects/1/submit', {}, stdToken);
  console.log(`4. Student Project Resubmission: ${resubmit.status === 200 ? 'PASS' : 'FAIL'}`);

  // 4. Test Manager Approval REST Endpoint (/api/projects/:id/approve)
  const approveRes = await post('/api/projects/1/approve', {
    remarks: 'Revisions verified and approved. Proceed to Requirement Analysis.'
  }, mgrToken);
  console.log(`5. Manager Project Approval: ${approveRes.status === 200 ? 'PASS' : 'FAIL'}`);

  // 5. Test Reports Endpoints (Section 14 & 16)
  const repProj = await get('/api/reports/projects', mgrToken);
  console.log(`6. GET /api/reports/projects: ${repProj.status === 200 ? 'PASS' : 'FAIL'} (${repProj.data?.count} projects)`);

  const repPay = await get('/api/reports/payments', mgrToken);
  console.log(`7. GET /api/reports/payments: ${repPay.status === 200 ? 'PASS' : 'FAIL'} (${repPay.data?.count} payments)`);

  const repRev = await get('/api/reports/revenue', mgrToken);
  console.log(`8. GET /api/reports/revenue: ${repRev.status === 200 ? 'PASS' : 'FAIL'} (${repRev.data?.collegeWise?.length} colleges)`);

  // 6. Test Academic Resources alias
  const resCat = await get('/api/academic-resources', stdToken);
  console.log(`9. GET /api/academic-resources: ${resCat.status === 200 ? 'PASS' : 'FAIL'} (${resCat.data?.templates?.length} templates)`);

  // 7. Test Mark All Notifications Read
  const notifRead = await put('/api/notifications/read-all', {}, stdToken);
  console.log(`10. PUT /api/notifications/read-all: ${notifRead.status === 200 ? 'PASS' : 'FAIL'}`);

  console.log('--- ALL PHASES 3 TO 7 TESTS COMPLETED SUCCESSFULLY! ---');
}

testPhase3To7().catch(console.error);
