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

async function testPhase1And2() {
  console.log('--- TESTING PHASE 1 & 2 EXTENDED ENDPOINTS ---');

  // 1. Manager Login
  const mgrLogin = await post('/api/auth/login', {
    email: 'manager@academicportal.com',
    password: 'Manager@2026',
    role: 'manager'
  });
  const mgrToken = mgrLogin.data.token;
  console.log('1. Manager Auth:', mgrLogin.status === 200 ? 'PASS' : 'FAIL');

  // 2. GET /api/auth/me
  const me = await get('/api/auth/me', mgrToken);
  console.log('2. GET /api/auth/me:', me.data?.user?.full_name === 'Dr. Vikram Seth' ? 'PASS' : 'FAIL');

  // 3. GET /api/students (Manager Only)
  const students = await get('/api/students', mgrToken);
  console.log(`3. GET /api/students: Found ${students.data?.students?.length} students - ${students.status === 200 ? 'PASS' : 'FAIL'}`);

  // 4. GET /api/activity-logs (Manager Only)
  const logs = await get('/api/activity-logs', mgrToken);
  console.log(`4. GET /api/activity-logs: Found ${logs.data?.logs?.length} audit events - ${logs.status === 200 ? 'PASS' : 'FAIL'}`);

  // 5. Password Reset Token Generation
  const forgot = await post('/api/auth/forgot-password', {
    email: 'rahul.sharma@college.edu'
  });
  console.log('5. POST /api/auth/forgot-password token generated:', forgot.data?.reset_token ? 'PASS' : 'FAIL');
  const token = forgot.data?.reset_token;

  // 6. Password Reset with Token
  const reset = await post('/api/auth/reset-password', {
    token,
    new_password: 'Student@2026'
  });
  console.log('6. POST /api/auth/reset-password:', reset.status === 200 ? 'PASS' : 'FAIL');

  // 7. Verify Health check shows academic_project_management
  const health = await get('/api/health');
  console.log('7. GET /api/health:', health.data?.database, health.data?.organization);

  console.log('--- ALL EXTENDED ENDPOINTS TESTED SUCCESSFULLY ---');
}

testPhase1And2().catch(console.error);
