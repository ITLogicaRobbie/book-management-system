const http = require('http');

// 测试登录功能
function testLogin() {
  console.log('Testing login functionality...');
  
  const postData = JSON.stringify({ username: 'admin', password: 'admin' });
  
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };
  
  const req = http.request(options, (res) => {
    console.log(`Login status code: ${res.statusCode}`);
    console.log(`Login headers: ${JSON.stringify(res.headers)}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log(`Login response: ${data}`);
      console.log('Login test completed.');
      
      // 解析响应，获取 token
      try {
        const response = JSON.parse(data);
        if (response.token) {
          console.log('Login successful! Token obtained.');
          // 测试获取用户信息
          testGetUser(response.token);
        } else {
          console.log('Login failed: No token in response.');
        }
      } catch (error) {
        console.log('Error parsing login response:', error);
      }
    });
  });
  
  req.on('error', (e) => {
    console.error(`Problem with login request: ${e.message}`);
  });
  
  req.write(postData);
  req.end();
}

// 测试获取用户信息
function testGetUser(token) {
  console.log('\nTesting get user functionality...');
  
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/me',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  };
  
  const req = http.request(options, (res) => {
    console.log(`Get user status code: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log(`Get user response: ${data}`);
      console.log('Get user test completed.');
    });
  });
  
  req.on('error', (e) => {
    console.error(`Problem with get user request: ${e.message}`);
  });
  
  req.end();
}

// 测试获取书架列表
function testGetBookshelves(token) {
  console.log('\nTesting get bookshelves functionality...');
  
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/bookshelves',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  };
  
  const req = http.request(options, (res) => {
    console.log(`Get bookshelves status code: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log(`Get bookshelves response: ${data}`);
      console.log('Get bookshelves test completed.');
    });
  });
  
  req.on('error', (e) => {
    console.error(`Problem with get bookshelves request: ${e.message}`);
  });
  
  req.end();
}

// 运行测试
testLogin();