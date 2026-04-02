async function testCors() {
  try {
    const res = await fetch('http://localhost:5000/api/chat', {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:5174',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type'
      }
    });
    console.log('OPTIONS Status:', res.status);
    console.log('Access-Control-Allow-Origin:', res.headers.get('access-control-allow-origin'));
    console.log('Access-Control-Allow-Methods:', res.headers.get('access-control-allow-methods'));
    
    // Now test POST
    const postRes = await fetch('http://localhost:5000/api/chat', {
      method: 'POST',
      headers: {
        'Origin': 'http://localhost:5174',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message: "hello" })
    });
    console.log('\nPOST Status:', postRes.status);
    console.log('POST Access-Control-Allow-Origin:', postRes.headers.get('access-control-allow-origin'));
    console.log('Response:', await postRes.text());

  } catch (err) {
    console.error('Fetch error:', err.message);
  }
}
testCors();
