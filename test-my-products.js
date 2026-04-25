const http = require('http');

async function run() {
  const loginData = JSON.stringify({ phone: '0987654321', otp: '123456' });

  const loginReq = http.request('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(loginData) }
  }, (res) => {
    let data = '';
    res.on('data', c => data += c);
    res.on('end', () => console.log('Login Response:', data, 'Headers:', res.headers));
  });

  loginReq.write(loginData);
  loginReq.end();
}
run();
